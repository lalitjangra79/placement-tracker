"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import styles from "./motion.module.css";

const HeroShader = dynamic(() => import("./HeroShader"), { ssr: false });

export default function HeroSurface({ sizes, preload = false }: { sizes: string; preload?: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const node = host.current;
    if (!node) return;
    const preference = window.matchMedia("(prefers-reduced-motion: no-preference)");
    let intersected = false;

    const update = () => setEnabled(preference.matches && intersected);
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        intersected = true;
        update();
        observer.disconnect();
      }
    });
    observer.observe(node);
    preference.addEventListener("change", update);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", update);
    };
  }, []);

  return (
    <div className={styles.surface} ref={host}>
      <Image src="/evidence.webp" fill sizes={sizes} preload={preload} loading={preload ? undefined : "eager"} alt="" />
      {enabled && <HeroShader />}
    </div>
  );
}
