import { Suspense } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import CompanyProfile from "@/components/CompanyProfile";

function CompanyShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-slate-50">
      <Navbar />
      <main className="flex-1">{children}</main>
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

function CompanyFallback() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading company page"
      className="mx-auto w-full max-w-6xl px-5 py-12 sm:px-8"
    >
      <div className="flex items-center gap-4">
        <span className="h-14 w-14 animate-pulse rounded-2xl bg-slate-200" />
        <div className="space-y-2">
          <span className="block h-7 w-40 animate-pulse rounded bg-slate-200" />
          <span className="block h-4 w-56 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((item) => (
          <div key={item} className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
      <div className="mt-8 space-y-4">
        {[0, 1].map((item) => (
          <div key={item} className="h-40 animate-pulse rounded-2xl bg-slate-100" />
        ))}
      </div>
    </div>
  );
}

async function CompanyContent({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  const { key } = await params;
  return <CompanyProfile companyKey={key} />;
}

export default function CompanyPage({
  params,
}: {
  params: Promise<{ key: string }>;
}) {
  return (
    <CompanyShell>
      <Suspense fallback={<CompanyFallback />}>
        <CompanyContent params={params} />
      </Suspense>
      <div className="mx-auto w-full max-w-6xl px-5 pb-14 sm:px-8">
        <p className="text-xs text-slate-500">
          Looking for another company?{" "}
          <Link href="/" className="font-semibold text-indigo-600 hover:text-indigo-500">
            Browse all experiences
          </Link>
        </p>
      </div>
    </CompanyShell>
  );
}
