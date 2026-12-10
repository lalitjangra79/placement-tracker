import type { Metadata } from "next";
import Link from "next/link";
import ExperienceExplorer from "@/components/ExperienceExplorer";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import RouteArt from "@/components/motion/RouteArt";
import MotionTitle from "@/components/motion/MotionTitle";

export const metadata: Metadata = {
  title: "Placement archive",
  description: "Browse real campus interview experiences, company questions, difficulty, and outcomes.",
  openGraph: { images: [{ url: "/assets/og-archive.webp", width: 1200, height: 630, alt: "Placement archive" }] },
};

export default function ArchivePage() {
  return (
    <>
      <Navbar />
      <main className="archive-surface" id="main" tabIndex={-1}>
        <ExperienceExplorer />
        <section id="about" className="site-wrap archive-about">
          <p className="eyebrow">About the archive</p>
          <MotionTitle as="h2" revealOnScroll>By students, for students.</MotionTitle>
          <p>Every entry records the company, role, branch, interview rounds, questions, difficulty, and outcome. Sign in with Google to help the next batch prepare with your own experience.</p>
          <Link href="/share" className="action">Share your experience <span aria-hidden="true">↗</span></Link>
          <RouteArt route="archive" className="archive-motion-art" />
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
