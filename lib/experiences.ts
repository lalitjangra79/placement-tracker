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

export const popularSearches = [
  "Google",
  "Amazon",
  "SDE",
  "Case Study",
  "SQL",
];
