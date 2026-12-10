import type { Metadata } from "next";
import { Space_Grotesk } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import SiteFooter from "@/components/SiteFooter";
import CopyAddress from "./CopyAddress";
import styles from "./extension.module.css";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--extension-display" });
const archive = "/proof-of-work-chrome.zip";
const extensionsAddress = "chrome://extensions";

export const metadata: Metadata = { title: "Chrome extension" };

export default function ExtensionPage() {
  return (
    <div className={`${styles.page} ${display.variable}`}>
      <Navbar />
      <main id="main">
        <section className={`${styles.wrap} ${styles.hero} ${styles.grid}`} aria-labelledby="extension-title">
          <div className={styles.heroLabel}>
            <p className={styles.eyebrow}><span aria-hidden="true" />Chrome extension</p>
            <a className={styles.jump} href="#install">Install and capture <span aria-hidden="true">↘</span></a>
          </div>
          <h1 className={styles.headline} id="extension-title">
            <span className={styles.line}><span>Match from</span></span>{" "}
            <span className={styles.line}><span>the job post<span className={styles.period}>.</span></span></span>
          </h1>
          <p className={styles.description}>
            Capture the listing you’re reading and open its evidence report in the web matcher.
          </p>
          <div className={styles.actions}>
            <a className={`${styles.button} ${styles.primary}`} href={archive} download>
              Download for Chrome <span aria-hidden="true">↓</span>
            </a>
            <Link className={`${styles.button} ${styles.secondary}`} href="/match">
              Use the web matcher <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </section>

        <div className={`${styles.wrap} ${styles.evidenceStage}`} aria-hidden="true">
          <div className={styles.browser}>
            <div className={styles.toolbar}>
              <span className={styles.windowControls}><i /><i /><i /></span>
              <span className={styles.browserTab}>Evidence report</span>
            </div>
            <div className={styles.viewport}>
              <Image
                src="/evidence.webp"
                fill
                sizes="(max-width: 720px) 90vw, (max-width: 1600px) 91vw, 1400px"
                loading="eager"
                alt=""
              />
            </div>
          </div>
        </div>

        <section className={`${styles.wrap} ${styles.install}`} id="install" aria-labelledby="install-title">
          <h2 className={`${styles.sectionTitle} ${styles.reveal}`} id="install-title">Install and capture</h2>
          <ol className={styles.steps} role="list">
            <li className={`${styles.grid} ${styles.step} ${styles.reveal}`}>
              <span className={styles.number} aria-hidden="true">01</span>
              <h3>Unzip the download.</h3>
              <div className={styles.stepDetail}>
                <p>Keep the extracted folder somewhere you can find it again.</p>
              </div>
            </li>
            <li className={`${styles.grid} ${styles.step} ${styles.reveal}`}>
              <span className={styles.number} aria-hidden="true">02</span>
              <h3>Load the extension in Chrome.</h3>
              <div className={styles.stepDetail}>
                <p>
                  Open <code>{extensionsAddress}</code>, turn on Developer mode, and choose Load unpacked.
                  Select the extracted folder containing <code>manifest.json</code>.
                </p>
                <CopyAddress address={extensionsAddress} />
              </div>
            </li>
            <li className={`${styles.grid} ${styles.step} ${styles.reveal}`}>
              <span className={styles.number} aria-hidden="true">03</span>
              <h3>Open a job and click the extension.</h3>
              <div className={styles.stepDetail}>
                <p>Enter a GitHub profile and choose Match this job. You can select text first to capture only that part of the posting.</p>
              </div>
            </li>
          </ol>
        </section>

        <section className={styles.closing} aria-labelledby="closing-title">
          <div className={`${styles.wrap} ${styles.grid} ${styles.closingInner} ${styles.reveal}`}>
            <h2 className={styles.sectionTitle} id="closing-title">Ready to match<br />a job?</h2>
            <a className={`${styles.button} ${styles.primary} ${styles.largeButton}`} href={archive} download>
              Download for Chrome <span aria-hidden="true">↓</span>
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
