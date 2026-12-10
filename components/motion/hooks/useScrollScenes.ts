"use client";

import { gsap, motion, registerMotion, ScrollTrigger, useGSAP } from "@/lib/motion";
import { drawSVG } from "./useDrawSVG";
import { parallax } from "./useParallax";
import { pinSequence } from "./usePin";
import { activeMain, visibleNodes } from "../visible";

const clipped = "inset(0 0 100% 0)";
const open = "inset(0 0 0% 0)";

function stageReading(scene: HTMLElement) {
  const items = Array.from(scene.querySelectorAll<HTMLElement>("[data-motion-row]"));
  if (!items.length) return;
  const timeline = gsap.timeline({
    scrollTrigger: { trigger: scene, start: "top 86%", once: true },
    defaults: { ease: motion.ease.expo },
  });
  timeline.fromTo(items, { clipPath: clipped }, {
    clipPath: open, duration: motion.time.transition, stagger: motion.stagger.rows, clearProps: "clipPath",
  });
  const icons = scene.querySelectorAll("[data-motion-draw] use");
  if (icons.length) timeline.add(drawSVG(icons, { stagger: motion.stagger.rows, clearProps: "strokeDasharray,strokeDashoffset" }), 0.16);

  const counter = scene.querySelector<HTMLElement>("[data-motion-counter]");
  if (counter) {
    const target = Number(counter.dataset.motionCounter);
    const value = { percent: 0 };
    timeline.to(value, {
      percent: target, duration: motion.time.intro, ease: motion.ease.expo,
      onUpdate: () => { counter.textContent = `${Math.round(value.percent)}%`; },
      onComplete: () => { counter.textContent = `${target}%`; },
    }, 0);
  }
  return () => {
    timeline.scrollTrigger?.kill();
    timeline.revert();
    if (counter) counter.textContent = `${counter.dataset.motionCounter}%`;
  };
}

function stageShare(scene: HTMLElement) {
  const groups = scene.querySelectorAll("[data-share-group]");
  const check = scene.querySelector("[data-share-check] use");
  const timeline = gsap.timeline({ scrollTrigger: { trigger: scene, start: motion.scroll.start, once: true } });
  if (groups.length) timeline.from(groups, {
    clipPath: clipped, duration: motion.time.transition, stagger: motion.stagger.rows,
    ease: motion.ease.expo, clearProps: "clipPath",
  });
  if (check) timeline.add(drawSVG(check, { clearProps: "strokeDasharray,strokeDashoffset" }), 0);
  return () => { timeline.scrollTrigger?.kill(); timeline.revert(); };
}

