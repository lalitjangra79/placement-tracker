import { getFirestore, type Firestore } from "firebase/firestore";
import { getFirebaseApp } from "./firebase-app";
import { isFirebaseConfigured } from "./firebase-config";

export { isFirebaseConfigured };

/**
 * Returns the Cloud Firestore instance, or null when the project has not been
 * configured yet.
 */
export function getFirebaseDb(): Firestore | null {
  if (!isFirebaseConfigured) return null;
  return getFirestore(getFirebaseApp());
}
