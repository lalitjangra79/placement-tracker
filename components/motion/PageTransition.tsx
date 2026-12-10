"use client";

import { useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { gsap, motion, registerMotion, useGSAP } from "@/lib/motion";
import styles from "./motion.module.css";
import { activeMain } from "./visible";

const hidden = "inset(0 0 100% 0)";
const covered = "inset(0 0 0% 0)";
const revealed = "inset(100% 0 0 0)";
const routes = new Set(["/", "/match", "/extension", "/archive", "/share", "/report"]);

export function PageTransition() {
  const pathname = usePathname();
  const router = useRouter();
  const scope = useRef<HTMLDivElement>(null);
  const veil = useRef<HTMLDivElement>(null);
  const announcement = useRef<HTMLParagraphElement>(null);
  const previousPath = useRef(pathname);
  const timeout = useRef<number | undefined>(undefined);
  const pending = useRef(false);
  const viewSwap = useRef<(() => void) | null>(null);

  useGSAP((_, contextSafe) => {
    registerMotion();
    const panel = veil.current;
    if (!contextSafe || !panel) return;
    const media = gsap.matchMedia();
    media.add(motion.media.full, () => {
      const release = () => {
        window.clearTimeout(timeout.current);
        pending.current = false;
        viewSwap.current?.();
        viewSwap.current = null;
        delete document.documentElement.dataset.companySwap;
        gsap.set(panel, { clipPath: hidden, clearProps: "willChange" });
      };

      const intercept = contextSafe((event: MouseEvent) => {
        if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const target = event.target;
        const anchor = target instanceof Element ? target.closest("a[href]") : null;
        if (!(anchor instanceof HTMLAnchorElement) || anchor.hasAttribute("download") || anchor.target || anchor.relList.contains("external")) return;
        const destination = new URL(anchor.href);
        const current = new URL(window.location.href);
        if (destination.origin !== current.origin || destination.pathname === current.pathname) return;
        const company = destination.pathname.startsWith("/company/");
        if (!routes.has(destination.pathname) && !company) return;

        event.preventDefault();
        if (pending.current) return;
        pending.current = true;
        timeout.current = window.setTimeout(release, motion.time.navigationTimeout);
        const href = destination.pathname + destination.search + destination.hash;

        if (company && anchor.hasAttribute("data-company-transition") && document.startViewTransition) {
          document.documentElement.dataset.companySwap = "";
          anchor.style.viewTransitionName = "company-detail";
          const animation = document.startViewTransition(() => new Promise<void>((resolve) => {
            viewSwap.current = resolve;
            anchor.style.removeProperty("view-transition-name");
            router.push(href);
          }));
          void animation.finished.then(release, release);
          return;
        }

        gsap.killTweensOf(panel);
        gsap.set(panel, { clipPath: hidden, willChange: "clip-path" });
        gsap.to(panel, {
          clipPath: covered, duration: motion.time.transition / 2,
          ease: motion.ease.soft, onComplete: () => router.push(href),
        });
      });

      document.addEventListener("click", intercept, true);
      window.addEventListener("popstate", release);
      return () => {
        release();
        document.removeEventListener("click", intercept, true);
        window.removeEventListener("popstate", release);
      };
    });
    return () => media.revert();
  }, { scope, dependencies: [router], revertOnUpdate: true });

  useGSAP(() => {
    if (previousPath.current === pathname) return;
    previousPath.current = pathname;
    window.clearTimeout(timeout.current);
    const cover = pending.current && !viewSwap.current;
    pending.current = false;
    viewSwap.current?.();
    viewSwap.current = null;

    const frame = window.requestAnimationFrame(() => {
      const main = activeMain();
      const id = window.location.hash.slice(1);
      const target = id ? main?.querySelector(`#${CSS.escape(id)}`) : null;
      if (main && !target) {
        main.tabIndex = -1;
        main.focus({ preventScroll: true });
      }
      const heading = main?.querySelector("h1");
      if (announcement.current) announcement.current.textContent = heading?.getAttribute("aria-label") || heading?.textContent || document.title;
    });
    const panel = veil.current;
    if (cover && panel && window.matchMedia(motion.media.full).matches) {
      gsap.to(panel, {
        clipPath: revealed, duration: motion.time.transition / 2,
        ease: motion.ease.expo, onComplete: () => gsap.set(panel, { clipPath: hidden, clearProps: "willChange" }),
      });
    }
    return () => window.cancelAnimationFrame(frame);
  }, { scope, dependencies: [pathname], revertOnUpdate: true });

  return (
    <div ref={scope}>
      <div className={styles.veil} ref={veil} aria-hidden="true" data-motion-veil />
      <p className="sr-only" role="status" ref={announcement} />
    </div>
  );
}
