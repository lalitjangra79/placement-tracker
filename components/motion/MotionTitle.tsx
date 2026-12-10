"use client";

import { useLayoutEffect, useRef, type HTMLAttributes } from "react";

type Props = HTMLAttributes<HTMLElement> & {
  as: "h1" | "h2" | "p";
  mode?: "lines" | "words";
  revealOnScroll?: boolean;
};

export const hydratedTitles = new WeakSet<HTMLElement>();
export const titleCleanup = new WeakMap<HTMLElement, () => void>();

export default function MotionTitle({ as: Title, mode = "lines", revealOnScroll, children, ...props }: Props) {
  const ref = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const title = ref.current;
    if (!title) return;
    hydratedTitles.add(title);
    title.dispatchEvent(new Event("proof-motion-title", { bubbles: true }));
    return () => {
      hydratedTitles.delete(title);
      titleCleanup.get(title)?.();
      titleCleanup.delete(title);
    };
  }, []);

  return (
    <Title {...props} ref={(title: HTMLElement | null) => { ref.current = title; }}
      data-motion-title={mode} data-motion-on-scroll={revealOnScroll ? "" : undefined}>
      {children}
    </Title>
  );
}
