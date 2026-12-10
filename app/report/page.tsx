import type { Metadata } from "next";
import Navbar from "@/components/Navbar";
import SharedReport from "@/components/SharedReport";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Evidence report", robots: { index: false, follow: false } };

export default function ReportPage() {
  return (
    <>
      <Navbar />
      <main id="main" tabIndex={-1} className="site-wrap shared-page">
        <h1 className="sr-only">Shared evidence report</h1>
        <SharedReport />
      </main>
      <SiteFooter />
    </>
  );
}
