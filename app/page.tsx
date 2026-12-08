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
        <section
          id="about"
          className="scroll-mt-20 border-t border-slate-200 bg-white"
        >
          <div className="mx-auto w-full max-w-6xl px-5 py-16 sm:px-8">
            <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:items-start">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
                  About
                </p>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
                  A placement archive written by the people who sat through it.
                </h2>
                <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
                  PlacementTracker is a student-run project that keeps interview
                  experiences in one place. Each entry records the company, role,
                  branch and year, how the rounds went, the questions asked, the
                  difficulty and the final outcome — so juniors can prepare from
                  what actually happened instead of guesswork.
                </p>
                <p className="mt-4 text-sm leading-6 text-slate-600 sm:text-base">
                  Experiences are shared by students from your own campus. Sign in
                  with Google to add yours and help the next batch walk in knowing
                  what to expect.
                </p>
              </div>

              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
                {[
                  {
                    title: "Real rounds, real questions",
                    body: "Every experience lists the rounds in order with the questions asked in each one.",
                  },
                  {
                    title: "Search and filter",
                    body: "Narrow down by company, branch, year, difficulty or outcome to find the story closest to yours.",
                  },
                  {
                    title: "Built by students",
                    body: "A free, non-commercial project for campus placements — no ads, no accounts to pay for.",
                  },
                ].map((card) => (
                  <li
                    key={card.title}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                  >
                    <h3 className="text-sm font-semibold text-slate-900">
                      {card.title}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-slate-600">
                      {card.body}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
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
