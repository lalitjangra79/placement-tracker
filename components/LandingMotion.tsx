"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function LandingMotion() {
  const router = useRouter();

  useEffect(() => {
    const hash = window.location.hash;
    if (hash === "#experiences" || hash === "#companies") router.replace(`/archive${hash}`);
  }, [router]);

  return null;
}
