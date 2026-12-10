export const MAX_JOB_LENGTH = 16_000;
export const MAX_REQUIREMENTS = 24;

export type Evidence = {
  kind: "commit" | "project";
  title: string;
  repository: string;
  url: string;
  text: string;
  files?: string[];
};

export type RequirementMatch = {
  requirement: string;
  priority: "required" | "preferred";
  status: "matched" | "partial" | "gap";
  evidence: (Omit<Evidence, "text" | "files"> & { skills: string[] })[];
  missing: string[];
};

export type ProofReport = {
  username: string;
  role: string;
  repositoryCount: number;
  commitCount: number;
  incomplete: boolean;
  requirements: RequirementMatch[];
};

export const statusLabels = {
  matched: "Evidence found",
  partial: "Partial evidence",
  gap: "Evidence gap",
};

export function githubUsername(value: string) {
  const name = value.trim().replace(/^https?:\/\/(?:www\.)?github\.com\//i, "").replace(/^@|\/$/g, "");
  return /^(?!-)(?!.*--)[a-z0-9-]{1,39}(?<!-)$/i.test(name) ? name : null;
}
