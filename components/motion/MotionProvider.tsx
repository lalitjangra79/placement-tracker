"use client";

import dynamic from "next/dynamic";
import { Suspense, type ReactNode } from "react";
import styles from "./motion.module.css";

const MotionRuntime = dynamic(() => import("./MotionRuntime"), { ssr: false });

export default function MotionProvider({ children }: { children: ReactNode }) {
  return (
    <>
      <div className={styles.grain} aria-hidden="true" />
      {children}
      <Suspense fallback={null}><MotionRuntime /></Suspense>
    </>
  );
}
