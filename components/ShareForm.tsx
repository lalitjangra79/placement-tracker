"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { useAuth } from "@/components/AuthProvider";
import { getFirebaseDb } from "@/lib/firebase";
import Icon from "@/components/motion/Icon";
import { motion } from "@/lib/motion-tokens";

const roundTypes = ["Aptitude", "Coding", "Technical", "HR"] as const;
type RoundType = (typeof roundTypes)[number];

const difficulties = ["easy", "medium", "hard"] as const;
type Difficulty = (typeof difficulties)[number];

const outcomes = ["selected", "rejected"] as const;
type Outcome = (typeof outcomes)[number];

const branches = [
  "CSE",
  "IT",
  "ECE",
  "EEE",
  "Mechanical",
  "Civil",
  "MBA",
  "Other",
] as const;

/**
 * Trim, collapse inner whitespace and title-case each word so "tcs " and "TCS"
 * read the same. Short all-uppercase words (TCS, IBM, SAP) are kept as typed.
 */
function normalizeCompany(value: string) {
  return value
    .trim()
    .replace(/\s+/g, " ")
    .split(" ")
    .map((word) => {
      if (word === word.toUpperCase() && word.length <= 5) return word;
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

type Round = {
  id: string;
  type: RoundType;
  questions: string;
};

const labelClass = "block text-sm font-medium text-slate-900";
const fieldClass =
  "mt-2 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 shadow-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100";
const chipBase =
  "rounded-lg border px-3.5 py-2 text-sm font-medium capitalize transition-colors";

function GoogleIcon() {
  return (
    <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3h3.86c2.26-2.09 3.56-5.17 3.56-8.87Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.27 14.29a7.2 7.2 0 0 1 0-4.58V6.62H1.29a12 12 0 0 0 0 10.76l3.98-3.09Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0A11.99 11.99 0 0 0 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
      />
    </svg>
  );
}

function messageForSaveError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "permission-denied":
      return "Firestore rejected the write. Make sure signed-in users are allowed to create documents in the 'experiences' collection.";
    case "unavailable":
      return "You appear to be offline. Check your connection and try again.";
    case "failed-precondition":
      return "Firestore is not fully set up for this project yet. Check that the database has been created.";
    default:
      return "We could not save your experience. Please try again in a moment.";
  }
}

function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className={labelClass}>
        {label}
      </label>
      {children}
      {hint ? <p className="mt-1.5 text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}

export default function ShareForm() {
  const { user, loading, signInWithGoogle, error: authError } = useAuth();

  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [branch, setBranch] = useState("");
  const [year, setYear] = useState("2026");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [outcome, setOutcome] = useState<Outcome>("selected");
  const [rounds, setRounds] = useState<Round[]>([
    { id: "round-1", type: "Aptitude", questions: "" },
  ]);
  const [nextRoundId, setNextRoundId] = useState(2);
  const [tips, setTips] = useState("");

  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  function addRound() {
    const id = nextRoundId;
    setNextRoundId((current) => current + 1);
    setRounds((current) => [...current, { id: `round-${id}`, type: "Technical", questions: "" }]);
  }

  function removeRound(id: string) {
    setRounds((current) => current.filter((round) => round.id !== id));
  }

  function updateRound(id: string, patch: Partial<Omit<Round, "id">>) {
    setRounds((current) =>
      current.map((round) => (round.id === id ? { ...round, ...patch } : round)),
    );
  }

  function resetForm() {
    setCompany("");
    setRole("");
    setBranch("");
    setYear("2026");
    setDifficulty("medium");
    setOutcome("selected");
    setRounds([{ id: "round-1", type: "Aptitude", questions: "" }]);
    setNextRoundId(2);
    setTips("");
    setSaved(false);
    setSubmitError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;

    setSubmitError(null);
    const normalizedCompany = normalizeCompany(company);
    if (!normalizedCompany) {
      setSubmitError("Please enter a company name.");
      return;
    }

    const db = getFirebaseDb();
    if (!db) {
      setSubmitError(
        "Firebase is not configured yet. Add your project keys to .env.local and restart the dev server.",
      );
      return;
    }

    setSaving(true);
    try {
      await addDoc(collection(db, "experiences"), {
        company: normalizedCompany,
        companyKey: normalizedCompany.toLowerCase(),
        role: role.trim(),
        branch: branch.trim(),
        year: year.trim(),
        difficulty,
        outcome,
        rounds: rounds.map((round, index) => ({
          order: index + 1,
          type: round.type,
          questions: round.questions.trim(),
        })),
        tips: tips.trim(),
        uid: user.uid,
        name: user.displayName ?? user.email ?? "Anonymous",
        createdAt: serverTimestamp(),
      });
      if (document.startViewTransition && window.matchMedia(motion.media.full).matches) {
        document.startViewTransition(() => flushSync(() => setSaved(true)));
      } else {
        setSaved(true);
      }
    } catch (saveError) {
      setSubmitError(messageForSaveError(saveError));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="h-5 w-40 animate-pulse rounded bg-slate-200" />
        <div className="mt-4 h-4 w-64 animate-pulse rounded bg-slate-100" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {[0, 1, 2, 3].map((item) => (
            <div key={item} className="h-11 animate-pulse rounded-xl bg-slate-100" />
          ))}
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white px-6 py-14 text-center shadow-sm sm:px-12">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            className="h-6 w-6"
          >
            <rect x="4" y="10" width="16" height="10" rx="2.5" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
        </span>
        <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-900">
          Sign in to share your experience
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
          Experiences are tied to a name so juniors know who to thank. Sign in
          with your Google account to write one.
        </p>
        <button
          type="button"
          onClick={signInWithGoogle}
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-slate-700"
        >
          <GoogleIcon />
          Sign in with Google
        </button>
        {authError ? (
          <p role="alert" className="mt-4 text-sm text-red-600">
            {authError}
          </p>
        ) : null}
      </div>
    );
  }

  if (saved) {
    return (
      <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 px-6 py-14 text-center shadow-sm sm:px-12" data-motion-share data-share-result>
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-600 text-white" data-share-check>
          <Icon name="check" className="h-6 w-6" />
        </span>
        <h2 className="mt-5 text-xl font-semibold tracking-tight text-slate-900" data-share-group role="status">
          Thanks for sharing!
        </h2>
        <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-600">
          Your {normalizeCompany(company) || "interview"} experience was saved and will help
          juniors preparing for the same rounds.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={resetForm}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
          >
            Share another
          </button>
          <Link
            href="/archive#experiences"
            className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-100"
          >
            Browse experiences
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      data-motion-share data-share-result
      className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-5">
        <div>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900">
            Interview details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Posting as{" "}
            <span className="font-medium text-slate-700">
              {user.displayName ?? user.email}
            </span>
          </p>
        </div>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2" data-share-group>
        <Field label="Company" htmlFor="company">
          <input
            id="company"
            name="company"
            required
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="Google"
            className={fieldClass}
          />
        </Field>

        <Field label="Role" htmlFor="role">
          <input
            id="role"
            name="role"
            required
            value={role}
            onChange={(event) => setRole(event.target.value)}
            placeholder="Software Engineer"
            className={fieldClass}
          />
        </Field>

        <Field label="Branch" htmlFor="branch">
          <select
            id="branch"
            name="branch"
            value={branch}
            onChange={(event) => setBranch(event.target.value)}
            className={fieldClass}
          >
            <option value="">Select your branch</option>
            {branches.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Year" htmlFor="year">
          <input
            id="year"
            name="year"
            inputMode="numeric"
            value={year}
            onChange={(event) => setYear(event.target.value)}
            placeholder="2026"
            className={fieldClass}
          />
        </Field>
      </div>

      <div className="mt-6 grid gap-5 sm:grid-cols-2" data-share-group>
        <div>
          <span className={labelClass}>Overall difficulty</span>
          <div className="mt-2 flex gap-2">
            {difficulties.map((level) => (
              <button
                key={level}
                type="button"
                aria-pressed={difficulty === level}
                onClick={() => setDifficulty(level)}
                className={`${chipBase} flex-1 ${
                  difficulty === level
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>

        <div>
          <span className={labelClass}>Outcome</span>
          <div className="mt-2 flex gap-2">
            {outcomes.map((result) => (
              <button
                key={result}
                type="button"
                aria-pressed={outcome === result}
                onClick={() => setOutcome(result)}
                className={`${chipBase} flex-1 ${
                  outcome === result
                    ? "border-slate-900 bg-slate-900 text-white"
                    : "border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:bg-slate-50"
                }`}
              >
                {result}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-8 border-t border-slate-100 pt-6" data-share-group>
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h3 className="text-base font-semibold tracking-tight text-slate-900">
              Rounds
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Add each round in the order you faced it.
            </p>
          </div>
          <button
            type="button"
            onClick={addRound}
            className="rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            + Add round
          </button>
        </div>

        <ol className="mt-5 space-y-4">
          {rounds.map((round, index) => (
            <li
              key={round.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Round {index + 1}
                </span>
                {rounds.length > 1 ? (
                  <button
                    type="button"
                    onClick={() => removeRound(round.id)}
                    className="text-xs font-medium text-slate-500 transition-colors hover:text-red-600"
                  >
                    Remove
                  </button>
                ) : null}
              </div>

              <div className="mt-3 grid gap-3 sm:grid-cols-[10rem_1fr]">
                <div>
                  <label
                    htmlFor={`${round.id}-type`}
                    className="text-xs font-medium text-slate-600"
                  >
                    Type
                  </label>
                  <select
                    id={`${round.id}-type`}
                    value={round.type}
                    onChange={(event) =>
                      updateRound(round.id, {
                        type: event.target.value as RoundType,
                      })
                    }
                    className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                  >
                    {roundTypes.map((type) => (
                      <option key={type} value={type}>
                        {type}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor={`${round.id}-questions`}
                    className="text-xs font-medium text-slate-600"
                  >
                    Questions asked
                  </label>
                  <textarea
                    id={`${round.id}-questions`}
                    rows={2}
                    value={round.questions}
                    onChange={(event) =>
                      updateRound(round.id, { questions: event.target.value })
                    }
                    placeholder="e.g. Number of islands, then a follow-up on time complexity."
                    className="mt-1.5 w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-8 border-t border-slate-100 pt-6">
        <Field
          label="Tips for juniors"
          htmlFor="tips"
          hint="What would you do differently, and what should they revise?"
        >
          <textarea
            id="tips"
            name="tips"
            rows={4}
            value={tips}
            onChange={(event) => setTips(event.target.value)}
            placeholder="Revise threads before the onsite, and keep two STAR stories ready for every leadership principle."
            className={`${fieldClass} resize-y`}
          />
        </Field>
      </div>

      {submitError ? (
        <p
          role="alert"
          data-share-error
          className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {submitError}
        </p>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-slate-500">
          Saved to the <code className="font-mono">experiences</code> collection
          with your account.
        </p>
        <button
          type="submit"
          disabled={saving}
          className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving…" : "Submit experience"}
        </button>
      </div>
    </form>
  );
}
