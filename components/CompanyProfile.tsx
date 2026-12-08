"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { toExperience, type Experience } from "@/lib/experiences";

const roundTypeOrder = ["Aptitude", "Coding", "Technical", "HR"];
const difficultyLevels = ["easy", "medium", "hard"] as const;

const outcomeStyles: Record<string, string> = {
  selected: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const difficultyStyles: Record<string, string> = {
  easy: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  medium: "bg-amber-50 text-amber-700 ring-amber-200",
  hard: "bg-rose-50 text-rose-700 ring-rose-200",
};

const difficultyBarStyles: Record<string, string> = {
  easy: "bg-emerald-400",
  medium: "bg-amber-400",
  hard: "bg-rose-400",
};

function titleCase(value: string) {
  return value ? value.charAt(0).toUpperCase() + value.slice(1) : value;
}

function initialsFor(company: string) {
  return (
    company
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase() || "?"
  );
}

function roundTypeName(value: string) {
  const raw = value.trim();
  if (!raw) return "";
  return (
    roundTypeOrder.find((type) => type.toLowerCase() === raw.toLowerCase()) ?? raw
  );
}

/** Questions are free text; each reported line counts as one question. */
function splitQuestions(value: string) {
  return value
    .split(/\r?\n+/)
    .map((line) => line.replace(/^\s*[-•*]\s*/, "").trim())
    .filter((line) => line.length > 0);
}

type QuestionMention = { text: string; reports: number };
type RoundGroup = {
  name: string;
  experienceCount: number;
  questions: QuestionMention[];
};

type LoadState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: Experience[] };

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {value}
      </p>
      <p className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">{label}</p>
    </div>
  );
}

