import { gsap, motion } from "@/lib/motion";

export function drawSVG(targets: gsap.TweenTarget, options: gsap.TweenVars = {}) {
  return gsap.fromTo(targets,
    { strokeDasharray: 1, strokeDashoffset: 1 },
    { strokeDashoffset: 0, duration: motion.time.transition, ease: motion.ease.expo, ...options },
  );
}
