import Link from "next/link";

export default function SiteFooter() {
  return (
    <>
      <footer className="site-footer site-wrap">
        <Link href="/" className="site-wordmark">proof of work<span>.</span></Link>
        <nav aria-label="Footer">
          <Link href="/match">Matcher</Link>
          <Link href="/extension">Chrome extension</Link>
          <Link href="/archive" prefetch={false}>Placement archive</Link>
          <Link href="/share" prefetch={false}>Share an interview</Link>
        </nav>
        <a href="https://github.com/lalitjangra79/placement-tracker" className="text-link">Source code <span aria-hidden="true">↗</span></a>
      </footer>
      <div className="footer-motion" aria-hidden="true"><span data-motion-footer>proof of work.</span></div>
    </>
  );
}
