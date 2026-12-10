import type { Metadata } from "next";
import Link from "next/link";
import ExperienceExplorer from "@/components/ExperienceExplorer";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Placement archive",
  description: "Browse real campus interview experiences, company questions, difficulty, and outcomes.",
};

export default function ArchivePage() {
  return (
    <>
      <Navbar />
      <main className="archive-surface" id="main">
        <ExperienceExplorer />
        <section id="about" className="site-wrap archive-about">
          <p className="eyebrow">About the archive</p>
          <h2>By students, for students.</h2>
          <p>Every entry records the company, role, branch, interview rounds, questions, difficulty, and outcome. Sign in with Google to help the next batch prepare with your own experience.</p>
          <Link href="/share" className="action">Share your experience <span aria-hidden="true">↗</span></Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
