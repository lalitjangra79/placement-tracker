"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { motion } from "@/lib/motion-tokens";
import type { Flip as FlipPlugin } from "gsap/Flip";

export function useArchiveFlip(results: readonly unknown[]) {
  const grid = useRef<HTMLUListElement>(null);
  const api = useRef<typeof FlipPlugin | null>(null);
  const before = useRef<ReturnType<typeof FlipPlugin.getState> | null>(null);
  const tween = useRef<ReturnType<typeof FlipPlugin.from> | null>(null);

  useEffect(() => {
    const media = window.matchMedia(motion.media.full);
    let active = true;
    function configure() {
      if (!media.matches) {
        tween.current?.kill();
        api.current = null;
        return;
      }
      void Promise.all([import("gsap/Flip"), import("gsap")]).then(([{ Flip }, { gsap }]) => {
        if (!active || !media.matches) return;
        gsap.registerPlugin(Flip);
        api.current = Flip;
      });
    }
    configure();
    media.addEventListener("change", configure);
    return () => {
      active = false;
      tween.current?.kill();
      media.removeEventListener("change", configure);
    };
  }, []);

  useLayoutEffect(() => {
    const previous = before.current;
    const flip = api.current;
    before.current = null;
    if (!flip || !previous || !grid.current) return;
    const targets = Array.from(grid.current.querySelectorAll<HTMLElement>("[data-flip-id]"));
    tween.current = flip.from(previous, {
      targets, duration: motion.time.beat, ease: "power3.out", scale: true, prune: true,
    });
  }, [results]);

  function snapshot() {
    if (api.current && grid.current) before.current = api.current.getState(grid.current.children);
  }

  return { grid, snapshot };
}
