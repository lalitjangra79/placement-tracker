"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  collection,
  getDocs,
  orderBy,
  query as firestoreQuery,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { popularSearches, type Experience, type Round } from "@/lib/experiences";

const outcomeStyles: Record<string, string> = {
  selected: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  rejected: "bg-rose-50 text-rose-700 ring-rose-200",
};

const difficultyStyles: Record<string, string> = {
  easy: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  medium: "bg-amber-50 text-amber-700 ring-amber-200",
  hard: "bg-rose-50 text-rose-700 ring-rose-200",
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

function text(value: unknown) {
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

function toExperience(id: string, data: Record<string, unknown>): Experience {
  const createdAt = data.createdAt as { toMillis?: () => number } | null;
  const rounds = Array.isArray(data.rounds) ? data.rounds.map(toRound) : [];
  const company = text(data.company) || "Unknown company";
  // Older documents predate companyKey, so fall back to the company itself.
  const companyKey = (text(data.companyKey) || company).toLowerCase();

  return {
    id,
    company,
    companyKey,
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

function searchText(item: Experience) {
  return [
    item.company,
    item.role,
    item.branch,
    item.year,
    item.difficulty,
    item.outcome,
    item.tips,
    item.name,
    ...item.rounds.map((round) => `${round.type} ${round.questions}`),
  ]
    .join(" ")
    .toLowerCase();
}

function SearchIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className="h-5 w-5"
    >
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.5-3.5" />
    </svg>
  );
}

type FilterOption = { value: string; label: string };

const difficultyOrder = ["easy", "medium", "hard"];
const outcomeOrder = ["selected", "rejected"];

function uniqueOptions(
  items: Experience[],
  pick: (item: Experience) => string,
  sort: "alpha" | "year" | "difficulty" | "outcome",
): FilterOption[] {
  const seen = new Map<string, string>();
  for (const item of items) {
    const display = pick(item).trim();
    const key = display.toLowerCase();
    if (!key || seen.has(key)) continue;
    seen.set(key, display);
  }

  const list = [...seen.entries()].map(([value, label]) => ({ value, label }));

  if (sort === "year") {
    return list.sort((a, b) =>
      b.label.localeCompare(a.label, undefined, { numeric: true }),
    );
  }

  if (sort === "difficulty" || sort === "outcome") {
    const order = sort === "difficulty" ? difficultyOrder : outcomeOrder;
    const rank = (value: string) => {
      const index = order.indexOf(value);
      return index === -1 ? order.length : index;
    };
    return list.sort(
      (a, b) => rank(a.value) - rank(b.value) || a.label.localeCompare(b.label),
    );
  }

  return list.sort((a, b) => a.label.localeCompare(b.label));
}

function ChevronIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
    >
      <path d="m6 9 6 6 6-6" />
    </svg>
  );
}

function FilterSelect({
  label,
  value,
  onChange,
  options,
  allLabel,
  titleCaseOptions = false,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  options: FilterOption[];
  allLabel: string;
  titleCaseOptions?: boolean;
}) {
  return (
    <label className="block text-left">
      <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
        {label}
      </span>
      <div className="relative mt-1.5">
        <select
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-10 w-full appearance-none rounded-xl border border-slate-200 bg-white pl-3 pr-9 text-sm font-medium text-slate-700 shadow-sm outline-none transition-colors hover:border-slate-300 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100"
        >
          <option value="">{allLabel}</option>
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {titleCaseOptions ? titleCase(option.label) : option.label}
            </option>
          ))}
        </select>
        <ChevronIcon />
      </div>
    </label>
  );
}

