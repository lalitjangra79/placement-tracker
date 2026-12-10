import Image from "next/image";
import Link from "next/link";
import LandingMotion from "@/components/LandingMotion";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import HeroSurface from "@/components/motion/HeroSurface";
import MotionTitle from "@/components/motion/MotionTitle";
import Icon, { type MotionIcon } from "@/components/motion/Icon";

const preview = [
  { requirement: "Build with TypeScript", status: "Evidence found", detail: "Project languages and authored commits", tone: "matched", icon: "check" },
  { requirement: "3+ years of React experience", status: "Partial evidence", detail: "React found · experience length to discuss", tone: "partial", icon: "partial" },
  { requirement: "Deploy with Kubernetes", status: "Evidence gap", detail: "No related public work surfaced", tone: "gap", icon: "gap" },
] satisfies { requirement: string; status: string; detail: string; tone: string; icon: MotionIcon }[];

const steps = [
  { title: "Bring a job post", body: "Paste a description or capture the listing from your current Chrome tab." },
  { title: "Connect it to your work", body: "Enter a GitHub profile to surface relevant projects and authored commits." },
  { title: "Share the evidence", body: "Send recruiters a report with source links and flag what you still need to explain." },
];

export default function Home() {
  return (
    <>
      <Navbar />
      <LandingMotion />
      <main id="main" tabIndex={-1}>
        <section className="site-wrap landing-hero">
          <div className="hero-top">
            <div className="hero-copy" data-motion-parallax>
              <p className="eyebrow" data-motion-intro>An evidence-first resume</p>
              <MotionTitle as="p" className="hero-pitch">Show what<br /> you’ve built.</MotionTitle>
              <p className="hero-description" data-motion-intro>
                Match a job’s requirements to the projects and commits that back up your skills.
              </p>
              <div className="action-row" data-motion-intro>
                <Link className="action" href="/match">Match a job <span aria-hidden="true">↗</span></Link>
                <Link className="text-link" href="/extension">Get the Chrome extension <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
            <figure className="home-evidence-window" data-motion-frame aria-hidden="true">
              <div className="home-evidence-toolbar"><span aria-hidden="true">● ● ●</span><span>Evidence report</span></div>
              <div className="hero-frame"><HeroSurface sizes="(max-width: 720px) 92vw, 54vw" preload /></div>
            </figure>
          </div>
          <div className="hero-title-block">
            <h1 className="hero-title" aria-label="proof of work."><span>proof of</span> <span>work<i data-motion-accent>.</i></span></h1>
          </div>
          <a href="#about" className="hero-scroll" aria-label="Scroll to how it works">
            <span aria-hidden="true">↓</span>
          </a>
        </section>

        <section id="about" className="dark-section">
          <div className="site-wrap evidence-intro">
            <div>
              <p className="eyebrow">The evidence report</p>
              <MotionTitle as="h2" className="display-heading" revealOnScroll>Give every claim<br /> a source.</MotionTitle>
              <p className="section-copy">See where your public GitHub work backs up a requirement and where you need another example.</p>
              <Link className="action action-light proof-example" href="/match#example">Try an example <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="report-preview" data-motion-reading>
              <div className="preview-heading"><span>Requirements</span><span>Example report</span></div>
              {preview.map(({ requirement, status, detail, tone, icon }) => (
                <div className="preview-row relative" key={requirement} data-motion-row>
                  <span className="preview-requirement">{requirement}<small>{detail}</small></span>
                  <span className={`status-tag ${tone}`} data-motion-draw><Icon name={icon} />{status}</span>
                  {tone === "gap" && <span className="proof-gap-indicator" data-motion-gap aria-hidden="true" />}
                </div>
              ))}
            </div>
          </div>
        </section>

        <div data-motion-pin-shell>
          <section className="site-wrap workflow-section" data-motion-sequence>
            <div>
              <p className="eyebrow">The workflow</p>
              <MotionTitle as="h2" className="display-heading" revealOnScroll>From job post<br /> to proof.</MotionTitle>
              <span className="motion-workflow-counter" data-motion-step-counter aria-hidden="true">01</span>
            </div>
            <div className="motion-sequence-list">
              <svg className="workflow-rail" width="1" height="100" viewBox="0 0 1 100" preserveAspectRatio="none" aria-hidden="true">
                <path d="M.5 0v100" stroke="currentColor" pathLength="1" data-motion-rail />
              </svg>
              <ol className="workflow-list" role="list">
                {steps.map(({ title, body }, index) => (
                  <li key={title} data-motion-step><span className="motion-sequence-count" aria-hidden="true">0{index + 1}</span><h3>{title}</h3><p>{body}</p></li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        <section className="site-wrap archive-feature">
          <Link href="/archive" prefetch={false} className="archive-card" data-motion-tilt>
            <div className="archive-card-image">
              <Image src="/assets/archive.webp" alt="" fill sizes="(max-width: 720px) 94vw, 48vw" data-motion-art />
            </div>
            <div className="archive-card-copy">
              <p className="eyebrow">The placement archive</p>
              <h2>Learn from people who’ve interviewed there.</h2>
              <p>Browse companies, real interview rounds, questions, and outcomes shared by students.</p>
              <span className="text-link">Explore the archive <span aria-hidden="true">↗</span></span>
            </div>
          </Link>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
