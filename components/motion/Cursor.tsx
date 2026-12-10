"use client";

import { useRef } from "react";
import { gsap, motion, useGSAP } from "@/lib/motion";
import styles from "./motion.module.css";

export default function Cursor() {
  const scope = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const el = scope.current;
    if (!el) return;
    const label = el.querySelector("span");
    const media = gsap.matchMedia();
    media.add(`${motion.media.full} and ${motion.media.pointer}`, () => {
      const x = gsap.quickTo(el, "x", { duration: motion.time.beat, ease: motion.ease.expo });
      const y = gsap.quickTo(el, "y", { duration: motion.time.beat, ease: motion.ease.expo });
      let previous: Element | null = null;
      let visible = false;
      function hide() {
        visible = false;
        previous = null;
        delete el!.dataset.cursorVisible;
      }
      function move(event: PointerEvent) {
        if (event.pointerType !== "mouse") return hide();
        if (!visible) {
          x(event.clientX, event.clientX);
          y(event.clientY, event.clientY);
          el!.dataset.cursorVisible = "";
          visible = true;
        } else {
          x(event.clientX);
          y(event.clientY);
        }
        const target = event.target instanceof Element ? event.target.closest("a[href], button:not(:disabled)") : null;
        if (target === previous) return;
        previous = target;
        const hint = target?.getAttribute("data-cursor") ?? (target?.matches("a") && !target.matches("[download]") ? "Open" : "");
        el!.toggleAttribute("data-cursor-action", Boolean(target));
        if (label) label.textContent = hint;
      }
      document.addEventListener("pointermove", move, { passive: true });
      document.documentElement.addEventListener("pointerleave", hide);
      document.addEventListener("visibilitychange", hide);
      window.addEventListener("blur", hide);
      return () => {
        hide();
        document.removeEventListener("pointermove", move);
        document.documentElement.removeEventListener("pointerleave", hide);
        document.removeEventListener("visibilitychange", hide);
        window.removeEventListener("blur", hide);
        x.tween.kill();
        y.tween.kill();
      };
    });
    return () => media.revert();
  }, { scope });

  return <div ref={scope} className={styles.cursor} aria-hidden="true"><i /><span /></div>;
}
