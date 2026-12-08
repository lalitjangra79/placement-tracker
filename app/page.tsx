import Navbar from "@/components/Navbar";
import ExperienceExplorer from "@/components/ExperienceExplorer";

export default function Home() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <ExperienceExplorer />

        <section id="share" className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
          <div className="overflow-hidden rounded-3xl bg-slate-900 px-6 py-12 text-center sm:px-12">
            <h2 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">
              Just finished an interview? Pay it forward.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
              Ten minutes of writing helps juniors prepare for months. Share the
              rounds, the questions and what you would do differently.
            </p>
            <a
              href="#experiences"
              className="mt-7 inline-flex rounded-xl bg-white px-5 py-2.5 text-sm font-semibold text-slate-900 transition-colors hover:bg-slate-200"
            >
              Share your experience
            </a>
          </div>
        </section>
      </main>

      <footer id="about" className="border-t border-slate-200 bg-white">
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
