import { getGitHubEvidence, GitHubError } from "@/lib/github-evidence";
import { extractRequirements, matchRequirements } from "@/lib/proof-matching";
import { githubUsername, MAX_JOB_LENGTH, type ProofReport } from "@/lib/proof-types";

const MAX_REQUEST_BYTES = 100_000;

async function readInput(request: Request): Promise<unknown> {
  const reader = request.body?.getReader();
  if (!reader) return null;
  const decoder = new TextDecoder();
  let bytes = 0;
  let body = "";
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return JSON.parse(body + decoder.decode());
    bytes += value.length;
    if (bytes > MAX_REQUEST_BYTES) {
      await reader.cancel();
      throw new RangeError("Request too large");
    }
    body += decoder.decode(value, { stream: true });
  }
}

export async function POST(request: Request) {
  let input: unknown;
  try {
    input = await readInput(request);
  } catch (error) {
    return Response.json({ error: "Submit a job description within the character limit." }, { status: error instanceof RangeError ? 413 : 400 });
  }

  if (!input || typeof input !== "object" || !("username" in input) || !("description" in input) ||
      typeof input.username !== "string" || input.username.length > 120 || typeof input.description !== "string") {
    return Response.json({ error: "Enter a GitHub username and a job description." }, { status: 400 });
  }

  const username = githubUsername(input.username);
  const description = input.description.trim();
  if (!username || description.length < 3 || description.length > MAX_JOB_LENGTH) {
    return Response.json({ error: "Enter a valid GitHub username and a job description within the character limit." }, { status: 400 });
  }

  const requirements = extractRequirements(description);
  if (!requirements.length) {
    return Response.json({ error: "No requirements were identified. Paste the qualifications section or list one requirement per line." }, { status: 422 });
  }

  try {
    const { evidence, ...scope } = await getGitHubEvidence(username);
    const role = "role" in input && typeof input.role === "string" ? input.role.trim().slice(0, 120) : "";
    const report: ProofReport = { username, role, ...scope, requirements: matchRequirements(requirements, evidence) };
    return Response.json(report, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (error instanceof GitHubError) return Response.json({ error: error.message }, { status: error.status });
    return Response.json({ error: "GitHub couldn’t be reached. Try again shortly." }, { status: 502 });
  }
}
