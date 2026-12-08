import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ShareForm from "@/components/ShareForm";

export const metadata: Metadata = {
  title: "Share your experience — PlacementTracker",
  description:
    "Tell juniors about the rounds, the questions and the outcome of your campus interview.",
};

export default function SharePage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
            <Link
              href="/"
              className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
            >
              ← Back to experiences
            </Link>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Share your interview experience
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Ten minutes of writing helps juniors prepare for months. Describe
              each round honestly — the rejections are just as useful as the
              offers.
            </p>
          </div>
        </section>

        <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
          <ShareForm />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-8 text-sm text-slate-500 sm:flex-row sm:px-8">
          <p>
            <span className="font-semibold text-slate-900">PlacementTracker</span>{" "}
            — built by students, for students.
          </p>
          <p>© 2026 PlacementTracker. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
