import { gsap, motion } from "@/lib/motion";

export function bindMagnetic(el: HTMLElement) {
  const x = gsap.quickTo(el, "x", { duration: motion.time.beat, ease: motion.ease.expo });
  const y = gsap.quickTo(el, "y", { duration: motion.time.beat, ease: motion.ease.expo });
  const move = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    const box = el.getBoundingClientRect();
    x(gsap.utils.clamp(-1, 1, ((event.clientX - box.left) / box.width - 0.5) * 2) * motion.distance.magnetic);
    y(gsap.utils.clamp(-1, 1, ((event.clientY - box.top) / box.height - 0.5) * 2) * motion.distance.magnetic);
  };
  const leave = () => { x(0); y(0); };
  el.addEventListener("pointermove", move);
  el.addEventListener("pointerleave", leave);
  return () => {
    el.removeEventListener("pointermove", move);
    el.removeEventListener("pointerleave", leave);
    x.tween.kill();
    y.tween.kill();
    gsap.set(el, { clearProps: "transform" });
  };
}
