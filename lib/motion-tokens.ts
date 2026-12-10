export const motion = {
  media: { full: "(prefers-reduced-motion: no-preference)", pointer: "(hover: hover) and (pointer: fine)", pin: "(min-width: 1000px) and (min-height: 720px)" },
  ease: { expo: "proof-expo", soft: "proof-soft" },
  time: { instant: 0, feedback: 0.2, shake: 0.3, beat: 0.35, transition: 0.7, intro: 1.1, copyHold: 1600, navigationTimeout: 2500 },
  stagger: { lines: 0.08, rows: 0.065, words: 0.055 },
  distance: { line: 110, drift: 18, magnetic: 8, tilt: 4, hideDelta: 6, hideAfter: 105 },
  scroll: { start: "top 88%", scrub: 0.32, scale: 0.92, pinStep: 0.28, headerSpace: 86, minimumPinSpace: 110 },
} as const;
