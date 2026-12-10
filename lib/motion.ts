import gsap from "gsap";
import { CustomEase } from "gsap/CustomEase";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

export const motion = {
  media: { full: "(prefers-reduced-motion: no-preference)", pointer: "(hover: hover) and (pointer: fine)", pin: "(min-width: 1000px) and (min-height: 720px)" },
  ease: { expo: "proof-expo", soft: "proof-soft" },
  time: { instant: 0, feedback: 0.2, shake: 0.3, beat: 0.35, transition: 0.7, intro: 1.1, copyHold: 1600, navigationTimeout: 2500 },
  stagger: { lines: 0.08, rows: 0.065, words: 0.055 },
  distance: { line: 110, drift: 18, magnetic: 8, tilt: 4, hideDelta: 6, hideAfter: 105 },
  scroll: { start: "top 88%", scrub: 0.32, scale: 0.92 },
} as const;

let configured = false;
export function registerMotion() {
  if (configured) return;
  gsap.registerPlugin(CustomEase, ScrollTrigger, SplitText, useGSAP);
  CustomEase.create(motion.ease.expo, "0.16,1,0.3,1");
  CustomEase.create(motion.ease.soft, "0.45,0,0.15,1");
  configured = true;
}

export { gsap, ScrollTrigger, SplitText, useGSAP };
