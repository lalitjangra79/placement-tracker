export type Difficulty = "easy" | "medium" | "hard";

export type Outcome = "selected" | "rejected";

export type Round = {
  order: number;
  type: string;
  questions: string;
};

/**
 * An interview experience as read from the Firestore "experiences" collection.
 * `createdAt` is stored as a Firestore Timestamp and exposed here in
 * milliseconds for sorting, or null when the field is missing.
 */
export type Experience = {
  id: string;
  company: string;
  /** Lowercased company used to group name variants; derived for older docs. */
  companyKey: string;
  role: string;
  branch: string;
  year: string;
  difficulty: string;
  outcome: string;
  rounds: Round[];
  tips: string;
  name: string;
  createdAtMs: number | null;
};

/** Reads a Firestore field as a trimmed string, or "" when it is not one. */
export function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function toRound(value: unknown, index: number): Round {
  const data = (value ?? {}) as Record<string, unknown>;
  return {
    order: typeof data.order === "number" ? data.order : index + 1,
    type: text(data.type) || "Technical",
    questions: text(data.questions),
  };
}

/**
 * Maps a Firestore "experiences" document to an Experience. Documents written
 * before companyKey existed fall back to their company name, lowercased, so
 * every entry still groups under the same company page.
 */
export function toExperience(
  id: string,
  data: Record<string, unknown>,
): Experience {
  const createdAt = data.createdAt as { toMillis?: () => number } | null;
  const rounds = Array.isArray(data.rounds) ? data.rounds.map(toRound) : [];
  const company = text(data.company) || "Unknown company";

  return {
    id,
    company,
    companyKey: (text(data.companyKey) || company).toLowerCase(),
    role: text(data.role) || "Role not shared",
    branch: text(data.branch),
    year: text(data.year),
    difficulty: text(data.difficulty).toLowerCase() || "medium",
    outcome: text(data.outcome).toLowerCase() || "selected",
    rounds,
    tips: text(data.tips),
    name: text(data.name) || "Anonymous",
    createdAtMs:
      createdAt && typeof createdAt.toMillis === "function"
        ? createdAt.toMillis()
        : null,
  };
}

export const popularSearches = [
  "Google",
  "Amazon",
  "SDE",
  "Case Study",
  "SQL",
];

export const outcomeStyles: Record<string, string> = {
  selected: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

export const difficultyStyles: Record<string, string> = {
  easy: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  medium: "bg-amber-50 text-amber-700 ring-amber-200",
  hard: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function titleCase(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

export function initialsFor(company: string) {
  return company.trim().split(/\s+/).filter(Boolean).slice(0, 2)
    .map((part) => part[0]).join("").toUpperCase() || "?";
}
