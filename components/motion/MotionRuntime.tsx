"use client";

import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useRef } from "react";
import Lenis from "lenis";
import { gsap, motion, registerMotion, ScrollTrigger, useGSAP } from "@/lib/motion";
import { PageTransition } from "./PageTransition";
import ScrollProgress from "./ScrollProgress";
import { setScrollController } from "./scroll";
import { useSplitReveal } from "./hooks/useSplitReveal";
import { bindMagnetic } from "./hooks/useMagnetic";
import { useScrollScenes } from "./hooks/useScrollScenes";
import { visibleNodes } from "./visible";

const Cursor = dynamic(() => import("./Cursor"), { ssr: false });

export default function MotionRuntime() {
  const pathname = usePathname();
  const scope = useRef<HTMLDivElement>(null);
  const lastIndicator = useRef<{ x: number; scaleX: number } | null>(null);

  useGSAP(() => {
    registerMotion();
    const media = gsap.matchMedia();
    media.add(motion.media.full, () => {
      const lenis = new Lenis({ autoRaf: false, anchors: false, syncTouch: false, smoothWheel: true });
      setScrollController(lenis);
      const unsubscribe = lenis.on("scroll", ScrollTrigger.update);
      const tick = (time: number) => { if (!document.hidden) lenis.raf(time * 1000); };
      const visibility = () => {
        document.documentElement.toggleAttribute("data-motion-hidden", document.hidden);
        if (document.hidden) lenis.stop();
        else lenis.start();
      };
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);
      document.documentElement.dataset.siteMotion = "";
      document.addEventListener("visibilitychange", visibility);
      return () => {
        delete document.documentElement.dataset.siteMotion;
        delete document.documentElement.dataset.motionHidden;
        document.removeEventListener("visibilitychange", visibility);
        gsap.ticker.remove(tick);
        gsap.ticker.lagSmoothing(500, 33);
        unsubscribe();
        setScrollController(null);
        lenis.destroy();
      };
    });
    return () => media.revert();
  }, { scope });

  useGSAP(() => {
    registerMotion();
    const media = gsap.matchMedia();
    media.add(motion.media.full, () => {
      const header = visibleNodes<HTMLElement>(".site-header")[0];
      const nav = header?.querySelector<HTMLElement>(".nav-links");
      const indicator = nav?.querySelector<HTMLElement>("[data-motion-indicator]");
      const progress = scope.current?.querySelector("[data-motion-progress]");
      const logo = visibleNodes("[data-motion-footer]")[0];

      if (progress) gsap.fromTo(progress, { scaleX: 0 }, {
        scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true },
      });
      if (logo) gsap.fromTo(logo, { yPercent: 58 }, {
        yPercent: 0, ease: "none",
        scrollTrigger: { trigger: logo.parentElement, start: "top bottom", end: "bottom bottom", scrub: motion.scroll.scrub },
      });
      if (header) gsap.from(header, { opacity: 0.45, delay: motion.time.beat, duration: motion.time.beat, clearProps: "opacity" });

      let last = window.scrollY;
      let hidden = false;
      let control: gsap.core.Tween | undefined;
      const showHeader = (hide: boolean) => {
        if (!header || hidden === hide) return;
        hidden = hide;
        control = gsap.to(header, { yPercent: hide ? -102 : 0, duration: motion.time.beat, ease: motion.ease.expo, overwrite: "auto" });
      };
      const trigger = ScrollTrigger.create({
        start: 0, end: "max",
        onUpdate: () => {
          const next = window.scrollY;
          const delta = next - last;
          if (Math.abs(delta) < motion.distance.hideDelta) return;
          last = next;
          const menu = header?.querySelector('[aria-expanded="true"]');
          showHeader(delta > 0 && next > motion.distance.hideAfter && !header?.contains(document.activeElement) && !menu);
        },
      });
      const focus = () => { showHeader(false); if (header) gsap.set(header, { yPercent: 0 }); control?.kill(); };
      header?.addEventListener("focusin", focus);

      const positionIndicator = () => {
        if (!nav || !indicator) return;
        const active = nav.querySelector<HTMLElement>('[aria-current="page"]');
        if (!active || !nav.offsetWidth) {
          gsap.set(indicator, { opacity: 0 });
          return;
        }
        const next = { x: active.offsetLeft, scaleX: active.offsetWidth };
        gsap.to(indicator, {
          ...next, opacity: 1,
          duration: motion.time.beat, ease: motion.ease.expo, overwrite: "auto",
        });
        lastIndicator.current = next;
      };
      if (indicator && lastIndicator.current) gsap.set(indicator, { ...lastIndicator.current, opacity: 1 });
      const resize = new ResizeObserver(positionIndicator);
      if (nav) resize.observe(nav);
      positionIndicator();

      return () => {
        resize.disconnect();
        trigger.kill();
        control?.kill();
        header?.removeEventListener("focusin", focus);
        if (indicator) gsap.killTweensOf(indicator);
        if (header) gsap.set(header, { clearProps: "transform,opacity" });
      };
    });
    media.add(`${motion.media.full} and ${motion.media.pointer}`, () => {
      const dispose = visibleNodes<HTMLElement>("[data-motion-magnetic]").map(bindMagnetic);
      return () => dispose.forEach((fn) => fn());
    });
    return () => media.revert();
  }, { scope, dependencies: [pathname], revertOnUpdate: true });

  useSplitReveal(pathname);
  useScrollScenes(pathname);

  return (
    <div ref={scope}>
      <ScrollProgress />
      <PageTransition />
      <Cursor />
    </div>
  );
}