function LoadingState() {
  return (
    <div aria-busy="true" aria-label="Loading company experiences" className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8">
      <div className="flex items-center gap-4">
        <span className="h-14 w-14 animate-pulse rounded-2xl bg-slate-200" />
        <div className="space-y-2">
          <span className="block h-7 w-40 animate-pulse rounded bg-slate-200" />
          <span className="block h-4 w-56 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
      <div className="mt-8 space-y-4">
        {[0, 1].map((item) => (
          <div key={item} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

export default function CompanyProfile({ companyKey }: { companyKey: string }) {
  const [state, setState] = useState<LoadState>({ status: "loading" });

  useEffect(() => {
    let active = true;
    setState({ status: "loading" });

    const db = getFirebaseDb();
    if (!db) {
      setState({
        status: "error",
        message:
          "Firebase is not configured yet. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local and reload the page.",
      });
      return () => {
        active = false;
      };
    }

    const key = companyKey.trim().toLowerCase();

    // No orderBy here: documents without createdAt must not disappear, and the
    // companyKey is derived client-side for older entries.
    getDocs(collection(db, "experiences"))
      .then((snapshot) => {
        if (!active) return;
        const items = snapshot.docs
          .map((doc) => toExperience(doc.id, doc.data()))
          .filter((item) => item.companyKey === key)
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        setState({ status: "ready", items });
      })
      .catch(() => {
        if (!active) return;
        setState({
          status: "error",
          message:
            "We could not load experiences right now. Please refresh the page and try again.",
        });
      });

    return () => {
      active = false;
    };
  }, [companyKey]);

  const items = state.status === "ready" ? state.items : EMPTY_EXPERIENCES;

  // Show the spelling most entries used ("TCS" over "tcs").
  const companyName = useMemo(() => {
    const counts = new Map<string, number>();
    for (const item of items) {
      counts.set(item.company, (counts.get(item.company) ?? 0) + 1);
    }
    let label = "";
    let best = 0;
    for (const [form, count] of counts) {
      if (count > best) {
        label = form;
        best = count;
      }
    }
    return label;
  }, [items]);

  const stats = useMemo(() => {
    const difficultyCounts: Record<string, number> = {
      easy: 0,
      medium: 0,
      hard: 0,
    };
    let selected = 0;
    let rejected = 0;

    for (const item of items) {
      if (item.outcome === "selected") selected += 1;
      if (item.outcome === "rejected") rejected += 1;
      if (item.difficulty in difficultyCounts) {
        difficultyCounts[item.difficulty] += 1;
      }
    }

    return { total: items.length, selected, rejected, difficultyCounts };
  }, [items]);

  const roundGroups = useMemo<RoundGroup[]>(() => {
    const groups = new Map<
      string,
      { ids: Set<string>; questions: Map<string, { text: string; ids: Set<string> }> }
    >();

    for (const item of items) {
      for (const round of item.rounds) {
        const name = roundTypeName(round.type);
        if (!name) continue;

        let group = groups.get(name);
        if (!group) {
          group = { ids: new Set<string>(), questions: new Map() };
          groups.set(name, group);
        }
        group.ids.add(item.id);

        for (const question of splitQuestions(round.questions)) {
          const questionKey = question.toLowerCase();
          const entry =
            group.questions.get(questionKey) ?? {
              text: question,
              ids: new Set<string>(),
            };
          entry.ids.add(item.id);
          group.questions.set(questionKey, entry);
        }
      }
    }

    const rank = (name: string) => {
      const index = roundTypeOrder.findIndex(
        (type) => type.toLowerCase() === name.toLowerCase(),
      );
      return index === -1 ? roundTypeOrder.length : index;
    };

    return [...groups.entries()]
      .map(([name, group]) => ({
        name,
        experienceCount: group.ids.size,
        questions: [...group.questions.values()]
          .map((entry) => ({ text: entry.text, reports: entry.ids.size }))
          .sort(
            (a, b) => b.reports - a.reports || a.text.localeCompare(b.text),
          ),
      }))
      .sort(
        (a, b) => rank(a.name) - rank(b.name) || b.experienceCount - a.experienceCount,
      );
  }, [items]);

  const repeatedQuestions = useMemo(() => {
    const mentions = new Map<
      string,
      { text: string; ids: Set<string>; round: string }
    >();

    for (const item of items) {
      for (const round of item.rounds) {
        const name = roundTypeName(round.type);
        for (const question of splitQuestions(round.questions)) {
          const questionKey = question.toLowerCase();
          const entry =
            mentions.get(questionKey) ?? {
              text: question,
              ids: new Set<string>(),
              round: name || "Round",
            };
          entry.ids.add(item.id);
          mentions.set(questionKey, entry);
        }
      }
    }

    return [...mentions.values()]
      .filter((entry) => entry.ids.size > 1)
      .map((entry) => ({
        text: entry.text,
        reports: entry.ids.size,
        round: entry.round,
      }))
      .sort((a, b) => b.reports - a.reports || a.text.localeCompare(b.text))
      .slice(0, 8);
  }, [items]);

  const tips = useMemo(
    () => items.filter((item) => item.tips).map((item) => ({ item, text: item.tips })),
    [items],
  );

  const roundsByFrequency = useMemo(
    () =>
      [...roundGroups].sort(
        (a, b) =>
          b.experienceCount - a.experienceCount || a.name.localeCompare(b.name),
      ),
    [roundGroups],
  );

  const heading = companyName || companyKey;

  if (state.status === "loading") {
    return <LoadingState />;
  }

  if (state.status === "error") {
    return (
      <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
        <div
          role="alert"
          className="rounded-2xl border border-amber-200 bg-amber-50 px-6 py-10 text-center"
        >
          <p className="text-base font-medium text-slate-900">
            This company page is unavailable
          </p>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
            {state.message}
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
          >
            Back to experiences
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8">
      <Link
        href="/"
        className="mt-6 inline-block text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
      >
        ← Back to all experiences
      </Link>

      <header className="mt-4 flex flex-wrap items-start justify-between gap-6 border-b border-slate-200 pb-8">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-bold text-indigo-700 ring-1 ring-indigo-100">
            {initialsFor(heading)}
          </span>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              {heading}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              {stats.total === 0
                ? "No interview experiences yet"
                : `${stats.total} interview ${
                    stats.total === 1 ? "experience" : "experiences"
                  } shared by seniors`}
            </p>
          </div>
        </div>

        <Link
          href="/share"
          className="inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
        >
          Add your experience
        </Link>
      </header>

      {stats.total > 0 && stats.total < 3 ? (
        <p className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm text-indigo-900">
          Based on only {stats.total}{" "}
          {stats.total === 1 ? "experience" : "experiences"},{" "}
          <Link href="/share" className="font-semibold underline underline-offset-2">
            add yours
          </Link>{" "}
          to improve this.
        </p>
      ) : null}

      {stats.total === 0 ? (
        <div className="mt-10 rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <p className="text-base font-medium text-slate-900">
            No experiences for {heading} yet
          </p>
          <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">
            This page is built entirely from what students submit, so it stays
            empty until the first person shares their rounds and questions.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/share"
              className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
            >
              Share your experience
            </Link>
            <Link
              href="/"
              className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition-colors hover:bg-slate-50"
            >
              Browse other companies
            </Link>
          </div>
        </div>
      ) : (
        <>
          <section className="mt-8">
            <div className="grid gap-4 sm:grid-cols-3">
              <StatCard label="Total experiences" value={stats.total} />
              <StatCard label="Selected" value={stats.selected} />
              <StatCard label="Rejected" value={stats.rejected} />
            </div>

            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900">Difficulty split</h2>
                <p className="text-xs text-slate-500">
                  How candidates rated the overall process
                </p>
              </div>

              <div className="mt-3 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                {difficultyLevels.map((level) => {
                  const count = stats.difficultyCounts[level];
                  if (!count) return null;
                  return (
                    <span
                      key={level}
                      className={difficultyBarStyles[level]}
                      style={{ width: `${(count / stats.total) * 100}%` }}
                      aria-hidden="true"
                    />
                  );
                })}
              </div>

              <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-2 text-xs text-slate-600">
                {difficultyLevels.map((level) => (
                  <li key={level} className="flex items-center gap-2">
                    <span
                      aria-hidden="true"
                      className={`h-2 w-2 rounded-full ${difficultyBarStyles[level]}`}
                    />
                    <span className="font-medium text-slate-700">
                      {titleCase(level)}
                    </span>
                    <span>{stats.difficultyCounts[level]}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Round-wise breakdown
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Each round this company runs, how many people faced it, and the
              questions they reported.
            </p>

            <div className="mt-5 grid gap-4 lg:grid-cols-2">
              {roundGroups.map((group) => (
                <article
                  key={group.name}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {group.name}
                    </h3>
                    <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                      {group.experienceCount} of {stats.total}{" "}
                      {stats.total === 1 ? "experience" : "experiences"}
                    </span>
                  </div>

                  {group.questions.length > 0 ? (
                    <ul className="mt-4 space-y-2.5">
                      {group.questions.map((question) => (
                        <li
                          key={question.text}
                          className="rounded-xl bg-slate-50 px-3 py-2.5"
                        >
                          <p className="text-xs leading-5 text-slate-700">
                            {question.text}
                          </p>
                          {question.reports > 1 ? (
                            <p className="mt-1 text-[11px] font-medium text-slate-400">
                              Reported by {question.reports} people
                            </p>
                          ) : null}
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-4 text-xs text-slate-500">
                      No questions were reported for this round.
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>

          <section className="mt-10 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Prep checklist
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Built from the rounds and questions this company actually asked.
            </p>

            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Rounds, most common first
                </h3>
                <ol className="mt-3 space-y-2">
                  {roundsByFrequency.map((group, index) => (
                    <li
                      key={group.name}
                      className="flex items-center gap-3 rounded-xl border border-slate-200 px-3.5 py-2.5"
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-slate-900 text-[11px] font-semibold text-white">
                        {index + 1}
                      </span>
                      <span className="text-sm font-medium text-slate-800">
                        {group.name}
                      </span>
                      <span className="ml-auto text-xs text-slate-500">
                        {group.experienceCount} of {stats.total}
                      </span>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-500">
                  Mentioned more than once
                </h3>
                {repeatedQuestions.length > 0 ? (
                  <ul className="mt-3 space-y-2">
                    {repeatedQuestions.map((question) => (
                      <li
                        key={question.text}
                        className="rounded-xl border border-amber-100 bg-amber-50/60 px-3.5 py-2.5"
                      >
                        <p className="text-xs leading-5 text-amber-900">
                          {question.text}
                        </p>
                        <p className="mt-1 text-[11px] font-medium text-amber-700">
                          {question.round} · mentioned by {question.reports} people
                        </p>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="mt-3 rounded-xl border border-dashed border-slate-200 px-3.5 py-4 text-xs leading-5 text-slate-500">
                    No question has been reported by more than one person yet.
                    One more experience could reveal the pattern.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Tips shared
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              What people who went through this process would do differently.
            </p>

            {tips.length > 0 ? (
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {tips.map(({ item, text: tip }) => (
                  <li
                    key={`${item.id}-tip`}
                    className="rounded-2xl border border-amber-100 bg-amber-50/60 p-5"
                  >
                    <p className="text-sm leading-6 text-amber-900">{tip}</p>
                    <p className="mt-3 text-xs font-medium text-amber-700">
                      {item.name}
                      {item.role ? `, ${item.role}` : ""}
                    </p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white px-5 py-8 text-center text-sm text-slate-500">
                No tips shared for {heading} yet.
              </p>
            )}
          </section>

          <section className="mt-10">
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              All experiences
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Every experience shared for {heading}, newest first.
            </p>

            <ul className="mt-5 space-y-5">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {item.role}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500">
                        {item.branch || "Branch not shared"} ·{" "}
                        {item.year || "Year not shared"}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
                        outcomeStyles[item.outcome] ??
                        "bg-slate-100 text-slate-700 ring-slate-200"
                      }`}
                    >
                      {titleCase(item.outcome)}
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] text-slate-500">
                    <span
                      className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${
                        difficultyStyles[item.difficulty] ??
                        "bg-slate-100 text-slate-700 ring-slate-200"
                      }`}
                    >
                      {titleCase(item.difficulty)}
                    </span>
                    <span>
                      {item.rounds.length}{" "}
                      {item.rounds.length === 1 ? "round" : "rounds"}
                    </span>
                  </div>

                  {item.rounds.length > 0 ? (
                    <ol className="mt-4 space-y-2">
                      {item.rounds.map((round, index) => (
                        <li
                          key={`${item.id}-round-${index}`}
                          className="rounded-xl bg-slate-50 px-3 py-2.5"
                        >
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                              Round {round.order}
                            </span>
                            <span className="rounded-md bg-white px-1.5 py-0.5 text-[11px] font-semibold text-indigo-700 ring-1 ring-indigo-100">
                              {round.type}
                            </span>
                          </div>
                          <p className="mt-1 whitespace-pre-line text-xs leading-5 text-slate-600">
                            {round.questions || "Questions not shared for this round."}
                          </p>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-4 text-xs text-slate-500">No rounds shared.</p>
                  )}

                  <p className="mt-4 border-t border-slate-100 pt-3 text-xs text-slate-500">
                    Shared by{" "}
                    <span className="font-medium text-slate-700">{item.name}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}

      <section className="mt-10 rounded-3xl bg-slate-900 px-6 py-10 text-center sm:px-10">
        <h2 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">
          Interviewed at {heading}?
        </h2>
        <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-slate-300">
          Add your rounds and questions so this page reflects more than one
          person&apos;s experience.
        </p>
        <Link
          href="/share"
          className="mt-6 inline-flex rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200"
        >
          Share your experience
        </Link>
      </section>
    </div>
  );
}

const EMPTY_EXPERIENCES: Experience[] = [];
