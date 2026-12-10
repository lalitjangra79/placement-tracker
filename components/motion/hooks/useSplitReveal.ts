"use client";

import { gsap, motion, registerMotion, SplitText, useGSAP } from "@/lib/motion";
import { activeMain } from "../visible";
import { hydratedTitles, titleCleanup } from "../MotionTitle";

export function useSplitReveal(pathname: string) {
  useGSAP(() => {
    registerMotion();
    const media = gsap.matchMedia();
    media.add(motion.media.full, (_context, contextSafe) => {
      const main = activeMain();
      if (!main || !contextSafe) return;
      const splits = new Map<HTMLElement, SplitText>();
      const splitTitle = contextSafe((title: HTMLElement) => {
        if (!hydratedTitles.has(title) || splits.has(title)) return;
        const type = title.dataset.motionTitle === "words" ? "words" : "lines";
        const scroll = title.hasAttribute("data-motion-on-scroll");
        const split = SplitText.create(title, {
          type,
          mask: type,
          autoSplit: true,
          onSplit(split) {
            return gsap.from(split[type], {
              yPercent: motion.distance.line,
              duration: motion.time.intro,
              stagger: motion.stagger[type],
              ease: motion.ease.expo,
              ...(scroll ? { scrollTrigger: { trigger: title, start: motion.scroll.start, once: true } } : {}),
            });
          },
        });
        splits.set(title, split);
        titleCleanup.set(title, () => { split.revert(); splits.delete(title); });
      });
      const observer = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => {
          if (!isIntersecting) return;
          splitTitle(target as HTMLElement);
          observer.unobserve(target);
        });
      }, { rootMargin: "160px 0px" });
      const registerTitle = (title: HTMLElement) => {
        if (!hydratedTitles.has(title)) return;
        if (title.hasAttribute("data-motion-on-scroll")) observer.observe(title);
        else splitTitle(title);
      };
      const ready = (event: Event) => { if (event.target instanceof HTMLElement) registerTitle(event.target); };
      main.addEventListener("proof-motion-title", ready);
      main.querySelectorAll<HTMLElement>("[data-motion-title]").forEach(registerTitle);
      const accent = main.querySelector("[data-motion-accent]");
      if (accent) gsap.from(accent, { scale: 0, duration: motion.time.beat, delay: motion.time.transition, ease: motion.ease.expo });
      const intro = main.querySelectorAll<HTMLElement>("[data-motion-intro]");
      if (intro.length) gsap.from(intro, {
        opacity: 0.25, y: motion.distance.drift, duration: motion.time.transition,
        delay: motion.stagger.lines, stagger: motion.stagger.rows, ease: motion.ease.expo,
        clearProps: "opacity,transform",
      });
      return () => {
        observer.disconnect();
        main.removeEventListener("proof-motion-title", ready);
        splits.forEach((split, title) => { split.revert(); titleCleanup.delete(title); });
        splits.clear();
      };
    });
    return () => media.revert();
  }, { dependencies: [pathname], revertOnUpdate: true });
}
