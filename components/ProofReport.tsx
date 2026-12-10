"use client";

import { useState } from "react";
import { makeReportLink } from "@/lib/report-link";
import { MAX_REQUIREMENTS, statusLabels, type ProofReport as Report } from "@/lib/proof-types";
import Icon from "@/components/motion/Icon";

const statusIcons = { matched: "check", partial: "partial", gap: "gap" } as const;

export default function ProofReport({ report, shared = false }: { report: Report; shared?: boolean }) {
  const [sharing, setSharing] = useState(false);
  const [shareMessage, setShareMessage] = useState("");
  const [shareLink, setShareLink] = useState("");
  const counts = { matched: 0, partial: 0, gap: 0 };
  for (const row of report.requirements) counts[row.status]++;
  const coverage = Math.round(100 * counts.matched / Math.max(1, report.requirements.length));

  async function copyLink() {
    setSharing(true);
    setShareMessage("");
    setShareLink("");
    try {
      const link = await makeReportLink(report);
      try {
        await navigator.clipboard.writeText(link);
        setShareMessage("Report link copied.");
      } catch {
        setShareLink(link);
        setShareMessage("Select and copy the report link.");
      }
    } catch {
      setShareMessage("A share link couldn’t be created. You can still print or save the report as a PDF.");
    } finally {
      setSharing(false);
    }
  }

  return (
    <section className="proof-report" aria-labelledby="report-title" data-motion-reading>
      <div className="report-head">
        <div>
          <p className="eyebrow">Evidence report</p>
          <h2 id="report-title">{report.role || "Job requirements"}</h2>
          <p className="report-meta">
            <a className="text-link" href={`https://github.com/${report.username}`} target="_blank" rel="noreferrer">@{report.username} <span aria-hidden="true">↗</span></a>
            <span>{report.repositoryCount} {report.repositoryCount === 1 ? "project" : "projects"} · {report.commitCount} authored {report.commitCount === 1 ? "commit" : "commits"} reviewed</span>
          </p>
        </div>
        <div className="action-row report-actions">
          {!shared && <button type="button" className="action" onClick={copyLink} disabled={sharing}>{sharing ? "Creating link…" : "Copy report link"}</button>}
          <button type="button" className="action action-outline" onClick={() => window.print()}>Print / PDF</button>
        </div>
      </div>

      {shareMessage && <p className="form-message report-actions" role="status">{shareMessage}</p>}
      {shareLink && <input className="report-actions share-link" aria-label="Report link" value={shareLink} readOnly onFocus={(event) => event.target.select()} />}
      {report.incomplete && <p className="warning-note">Some GitHub sources couldn’t be loaded. Gaps may change if you retry.</p>}
      {!report.repositoryCount && <p className="warning-note">This profile has no eligible public repositories to review.</p>}

      <dl className="report-counts">
        {Object.entries(statusLabels).map(([key, label]) => (
          <div key={key}><dt>{label}</dt><dd>{counts[key as keyof typeof counts]}</dd></div>
        ))}
      </dl>
      <p data-evidence-count>Evidence coverage <strong data-motion-counter={coverage} aria-hidden="true">{coverage}%</strong><span className="sr-only">{coverage}% fully matched</span></p>
      <ul className="proof-rows">
        {report.requirements.map(({ requirement, priority, status, evidence, missing }, index) => (
          <li className="proof-row" key={`${index}-${requirement}`} data-motion-row>
            <div>
              <p className="eyebrow">{priority}</p>
              <h3>{requirement}</h3>
            </div>
            <div className="proof-sources">
              <span className={`status-tag ${status}`} data-motion-draw><Icon name={statusIcons[status]} className="proof-status-icon" />{statusLabels[status]}</span>
              {evidence.length > 0 && (
                <ul>
                  {evidence.map((item) => (
                    <li key={item.url}>
                      <a href={item.url} target="_blank" rel="noreferrer">
                        <span>{item.title} <span aria-hidden="true">↗</span></span>
                        <small>{item.kind === "commit" ? "Authored commit" : "Project"} · {item.repository} · {item.skills.join(", ")}</small>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
              {missing.length > 0 && <p>To address: {missing.join(", ")}.</p>}
              {status === "gap" && !missing.length && <p>No relevant public source surfaced. Add an example you can discuss.</p>}
            </div>
          </li>
        ))}
      </ul>
      <p className="report-footnote">Matches are based on language and terminology in up to eight recently updated public projects and their recent default-branch commits. Source links let you verify each match.{report.requirements.length === MAX_REQUIREMENTS ? ` Reports show up to ${MAX_REQUIREMENTS} requirements.` : ""}</p>
    </section>
  );
}
