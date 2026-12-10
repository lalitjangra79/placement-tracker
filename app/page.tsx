import Image from "next/image";
import Link from "next/link";
import LandingMotion from "@/components/LandingMotion";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";

const preview = [
  { requirement: "Build with TypeScript", status: "Evidence found", detail: "Project languages and authored commits", tone: "matched" },
  { requirement: "3+ years of React experience", status: "Partial evidence", detail: "React found · experience length to discuss", tone: "partial" },
  { requirement: "Deploy with Kubernetes", status: "Evidence gap", detail: "No related public work surfaced", tone: "gap" },
];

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
      <main id="main">
        <section className="site-wrap landing-hero">
          <div className="hero-top">
            <div className="hero-copy">
              <p className="eyebrow entrance">An evidence-first resume</p>
              <p className="entrance hero-pitch">Show what<br />you’ve built.</p>
              <p className="entrance hero-description">
                Match a job’s requirements to the projects and commits that back up your skills.
              </p>
              <div className="entrance action-row">
                <Link className="action" href="/match">Match a job <span aria-hidden="true">↗</span></Link>
                <Link className="text-link" href="/extension">Get the Chrome extension <span aria-hidden="true">↗</span></Link>
              </div>
            </div>
            <figure className="hero-frame">
              <Image src="/evidence.webp" alt="" fill sizes="(max-width: 720px) 92vw, 54vw" preload />
            </figure>
          </div>
          <div className="hero-title-block">
            <h1 className="hero-title"><span>proof of</span> <span>work<i>.</i></span></h1>
          </div>
          <a href="#about" className="hero-scroll" aria-label="Scroll to how it works">
            <span aria-hidden="true">↓</span>
          </a>
        </section>

        <section id="about" className="dark-section">
          <div className="site-wrap evidence-intro">
            <div data-reveal>
              <p className="eyebrow">The evidence report</p>
              <h2 className="display-heading">Give every claim<br />a source.</h2>
              <p className="section-copy">See where your public GitHub work backs up a requirement and where you need another example.</p>
              <Link className="action action-light" href="/match#example">Try an example <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="report-preview" data-reveal>
              <div className="preview-heading"><span>Requirements</span><span>Example report</span></div>
              {preview.map(({ requirement, status, detail, tone }) => (
                <div className="preview-row" key={requirement}>
                  <span className="preview-requirement">{requirement}<small>{detail}</small></span>
                  <span className={`status-tag ${tone}`}>{status}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="site-wrap workflow-section">
          <div data-reveal>
            <p className="eyebrow">The workflow</p>
            <h2 className="display-heading">From job post<br />to proof.</h2>
          </div>
          <ol className="workflow-list">
            {steps.map(({ title, body }) => (
              <li key={title} data-reveal><h3>{title}</h3><p>{body}</p></li>
            ))}
          </ol>
        </section>

        <section className="site-wrap archive-feature">
          <Link href="/archive" className="archive-card" data-reveal>
            <div className="archive-card-image">
              <Image src="/archive.webp" alt="" fill sizes="(max-width: 720px) 94vw, 48vw" />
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
