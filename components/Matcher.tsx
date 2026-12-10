"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import ProofReport from "@/components/ProofReport";
import RouteArt from "@/components/motion/RouteArt";
import MotionTitle from "@/components/motion/MotionTitle";
import { scrollToEvidence } from "@/components/motion/scroll";
import { githubUsername, MAX_JOB_LENGTH, type ProofReport as Report } from "@/lib/proof-types";

const example = {
  username: "lalitjangra79",
  role: "Frontend Engineer",
  description: "Requirements\n• Build web applications with Next.js and TypeScript.\n• 3+ years of experience with React.\n• Work with Firebase and Firestore.\n\nNice to have\n• Deploy workloads using Kubernetes.",
};

const empty = { username: "", role: "", description: "" };

export default function Matcher() {
  const [input, setInput] = useState(empty);
  const [report, setReport] = useState<Report | null>(null);
  const [state, setState] = useState({ pending: false, error: "" });
  const [captured, setCaptured] = useState(false);
  const reportTarget = useRef<HTMLDivElement>(null);
  const inFlight = useRef<AbortController | null>(null);
  const examplePlayed = useRef(false);

  const runMatch = useCallback(async (values: typeof input) => {
    if (inFlight.current) return;
    if (!githubUsername(values.username) || !values.description.trim()) {
      setState({ pending: false, error: "Enter a valid GitHub username and a job description." });
      return;
    }

    const controller = new AbortController();
    inFlight.current = controller;
    setReport(null);
    setState({ pending: true, error: "" });
    try {
      const response = await fetch("/api/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
        signal: controller.signal,
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "The report couldn’t be generated.");
      setReport(result as Report);
      setState({ pending: false, error: "" });
    } catch (error) {
      if (controller.signal.aborted) return;
      setState({ pending: false, error: error instanceof Error ? error.message : "The report couldn’t be generated." });
    } finally {
      if (inFlight.current === controller) inFlight.current = null;
    }
  }, []);

  useEffect(() => {
    function readIncomingJob() {
      const hash = window.location.hash;
      if (hash === "#example") {
        if (examplePlayed.current) return;
        examplePlayed.current = true;
        setInput(example);
        void runMatch(example);
        return;
      }
      if (!hash.startsWith("#job=")) return;
      const job = new URLSearchParams(hash.slice(1));
      const next = {
        username: (job.get("github") ?? "").slice(0, 120),
        role: (job.get("role") ?? "").slice(0, 120),
        description: (job.get("job") ?? "").slice(0, MAX_JOB_LENGTH),
      };
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
      setInput(next);
      setCaptured(Boolean(next.description));
      if (next.username && next.description) void runMatch(next);
    }
    const frame = window.requestAnimationFrame(readIncomingJob);
    window.addEventListener("hashchange", readIncomingJob);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", readIncomingJob);
      inFlight.current?.abort();
      inFlight.current = null;
    };
  }, [runMatch]);

  useEffect(() => {
    if (!report) return;
    const target = reportTarget.current;
    if (!target) return;
    target.focus({ preventScroll: true });
    scrollToEvidence(target);
  }, [report]);

  function updateField(field: keyof typeof input, value: string) {
    setInput((current) => ({ ...current, [field]: value }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void runMatch(input);
  }

  return (
    <>
      <div className="matcher-grid">
        <div className="match-intro">
          <p className="eyebrow" data-motion-intro>GitHub evidence matcher</p>
          <MotionTitle as="h1" className="display-heading">Match a<br /> job post<span data-motion-accent>.</span></MotionTitle>
          <p className="section-copy" data-motion-intro>Find the commits and projects you can point to in your next interview.</p>
          <Link className="text-link" href="/extension">Capture a job with Chrome <span aria-hidden="true">↗</span></Link>
          <RouteArt className="mt-8 max-w-md" route="match" />
        </div>
        <form className="match-form" data-motion-intro onSubmit={submit} aria-busy={state.pending}>
          <div className="form-heading"><h2>Job details</h2><button className="text-link" type="button" disabled={state.pending} onClick={() => { setInput(example); setCaptured(false); }}>Use an example</button></div>
          {captured && <p className="form-message" role="status">Job text captured from Chrome. You can edit it and run the match again.</p>}
          <div className="form-fields">
            <label>
              GitHub username or profile URL
              <input value={input.username} onChange={(event) => updateField("username", event.target.value)} placeholder="octocat" required maxLength={120} autoCapitalize="none" spellCheck={false} disabled={state.pending} />
            </label>
            <label>
              Role title <span>(optional)</span>
              <input value={input.role} onChange={(event) => updateField("role", event.target.value)} placeholder="Frontend Engineer" maxLength={120} disabled={state.pending} />
            </label>
          </div>
          <label>
            Job description
            <textarea value={input.description} onChange={(event) => updateField("description", event.target.value)} placeholder="Paste the requirements or the full job posting…" rows={10} maxLength={MAX_JOB_LENGTH} required disabled={state.pending} aria-describedby="match-limit" />
          </label>
          <div className="form-meta" id="match-limit"><span>Public repositories only</span><span>{input.description.length.toLocaleString("en-US")} / {MAX_JOB_LENGTH.toLocaleString("en-US")}</span></div>
          {state.error && <p className="form-error" role="alert">{state.error}</p>}
          <button type="submit" className={state.pending ? "action match-progress" : "action"} disabled={state.pending}>
            {state.pending ? <><span className="loading-indicator" aria-hidden="true" /> Reading GitHub evidence…</> : <>Find evidence <span aria-hidden="true">↗</span></>}
          </button>
          {state.pending && <span className="sr-only" role="status">Matching requirements. This can take a few seconds.</span>}
        </form>
      </div>
      {report && <div className="report-target" tabIndex={-1} ref={reportTarget}><ProofReport report={report} /></div>}
    </>
  );
}
