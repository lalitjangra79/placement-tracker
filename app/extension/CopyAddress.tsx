"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Icon from "@/components/motion/Icon";
import { motion } from "@/lib/motion-tokens";
import styles from "./extension.module.css";

const subscribeToHydration = () => () => {};

export default function CopyAddress({ address }: { address: string }) {
  const [status, setStatus] = useState<"ready" | "copied" | "unavailable">("ready");
  const hydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const timeout = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timeout.current), []);

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setStatus("copied");
      window.clearTimeout(timeout.current);
      timeout.current = window.setTimeout(() => setStatus("ready"), motion.time.copyHold);
    } catch {
      window.clearTimeout(timeout.current);
      setStatus("unavailable");
    }
  }

  return (
    <div className={styles.copyControl}>
      <button className={styles.copyButton} type="button" data-cursor="Copy" disabled={!hydrated} onClick={copyAddress}>
        {status === "copied" ? <Icon name="check" className={styles.copyCheck} /> : <span className={styles.copyIcon} aria-hidden="true" />}
        <span className={styles.copyLabel} key={status}>{status === "copied" ? "Copied" : "Copy address"}</span>
      </button>
      <span className={status === "unavailable" ? styles.copyFeedback : "sr-only"} role="status">
        {status === "copied" && "Chrome extensions address copied."}
        {status === "unavailable" && "Select and copy the address above."}
      </span>
    </div>
  );
}
