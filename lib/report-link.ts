import { githubUsername, MAX_REQUIREMENTS, type ProofReport } from "./proof-types";

const MAX_BYTES = 90_000;
const MAX_FRAGMENT_LENGTH = 32_000;

function isReport(value: unknown): value is ProofReport {
  if (!value || typeof value !== "object") return false;
  const report = value as Partial<ProofReport>;
  return typeof report.username === "string" && githubUsername(report.username) === report.username &&
    typeof report.role === "string" && report.role.length <= 120 &&
    Number.isInteger(report.repositoryCount) && Number.isInteger(report.commitCount) &&
    typeof report.incomplete === "boolean" && Array.isArray(report.requirements) &&
    report.requirements.length > 0 && report.requirements.length <= MAX_REQUIREMENTS &&
    report.requirements.every((row) => row && typeof row.requirement === "string" &&
      ["required", "preferred"].includes(row.priority) && ["matched", "partial", "gap"].includes(row.status) &&
      Array.isArray(row.missing) && row.missing.every((skill: unknown) => typeof skill === "string") &&
      Array.isArray(row.evidence) && row.evidence.length <= 3 && row.evidence.every((item: unknown) => {
        if (!item || typeof item !== "object") return false;
        const source = item as Partial<ProofReport["requirements"][number]["evidence"][number]>;
        return typeof source.title === "string" && typeof source.repository === "string" &&
          typeof source.url === "string" && /^https:\/\/github\.com\/[a-z0-9_.-]+\/[a-z0-9_.-]+(?:\/commit\/[a-f0-9]+)?$/i.test(source.url) &&
          (source.kind === "project" || source.kind === "commit") &&
          Array.isArray(source.skills) && source.skills.every((skill) => typeof skill === "string");
      }));
}

export async function makeReportLink(report: ProofReport) {
  const compressed = new Blob([JSON.stringify(report)]).stream().pipeThrough(new CompressionStream("deflate"));
  const bytes = new Uint8Array(await new Response(compressed).arrayBuffer());
  const fragment = btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(""))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  if (fragment.length > MAX_FRAGMENT_LENGTH) throw new Error("This report is too long for a link.");
  return new URL(`/report#v1=${fragment}`, window.location.origin).href;
}

export async function readReportLink(hash: string): Promise<ProofReport> {
  const fragment = hash.startsWith("#v1=") ? hash.slice(4) : "";
  if (!fragment || fragment.length > MAX_FRAGMENT_LENGTH || !/^[A-Za-z0-9_-]+$/.test(fragment)) throw new Error("Invalid report link");
  const bytes = Uint8Array.from(atob(fragment.replace(/-/g, "+").replace(/_/g, "/")), (char) => char.charCodeAt(0));
  const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate")).getReader();
  const decoder = new TextDecoder();
  let size = 0;
  let json = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > MAX_BYTES) {
      await reader.cancel();
      throw new Error("Invalid report size");
    }
    json += decoder.decode(value, { stream: true });
  }
  const report: unknown = JSON.parse(json + decoder.decode());
  if (!isReport(report)) throw new Error("Invalid report data");
  return report;
}
