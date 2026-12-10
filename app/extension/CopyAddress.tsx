"use client";

import { useState } from "react";
import styles from "./extension.module.css";

export default function CopyAddress({ address }: { address: string }) {
  const [status, setStatus] = useState<"ready" | "copied" | "unavailable">("ready");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setStatus("copied");
    } catch {
      setStatus("unavailable");
    }
  }

  return (
    <div className={styles.copyControl}>
      <button className={styles.copyButton} type="button" onClick={copyAddress}>
        <span className={styles.copyIcon} aria-hidden="true" />
        {status === "copied" ? "Copied" : "Copy address"}
      </button>
      <span className={status === "unavailable" ? styles.copyFeedback : "sr-only"} role="status">
        {status === "copied" && "Chrome extensions address copied."}
        {status === "unavailable" && "Select and copy the address above."}
      </span>
    </div>
  );
}
