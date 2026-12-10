import { gsap, motion, ScrollTrigger } from "@/lib/motion";

export function pinSequence(section: HTMLElement) {
  const rows = Array.from(section.querySelectorAll<HTMLElement>("[data-motion-step]"));
  if (!rows.length || section.offsetHeight > window.innerHeight - motion.scroll.minimumPinSpace) return;
  const rail = section.querySelector("[data-motion-rail]");
  let active = -1;
  const update = (index: number) => {
    if (active === index) return;
    active = index;
    section.dataset.sequenceActive = String(index + 1);
    rows.forEach((row, position) => row.toggleAttribute("data-step-active", position === index));
  };
  update(0);
  const top = () => Math.max(motion.scroll.headerSpace, (window.innerHeight - section.offsetHeight) / 2);
  const trigger = ScrollTrigger.create({
    trigger: section,
    start: () => `top ${top()}px`,
    end: () => `+=${window.innerHeight * rows.length * motion.scroll.pinStep}`,
    pin: true,
    anticipatePin: 1,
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
    delete section.dataset.sequenceActive;
    rows.forEach((row) => row.removeAttribute("data-step-active"));
    if (rail) gsap.set(rail, { clearProps: "strokeDasharray,strokeDashoffset" });
  };
}
