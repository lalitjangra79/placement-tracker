"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/components/AuthProvider";
import icon from "@/app/icon.png";
import Icon from "@/components/motion/Icon";

const links = [
  { label: "Matcher", href: "/match" },
  { label: "Chrome extension", href: "/extension" },
  { label: "Placement archive", href: "/archive" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [openForPath, setOpenForPath] = useState<string | null>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const archive = ["/archive", "/share"].includes(pathname) || pathname.startsWith("/company/");
  const { user, loading, error, configured, signInWithGoogle, signOut } = useAuth(archive);
  const open = openForPath === pathname;

  useEffect(() => {
    if (!open) return;
    function handleEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenForPath(null);
        menuButton.current?.focus();
      }
    }
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open]);

  function renderLink(link: (typeof links)[number]) {
    const current = pathname === link.href;
    return (
      <Link key={link.href} href={link.href} prefetch={link.href === "/archive" ? false : undefined} aria-current={current ? "page" : undefined} onClick={() => setOpenForPath(null)}>
        {link.label}
      </Link>
    );
  }

  const action = archive ? (
    loading ? <span className="nav-auth-loading" role="status">Checking sign-in…</span> :
      user ? (
        <button type="button" className="action action-small" onClick={signOut}>
          Log out <span className="sr-only">{user.displayName ?? user.email}</span>
        </button>
      ) : (
        <button type="button" className="action action-small" onClick={signInWithGoogle} disabled={!configured}>
          Sign in with Google
        </button>
      )
  ) : (
    <Link className="action action-small" data-motion-magnetic href={pathname === "/match" ? "/extension" : "/match"}>
      {pathname === "/match" ? "Get the extension" : "Start matching"}
      <span className="nav-motion-arrow" aria-hidden="true"><Icon name="arrow" /><Icon name="arrow" /></span>
    </Link>
  );

  return (
    <header className="site-header">
      <a href="#main" className="skip-link">Skip to content</a>
      <div className="site-wrap site-nav">
        <Link href="/" className="site-brand" onClick={() => setOpenForPath(null)}>
          <Image src={icon} width={28} height={28} alt="" className="brand-icon" />
          <span className="site-wordmark">proof of work<span>.</span></span>
        </Link>
        <nav className="nav-links" aria-label="Main navigation">
          {links.map(renderLink)}
          <span data-motion-indicator aria-hidden="true" />
        </nav>
        <div className="nav-action">{action}</div>
        <button
          type="button" className="menu-toggle" ref={menuButton} aria-expanded={open} aria-controls="mobile-navigation"
          onClick={() => setOpenForPath(open ? null : pathname)}
        >
          {open ? "Close" : "Menu"} <span aria-hidden="true">{open ? "×" : "+"}</span>
        </button>
      </div>
      <div className="mobile-wrap" data-open={open} inert={!open}>
        <div className="mobile-content">
          <nav className="site-wrap mobile-links" id="mobile-navigation" aria-label="Mobile navigation">
            {links.map(renderLink)}
            {archive && <Link href="/share" onClick={() => setOpenForPath(null)}>Share an interview</Link>}
            {action}
          </nav>
        </div>
      </div>
      {archive && error && <p className="site-wrap nav-error" role="alert">{error}</p>}
    </header>
  );
}
