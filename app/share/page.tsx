import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import ShareForm from "@/components/ShareForm";
import SiteFooter from "@/components/SiteFooter";
import RouteArt from "@/components/motion/RouteArt";
import MotionTitle from "@/components/motion/MotionTitle";

export const metadata: Metadata = {
  title: "Share your experience",
  description:
    "Tell juniors about the rounds, the questions and the outcome of your campus interview.",
  openGraph: { images: [{ url: "/assets/og-share.webp", width: 1200, height: 630, alt: "Share your interview experience" }] },
};

export default function SharePage() {
  return (
    <>
      <Navbar />

      <main className="archive-surface flex-1" id="main" tabIndex={-1}>
        <section className="border-b border-slate-200 bg-white">
          <div className="mx-auto w-full max-w-3xl px-5 py-12 sm:px-8 sm:py-16">
            <Link
              href="/archive#experiences"
              className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-900"
            >
              ← Back to experiences
            </Link>
            <MotionTitle as="h1" className="mt-4 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
              Share your interview experience
            </MotionTitle>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
              Ten minutes of writing helps juniors prepare for months. Describe
              each round honestly — the rejections are just as useful as the
              offers.
            </p>
          </div>
        </section>

        <div className="mx-auto w-full max-w-3xl px-5 py-10 sm:px-8 sm:py-14">
          <RouteArt route="share" className="share-motion-art" />
          <ShareForm />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
