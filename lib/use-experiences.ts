"use client";

import { useEffect, useState } from "react";
import { collection, getDocs } from "firebase/firestore";
import { toExperience, type Experience } from "./experiences";
import { getFirebaseDb, isFirebaseConfigured } from "./firebase";

type ArchiveState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "ready"; items: Experience[] };

const configurationError: ArchiveState = {
  status: "error",
  message: "The archive needs a Firebase project. Add your NEXT_PUBLIC_FIREBASE_* values to .env.local and reload the page.",
};
const loadError: ArchiveState = {
  status: "error",
  message: "We could not load experiences right now. Please refresh the page and try again.",
};

export function useExperiences() {
  const [state, setState] = useState<ArchiveState>(isFirebaseConfigured ? { status: "loading" } : configurationError);

  useEffect(() => {
    const db = getFirebaseDb();
    if (!db) return;
    let active = true;

    // Firestore orderBy excludes documents created before the timestamp field existed.
    getDocs(collection(db, "experiences")).then(
      (snapshot) => {
        if (!active) return;
        const items = snapshot.docs
          .map((doc) => toExperience(doc.id, doc.data()))
          .sort((a, b) => (b.createdAtMs ?? 0) - (a.createdAtMs ?? 0));
        setState({ status: "ready", items });
      },
      () => { if (active) setState(loadError); },
    );

    return () => { active = false; };
  }, []);

  return state;
}
