"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProofReport from "@/components/ProofReport";
import { readReportLink } from "@/lib/report-link";
import type { ProofReport as Report } from "@/lib/proof-types";

export default function SharedReport() {
  const [report, setReport] = useState<Report | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let revision = 0;
    function openReport() {
      const current = ++revision;
      void readReportLink(window.location.hash).then(
        (result) => {
          if (current !== revision) return;
          setFailed(false);
          setReport(result);
        },
        () => {
          if (current !== revision) return;
          setReport(null);
          setFailed(true);
        },
      );
    }
    openReport();
    window.addEventListener("hashchange", openReport);
    return () => {
      revision++;
      window.removeEventListener("hashchange", openReport);
    };
  }, []);

  if (report) return <ProofReport report={report} shared />;
  if (!failed) return <p role="status">Opening evidence report…</p>;
  return (
    <div className="report-empty">
      <h2>This report link couldn’t be opened.</h2>
      <Link href="/match" className="action">Create a report <span aria-hidden="true">↗</span></Link>
    </div>
  );
}