function ExperienceCard({
  item,
  companyName,
}: {
  item: Experience;
  companyName: string;
}) {
  return (
    <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-sm font-bold text-indigo-700 ring-1 ring-indigo-100">
            {initialsFor(companyName)}
          </span>
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              {companyName}
            </h3>
            <p className="text-xs text-slate-500">{item.role}</p>
          </div>
        </div>
        <span
          className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ring-1 ${
            outcomeStyles[item.outcome] ??
            "bg-slate-100 text-slate-700 ring-slate-200"
          }`}
        >
          {titleCase(item.outcome)}
        </span>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-[11px] text-slate-500">
        <span>
          {item.branch || "Branch not shared"} · {item.year || "Year not shared"}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="text-slate-400">Difficulty</span>
          <span
            className={`rounded-full px-2 py-0.5 font-semibold ring-1 ${
              difficultyStyles[item.difficulty] ??
              "bg-slate-100 text-slate-700 ring-slate-200"
            }`}
          >
            {titleCase(item.difficulty)}
          </span>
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
              <p className="mt-1 text-xs leading-5 text-slate-600">
                {round.questions || "Questions not shared for this round."}
              </p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="mt-4 text-xs text-slate-500">No rounds shared.</p>
      )}

      {item.tips ? (
        <div className="mt-3 rounded-xl border border-amber-100 bg-amber-50/70 px-3 py-2.5">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-amber-700">
            Tips
          </p>
          <p className="mt-1 text-xs leading-5 text-amber-900">{item.tips}</p>
        </div>
      ) : null}

      <p className="mt-auto border-t border-slate-100 pt-4 text-xs text-slate-500">
        Shared by <span className="font-medium text-slate-700">{item.name}</span>
      </p>
    </article>
  );
}

function LoadingCards() {
  return (
    <ul
      aria-busy="true"
      aria-label="Loading experiences"
      className="mt-8 grid gap-5 sm:grid-cols-2"
    >
      {[0, 1, 2].map((item) => (
        <li
          key={item}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
        >
          <div className="flex items-center gap-3">
            <span className="h-10 w-10 animate-pulse rounded-xl bg-slate-200" />
            <div className="space-y-2">
              <span className="block h-3.5 w-28 animate-pulse rounded bg-slate-200" />
              <span className="block h-3 w-20 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
          <div className="mt-5 space-y-2">
            <span className="block h-3 w-full animate-pulse rounded bg-slate-100" />
            <span className="block h-3 w-4/5 animate-pulse rounded bg-slate-100" />
            <span className="block h-3 w-2/3 animate-pulse rounded bg-slate-100" />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default function ExperienceExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [branchFilter, setBranchFilter] = useState("");
  const [yearFilter, setYearFilter] = useState("");
  const [difficultyFilter, setDifficultyFilter] = useState("");
  const [outcomeFilter, setOutcomeFilter] = useState("");
  const [experiences, setExperiences] = useState<Experience[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const db = getFirebaseDb();

    if (!db) {
      setLoadError(
        "Firebase is not configured yet. Add your NEXT_PUBLIC_FIREBASE_* keys to .env.local and reload the page to load experiences.",
      );
      return () => {
        active = false;
      };
    }

    getDocs(
      firestoreQuery(collection(db, "experiences"), orderBy("createdAt", "desc")),
    )
      .then((snapshot) => {
        if (!active) return;
        setExperiences(
          snapshot.docs.map((doc) => toExperience(doc.id, doc.data())),
        );
      })
      .catch(() => {
        if (!active) return;
        setLoadError(
          "We could not load experiences right now. Please refresh the page and try again.",
        );
      });

    return () => {
      active = false;
    };
  }, []);

  // Group name variants ("tcs", "TCS", "Tcs") by companyKey and show the
  // spelling most entries used, so one company reads as one company.
  const companyLabels = useMemo(() => {
    const counts = new Map<string, Map<string, number>>();

    for (const item of experiences ?? []) {
      if (!item.companyKey) continue;
      const forms = counts.get(item.companyKey) ?? new Map<string, number>();
      forms.set(item.company, (forms.get(item.company) ?? 0) + 1);
      counts.set(item.companyKey, forms);
    }

    const labels = new Map<string, string>();
    for (const [key, forms] of counts) {
      let label = "";
      let best = 0;
      for (const [form, count] of forms) {
        if (count > best) {
          label = form;
          best = count;
        }
      }
      labels.set(key, label);
    }

    return labels;
  }, [experiences]);

  const stats = useMemo(() => {
    return {
      total: (experiences ?? []).length,
      companies: companyLabels.size,
    };
  }, [companyLabels, experiences]);

  const companies = useMemo(
    () => [...companyLabels.values()].sort((a, b) => a.localeCompare(b)),
    [companyLabels],
  );

  const filterOptions = useMemo(() => {
    const items = experiences ?? [];
    return {
      branches: uniqueOptions(items, (item) => item.branch, "alpha"),
      years: uniqueOptions(items, (item) => item.year, "year"),
      difficulties: uniqueOptions(items, (item) => item.difficulty, "difficulty"),
      outcomes: uniqueOptions(items, (item) => item.outcome, "outcome"),
    };
  }, [experiences]);

  const results = useMemo(() => {
    const needle = searchQuery.trim().toLowerCase();
    const branch = branchFilter.toLowerCase();
    const year = yearFilter.toLowerCase();
    const difficulty = difficultyFilter.toLowerCase();
    const outcome = outcomeFilter.toLowerCase();

    return (experiences ?? []).filter((item) => {
      if (branch && item.branch.toLowerCase() !== branch) return false;
      if (year && item.year.toLowerCase() !== year) return false;
      if (difficulty && item.difficulty.toLowerCase() !== difficulty) return false;
      if (outcome && item.outcome.toLowerCase() !== outcome) return false;
      return !needle || searchText(item).includes(needle);
    });
  }, [
    branchFilter,
    difficultyFilter,
    experiences,
    outcomeFilter,
    searchQuery,
    yearFilter,
  ]);

  const hasFilters = Boolean(
    searchQuery || branchFilter || yearFilter || difficultyFilter || outcomeFilter,
  );

  const clearFilters = () => {
    setSearchQuery("");
    setBranchFilter("");
    setYearFilter("");
    setDifficultyFilter("");
    setOutcomeFilter("");
  };

  const loading = experiences === null && loadError === null;

  return (
    <>
      <section className="relative overflow-hidden border-b border-slate-200 bg-white">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-40 left-1/2 h-80 w-[46rem] -translate-x-1/2 rounded-full bg-indigo-100/60 blur-3xl"
        />
        <div className="relative mx-auto max-w-3xl px-5 py-16 text-center sm:px-8 sm:py-24">
          <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-medium text-slate-600">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            {loading
              ? "Loading interview experiences…"
              : `${stats.total.toLocaleString()} interview ${
                  stats.total === 1 ? "experience" : "experiences"
                } from seniors`}
          </span>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-slate-900 sm:text-5xl">
            Learn from seniors who
            <br className="hidden sm:block" /> cracked the interview.
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
            Real rounds, real questions and honest outcomes from your college.
            Search a company and read exactly what to expect.
          </p>

          <div className="mx-auto mt-8 max-w-xl">
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white px-4 py-1 shadow-sm ring-1 ring-transparent transition focus-within:border-indigo-300 focus-within:ring-indigo-100">
              <span className="text-slate-400">
                <SearchIcon />
              </span>
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search company, role or round…"
                aria-label="Search interview experiences"
                className="h-12 w-full bg-transparent text-[15px] text-slate-900 outline-none placeholder:text-slate-400"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="rounded-md px-2 py-1 text-xs font-medium text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
                >
                  Clear
                </button>
              ) : (
                <kbd className="hidden rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 text-[11px] font-medium text-slate-400 sm:block">
                  /
                </kbd>
              )}
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-sm">
              <span className="text-slate-400">Popular:</span>
              {popularSearches.map((term) => (
                <button
                  key={term}
                  type="button"
                  onClick={() => setSearchQuery(term)}
                  className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {term}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
        <dl className="grid grid-cols-2 gap-4 border-b border-slate-200 py-8 text-center">
          {[
            { label: "Experiences shared", value: stats.total },
            { label: "Companies hiring", value: stats.companies },
          ].map((stat) => (
            <div key={stat.label}>
              <dd className="text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                {loading ? (
                  <span className="mx-auto block h-7 w-14 animate-pulse rounded bg-slate-200" />
                ) : (
                  stat.value.toLocaleString()
                )}
              </dd>
              <dt className="mt-1 text-xs font-medium text-slate-500 sm:text-sm">
                {stat.label}
              </dt>
            </div>
          ))}
        </dl>
      </div>

      <section
        id="experiences"
        className="mx-auto w-full max-w-6xl scroll-mt-20 px-5 py-12 sm:px-8 sm:py-16"
      >
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight text-slate-900">
              Latest experiences
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {loading || loadError
                ? "Newest first — submitted by students who just went through it."
                : hasFilters
                  ? `Showing ${results.length} of ${stats.total} ${
                      stats.total === 1 ? "experience" : "experiences"
                    }`
                  : `Newest first — submitted by students who just went through it.`}
            </p>
          </div>
          <Link
            href="/share"
            className="text-sm font-semibold text-indigo-600 transition-colors hover:text-indigo-500"
          >
            Add your experience →
          </Link>
        </div>

        {!loadError && !loading && stats.total > 0 ? (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 sm:gap-4">
              <FilterSelect
                label="Branch"
                value={branchFilter}
                onChange={setBranchFilter}
                options={filterOptions.branches}
                allLabel="All branches"
              />
              <FilterSelect
                label="Year"
                value={yearFilter}
                onChange={setYearFilter}
                options={filterOptions.years}
                allLabel="All years"
              />
              <FilterSelect
                label="Difficulty"
                value={difficultyFilter}
                onChange={setDifficultyFilter}
                options={filterOptions.difficulties}
                allLabel="Any difficulty"
                titleCaseOptions
              />
              <FilterSelect
                label="Outcome"
                value={outcomeFilter}
                onChange={setOutcomeFilter}
                options={filterOptions.outcomes}
                allLabel="Any outcome"
                titleCaseOptions
              />
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
              <p
                aria-live="polite"
                className="text-xs font-medium text-slate-500 sm:text-sm"
              >
                {results.length} matching{" "}
                {results.length === 1 ? "experience" : "experiences"}
              </p>
              <button
                type="button"
                onClick={clearFilters}
                disabled={!hasFilters}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear filters
              </button>
            </div>
          </div>
        ) : null}

        {loadError ? (
          <div
            role="alert"
            className="mt-8 rounded-2xl border border-amber-200 bg-amber-50 px-6 py-10 text-center"
          >
            <p className="text-base font-medium text-slate-900">
              Experiences are unavailable
            </p>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-600">
              {loadError}
            </p>
          </div>
        ) : loading ? (
          <LoadingCards />
        ) : stats.total === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="text-base font-medium text-slate-900">
              No experiences yet, be the first to share
            </p>
            <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">
              Your rounds and questions are the first thing juniors will read
              about this placement season.
            </p>
            <Link
              href="/share"
              className="mt-6 inline-flex rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-500"
            >
              Share your experience
            </Link>
          </div>
        ) : results.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <p className="text-base font-medium text-slate-900">
              {searchQuery
                ? `No experiences match “${searchQuery}”.`
                : "No experiences match these filters."}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Try a company name like Google, or loosen one of the filters above.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <ul className="mt-8 grid items-stretch gap-5 sm:grid-cols-2">
            {results.map((item) => (
              <li key={item.id} className="h-full">
                <ExperienceCard
                  item={item}
                  companyName={companyLabels.get(item.companyKey) ?? item.company}
                />
              </li>
            ))}
          </ul>
        )}
      </section>

      {companies.length > 0 ? (
        <section
          id="companies"
          className="scroll-mt-20 border-y border-slate-200 bg-white py-10"
        >
          <div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
            <p className="text-center text-xs font-semibold uppercase tracking-widest text-slate-400">
              Experiences from
            </p>
            <ul className="mt-5 flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
              {companies.slice(0, 12).map((company) => (
                <li
                  key={company}
                  className="text-sm font-semibold tracking-tight text-slate-400"
                >
                  {company}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
