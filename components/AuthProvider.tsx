"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { isFirebaseConfigured } from "@/lib/firebase-config";

type AuthContextValue = {
  user: User | null;
  loading: boolean;
  configured: boolean;
  error: string | null;
  observeAuth: () => void;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

async function loadAuth() {
  const [sdk, { getFirebaseApp }] = await Promise.all([import("firebase/auth"), import("@/lib/firebase-app")]);
  return { sdk, auth: sdk.getAuth(getFirebaseApp()) };
}

function messageForError(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code?: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Sign-in was cancelled.";
    case "auth/popup-blocked":
      return "Your browser blocked the sign-in popup. Allow popups and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized in your Firebase project.";
    case "auth/operation-not-allowed":
      return "Enable the Google provider in Firebase Authentication.";
    case "auth/invalid-api-key":
      return "The Firebase API key is invalid. Check your .env.local file.";
    default:
      return "Something went wrong while signing in. Please try again.";
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(isFirebaseConfigured);
  const [error, setError] = useState<string | null>(null);
  const [authRequested, setAuthRequested] = useState(false);
  const observeAuth = useCallback(() => setAuthRequested(true), []);

  useEffect(() => {
    if (!authRequested || !isFirebaseConfigured) return;
    let active = true;
    let unsubscribe: (() => void) | undefined;

    void loadAuth().then(({ sdk, auth }) => {
      if (!active) return;
      unsubscribe = sdk.onAuthStateChanged(auth, (nextUser) => {
        setUser(nextUser);
        setLoading(false);
      });
    }).catch((loadError: unknown) => {
      if (!active) return;
      setError(messageForError(loadError));
      setLoading(false);
    });

    return () => { active = false; unsubscribe?.(); };
  }, [authRequested]);

  const signInWithGoogle = useCallback(async () => {
    setError(null);
    if (!isFirebaseConfigured) {
      setError("Firebase is not configured yet. Add your project keys to .env.local.");
      return;
    }

    try {
      const { sdk, auth } = await loadAuth();
      const provider = new sdk.GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await sdk.signInWithPopup(auth, provider);
    } catch (signInError) {
      setError(messageForError(signInError));
    }
  }, []);

  const signOut = useCallback(async () => {
    setError(null);
    if (!isFirebaseConfigured) return;

    try {
      const { sdk, auth } = await loadAuth();
      await sdk.signOut(auth);
    } catch {
      setError("Could not sign out. Please try again.");
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      configured: isFirebaseConfigured,
      error,
      observeAuth,
      signInWithGoogle,
      signOut,
    }),
    [user, loading, error, observeAuth, signInWithGoogle, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(enabled = true) {
  const context = useContext(AuthContext);
  const observeAuth = context?.observeAuth;
  useEffect(() => {
    if (enabled) observeAuth?.();
  }, [enabled, observeAuth]);
  if (!context) {
    throw new Error("useAuth must be used inside an <AuthProvider>.");
  }
  return context;
}
