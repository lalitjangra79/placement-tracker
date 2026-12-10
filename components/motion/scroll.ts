import type Lenis from "lenis";

let controller: Lenis | null = null;

export function setScrollController(next: Lenis | null) {
  controller = next;
}

export function scrollToEvidence(target: HTMLElement) {
  if (controller) {
    const header = document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;
    controller.scrollTo(target, { offset: -header - 18 });
    return;
  }
  target.scrollIntoView({ block: "start" });
}
