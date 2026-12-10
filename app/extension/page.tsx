import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = { title: "Chrome extension" };

export default function ExtensionPage() {
  return (
    <>
      <Navbar />
      <main id="main" className="site-wrap extension-page">
        <div className="extension-grid">
          <div className="match-intro">
            <p className="eyebrow entrance">Chrome extension</p>
            <h1 className="display-heading entrance">Match from<br />the job post<span>.</span></h1>
            <p className="section-copy entrance">Capture the listing you’re reading and open its evidence report in the web matcher.</p>
            <div className="action-row entrance">
              <a className="action" href="/proof-of-work-chrome.zip" download>Download for Chrome <span aria-hidden="true">↓</span></a>
              <Link className="text-link" href="/match">Use the web matcher <span aria-hidden="true">↗</span></Link>
            </div>
          </div>
          <figure className="extension-art entrance"><Image src="/evidence.webp" fill sizes="(max-width: 900px) 92vw, 45vw" alt="" /></figure>
        </div>
        <section className="install-section">
          <h2>Install and capture</h2>
          <ol className="workflow-list">
            <li><h3>Unzip the download.</h3><p>Keep the extracted folder somewhere you can find it again.</p></li>
            <li><h3>Load the extension in Chrome.</h3><p>Open <code>chrome://extensions</code>, turn on Developer mode, and choose Load unpacked. Select the extracted folder containing <code>manifest.json</code>.</p></li>
            <li><h3>Open a job and click the extension.</h3><p>Enter a GitHub profile and choose Match this job. You can select text first to capture only that part of the posting.</p></li>
          </ol>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
