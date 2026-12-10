"use client";

import { gsap, motion, registerMotion, SplitText, useGSAP } from "@/lib/motion";

export function useSplitReveal(pathname: string) {
  useGSAP(() => {
    registerMotion();
    const media = gsap.matchMedia();
    media.add(motion.media.full, () => {
      const splits = gsap.utils.toArray<HTMLElement>("[data-motion-title]").map((title) => {
        const type = title.dataset.motionTitle === "words" ? "words" : "lines";
        const scroll = title.hasAttribute("data-motion-on-scroll");
        return SplitText.create(title, {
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
      });
      const accent = document.querySelector("[data-motion-accent]");
      if (accent) gsap.from(accent, { scale: 0, duration: motion.time.beat, delay: motion.time.transition, ease: motion.ease.expo });
      const intro = gsap.utils.toArray<HTMLElement>("[data-motion-intro]");
      gsap.from(intro, {
        opacity: 0.25, y: motion.distance.drift, duration: motion.time.transition,
        delay: motion.stagger.lines, stagger: motion.stagger.rows, ease: motion.ease.expo,
        clearProps: "opacity,transform",
      });
      return () => splits.forEach((split) => split.revert());
    });
    return () => media.revert();
  }, { dependencies: [pathname], revertOnUpdate: true });
}
