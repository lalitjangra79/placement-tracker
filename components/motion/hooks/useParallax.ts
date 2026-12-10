import { gsap, motion } from "@/lib/motion";

export function parallax(target: Element, trigger: Element, drift = motion.distance.drift) {
  return gsap.fromTo(target, { y: -drift }, {
    y: drift, ease: "none",
    scrollTrigger: { trigger, start: "top bottom", end: "bottom top", scrub: motion.scroll.scrub },
  });
}
