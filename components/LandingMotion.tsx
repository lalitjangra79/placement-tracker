"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LandingMotion() {
  const router = useRouter();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash === "#experiences" || hash === "#companies") router.replace(`/archive${hash}`);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        target.removeAttribute("data-reveal");
        target.classList.add("revealed");
        observer.unobserve(target);
      }
    }, { rootMargin: "0px 0px -45px 0px" });

    const sections = document.querySelectorAll("[data-reveal]");
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [router]);

  return null;
}
