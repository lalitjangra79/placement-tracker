import type { Evidence } from "./proof-types";

const REPOSITORY_LIMIT = 8;
const COMMITS_PER_REPOSITORY = 15;
const DETAILED_COMMITS_PER_REPOSITORY = 2;

type Repository = {
  name: string;
  full_name: string;
  html_url: string;
  description: string | null;
  topics: string[];
  language: string | null;
  fork: boolean;
  private: boolean;
};

type Commit = {
  sha: string;
  html_url: string;
  author: { login: string } | null;
  parents: { sha: string }[];
  commit: { message: string };
};

type Readme = { content: string; encoding: string; html_url: string | null };
type CommitFiles = { files?: { filename: string; patch?: string }[] };

export class GitHubError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

async function github<T>(path: string, allowMissing = false): Promise<T | null> {
  const token = process.env.GITHUB_TOKEN;
  const response = await fetch(`https://api.github.com/${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(8_000),
  });

  if (allowMissing && (response.status === 404 || response.status === 409)) return null;
  if (response.status === 403 || response.status === 429) {
    throw new GitHubError(429, "GitHub’s request limit was reached. Try again in a few minutes.");
  }
  if (response.status === 404) throw new GitHubError(404, "GitHub couldn’t find that public profile.");
  if (!response.ok) throw new GitHubError(502, "GitHub didn’t return a usable response. Try again shortly.");
  return response.json() as Promise<T>;
}

async function collectRepository(repository: Repository, username: string) {
  const path = `repos/${repository.full_name.split("/").map(encodeURIComponent).join("/")}`;
  let incomplete = false;
  async function optional<T>(request: Promise<T | null>) {
    try { return await request; } catch { incomplete = true; return null; }
  }

  const [readme, languages, commits] = await Promise.all([
    optional(github<Readme>(`${path}/readme`, true)),
    optional(github<Record<string, number>>(`${path}/languages`, true)),
    optional(github<Commit[]>(`${path}/commits?author=${encodeURIComponent(username)}&per_page=${COMMITS_PER_REPOSITORY}`, true)),
  ]);

  const context = readme?.encoding === "base64" && typeof readme.content === "string"
    ? Buffer.from(readme.content.slice(0, 24_000), "base64").toString("utf8").slice(0, 12_000)
    : "";
  const project: Evidence = {
    kind: "project",
    title: repository.name,
    repository: repository.full_name,
    url: repository.html_url,
    text: [repository.name, repository.description, repository.language, ...Object.keys(languages ?? {}), ...repository.topics, context].join("\n"),
  };

  const authored = (commits ?? []).filter(({ author, parents }) =>
    author?.login.toLowerCase() === username.toLowerCase() && parents.length < 2);
  const details = await Promise.all(authored.slice(0, DETAILED_COMMITS_PER_REPOSITORY).map(({ sha }) =>
    optional(github<CommitFiles>(`${path}/commits/${encodeURIComponent(sha)}`, true))));
  const commitEvidence: Evidence[] = authored.map((commit, index) => {
    const files = details[index]?.files?.filter(({ filename }) => !/(?:lock\.(?:json|ya?ml)|\.lock$|(?:^|\/)README\b)/i.test(filename)).slice(0, 30) ?? [];
    const excerpts = files.flatMap(({ filename, patch }) => [filename,
      ...(patch ?? "").split("\n").filter((line) => /^\+[^+]/.test(line)).slice(0, 15).map((line) => line.slice(1, 200)),
    ]);
    return {
      kind: "commit",
      title: commit.commit.message.split("\n")[0].trim().slice(0, 130) || commit.sha.slice(0, 7),
      repository: repository.full_name,
      url: commit.html_url,
      text: [commit.commit.message.slice(0, 2_000), ...excerpts].join("\n"),
      files: files.map(({ filename }) => filename),
    };
  });
  return { project, commitEvidence, incomplete };
}

export async function getGitHubEvidence(username: string) {
  const repositories = await github<Repository[]>(`users/${encodeURIComponent(username)}/repos?type=owner&sort=pushed&direction=desc&per_page=50`);
  const selected = (repositories ?? []).filter(({ fork, private: isPrivate }) => !fork && !isPrivate).slice(0, REPOSITORY_LIMIT);
  const results = await Promise.all(selected.map((repository) => collectRepository(repository, username)));

  return {
    evidence: results.flatMap(({ project, commitEvidence }) => [project, ...commitEvidence]),
    repositoryCount: results.length,
    commitCount: results.reduce((count, result) => count + result.commitEvidence.length, 0),
    incomplete: results.some((result) => result.incomplete),
  };
}