export function useScrollScenes(pathname: string) {
  useGSAP(() => {
    registerMotion();
    const media = gsap.matchMedia();
    media.add(motion.media.full, (_context, contextSafe) => {
      const main = activeMain();
      if (!main || !contextSafe) return;

      for (const frame of main.querySelectorAll("[data-motion-frame]")) {
        gsap.fromTo(frame, { scale: motion.scroll.scale }, {
          scale: 1, ease: "none",
          scrollTrigger: { trigger: frame, start: "top 82%", end: "center 46%", scrub: motion.scroll.scrub },
        });
      }
      const heroCopy = main.querySelector("[data-motion-parallax]");
      if (heroCopy) parallax(heroCopy, heroCopy.parentElement ?? heroCopy);
      for (const art of main.querySelectorAll("[data-motion-art]")) parallax(art, art.parentElement ?? art);
      for (const section of main.querySelectorAll("[data-motion-section]")) {
        gsap.from(section, {
          clipPath: "inset(0 0 14% 0)", duration: motion.time.transition, ease: motion.ease.expo, clearProps: "clipPath",
          scrollTrigger: { trigger: section, start: motion.scroll.start, once: true },
        });
      }
      const gap = main.querySelector("[data-motion-gap]");
      if (gap) gsap.fromTo(gap, { opacity: 0 }, {
        opacity: 0.75, ease: "sine.inOut", yoyo: true, repeat: 1,
        scrollTrigger: { trigger: gap.parentElement, start: "center 84%", end: "bottom 55%", scrub: true },
      });
      const ring = main.querySelector("[data-motion-ring]");
      if (ring) gsap.fromTo(ring, { scale: 0.55 }, {
        scale: 1.15, ease: "none",
        scrollTrigger: { trigger: ring.parentElement, start: "top bottom", end: "bottom 60%", scrub: motion.scroll.scrub },
      });

      const staged = new Map<Element, () => void>();
      const seenErrors = new WeakSet<Element>();
      const shake = contextSafe((target: HTMLElement) => {
        if (seenErrors.has(target)) return;
        seenErrors.add(target);
        gsap.fromTo(target, { x: -4 }, {
          x: 4, repeat: 3, yoyo: true, duration: motion.time.shake / 4, ease: "sine.inOut",
          clearProps: "transform",
          onComplete: () => { if (!target.hasAttribute("data-share-error")) seenErrors.delete(target); },
        });
      });
      const refresh = contextSafe((updateBounds: boolean) => {
        for (const [node, cleanup] of staged) {
          if (!node.isConnected) {
            cleanup();
            staged.delete(node);
          }
        }
        for (const node of main.querySelectorAll<HTMLElement>("[data-motion-reading], [data-motion-share]")) {
          if (staged.has(node)) continue;
          const cleanup = node.hasAttribute("data-motion-reading") ? stageReading(node) : stageShare(node);
          if (cleanup) staged.set(node, cleanup);
        }
        for (const error of main.querySelectorAll<HTMLElement>("[data-share-error]")) shake(error);
        if (updateBounds) ScrollTrigger.refresh(true);
      });
      let queued = 0;
      const observer = new MutationObserver((mutations) => {
        if (mutations.every(({ target }) => target instanceof Element && target.closest("[data-motion-counter]"))) return;
        window.cancelAnimationFrame(queued);
        queued = window.requestAnimationFrame(() => refresh(true));
      });
      if (pathname === "/match" || pathname === "/share" || pathname === "/archive" || pathname === "/report") {
        observer.observe(main, { childList: true, subtree: true });
      }
      refresh(false);
      const handleInvalid = (event: Event) => {
        const target = event.target;
        if (target instanceof HTMLElement && target.closest("[data-motion-share]")) shake(target);
      };
      main.addEventListener("invalid", handleInvalid, true);

      return () => {
        main.removeEventListener("invalid", handleInvalid, true);
        observer.disconnect();
        window.cancelAnimationFrame(queued);
        staged.forEach((cleanup) => cleanup());
      };
    });

    media.add(`${motion.media.full} and ${motion.media.pin}`, () => {
      const reset = visibleNodes<HTMLElement>("[data-motion-sequence]").map(pinSequence);
      return () => reset.forEach((cleanup) => cleanup?.());
    });

    media.add(`${motion.media.full} and ${motion.media.pointer}`, () => {
      const card = activeMain()?.querySelector<HTMLElement>("[data-motion-tilt]");
      if (!card) return;
      const rotX = gsap.quickTo(card, "rotationX", { duration: motion.time.beat, ease: motion.ease.expo });
      const rotY = gsap.quickTo(card, "rotationY", { duration: motion.time.beat, ease: motion.ease.expo });
      gsap.set(card, { transformPerspective: 1000 });
      const move = (event: PointerEvent) => {
        if (event.pointerType !== "mouse") return;
        const box = card.getBoundingClientRect();
        rotX((0.5 - (event.clientY - box.top) / box.height) * motion.distance.tilt * 2);
        rotY(((event.clientX - box.left) / box.width - 0.5) * motion.distance.tilt * 2);
      };
      const leave = () => { rotX(0); rotY(0); };
      card.addEventListener("pointermove", move, { passive: true });
      card.addEventListener("pointerleave", leave);
      return () => {
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
        rotX.tween.kill();
        rotY.tween.kill();
        gsap.set(card, { clearProps: "transform" });
      };
    });
    return () => media.revert();
  }, { dependencies: [pathname], revertOnUpdate: true });
}
