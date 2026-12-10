import { gsap, motion, ScrollTrigger } from "@/lib/motion";

export function pinSequence(section: HTMLElement) {
  const rows = Array.from(section.querySelectorAll<HTMLElement>("[data-motion-step]"));
  const shell = section.parentElement;
  if (!shell?.hasAttribute("data-motion-pin-shell") || !rows.length || section.offsetHeight > window.innerHeight - motion.scroll.minimumPinSpace) return;
  const rail = section.querySelector("[data-motion-rail]");
  const counter = section.querySelector<HTMLElement>("[data-motion-step-counter]");
  const count = { step: 1 };
  let tween: gsap.core.Tween | undefined;
  let active = -1;
  const update = (index: number) => {
    if (active === index) return;
    active = index;
    section.dataset.sequenceActive = String(index + 1);
    rows.forEach((row, position) => row.toggleAttribute("data-step-active", position === index));
    if (counter && index >= 0) {
      tween?.kill();
      tween = gsap.to(count, {
        step: index + 1, duration: motion.time.beat, ease: motion.ease.expo,
        onUpdate: () => { counter.textContent = String(Math.round(count.step)).padStart(2, "0"); },
      });
    }
  };
  update(0);
  const top = () => Math.max(motion.scroll.headerSpace, (window.innerHeight - section.offsetHeight) / 2);
  const distance = () => window.innerHeight * rows.length * motion.scroll.pinStep;
  const measure = () => {
    shell.style.setProperty("--motion-pin-top", `${top()}px`);
    shell.style.setProperty("--motion-pin-distance", `${distance()}px`);
  };
  measure();
  shell.dataset.motionPinned = "";
  const trigger = ScrollTrigger.create({
    trigger: shell,
    start: () => `top ${top()}px`,
    end: () => `+=${distance()}`,
    onRefreshInit: measure,
    invalidateOnRefresh: true,
    onUpdate: ({ progress }) => {
      update(Math.min(rows.length - 1, Math.floor(progress * rows.length)));
      if (rail) gsap.set(rail, { strokeDashoffset: 1 - progress });
    },
    onLeave: () => update(-1),
    onLeaveBack: () => update(-1),
    onEnter: () => update(0),
    onEnterBack: () => update(rows.length - 1),
  });
  if (rail) gsap.set(rail, { strokeDasharray: 1, strokeDashoffset: 1 });
  return () => {
    trigger.kill();
    tween?.kill();
    delete shell.dataset.motionPinned;
    shell.style.removeProperty("--motion-pin-top");
    shell.style.removeProperty("--motion-pin-distance");
    delete section.dataset.sequenceActive;
    rows.forEach((row) => row.removeAttribute("data-step-active"));
    if (rail) gsap.set(rail, { clearProps: "strokeDasharray,strokeDashoffset" });
  };
}
