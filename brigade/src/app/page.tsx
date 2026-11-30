import Link from "next/link";
import { HELPERS } from "@/lib/helpers";

export default function HomePage() {
  return (
    <div className="relative min-h-screen overflow-hidden atmosphere">
      <div className="grain absolute inset-0" aria-hidden />

      <div className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-5 md:px-6">
        <header className="flex items-center justify-between gap-4">
          <div className="brand-mark text-3xl md:text-4xl">Brigade</div>
          <div className="flex items-center gap-2">
            <Link href="/workspace" className="btn btn-ghost hidden sm:inline-flex">
              Open workspace
            </Link>
            <Link href="/workspace" className="btn btn-primary">
              Hire your team
            </Link>
          </div>
        </header>

        <section className="relative mt-10 grid min-h-[72vh] items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="rise">
            <h1 className="display text-[clamp(3.4rem,9vw,6.8rem)] text-[var(--ink)]">
              Brigade
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-[var(--muted)] md:text-xl">
              Specialized AI employees that share one Brain, run automations, and
              can blueprint full apps — on desktop and phone.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/workspace" className="btn btn-lime">
                Enter workspace
              </Link>
              <Link href="/workspace/builder" className="btn btn-ghost">
                Generate an app
              </Link>
            </div>
          </div>

          <div className="relative rise rise-delay-2 min-h-[320px] lg:min-h-[480px]">
            <div
              className="absolute inset-0 rounded-[2rem]"
              style={{
                background:
                  "linear-gradient(145deg, #0b2427 0%, #0f5c57 48%, #16302b 100%)",
              }}
            />
            <div className="absolute inset-0 overflow-hidden rounded-[2rem]">
              <div className="orbit absolute left-1/2 top-1/2 h-[120%] w-[120%] -translate-x-1/2 -translate-y-1/2 opacity-40">
                <div className="absolute left-[12%] top-[18%] h-3 w-3 rounded-full bg-[var(--lime)]" />
                <div className="absolute right-[16%] top-[28%] h-2.5 w-2.5 rounded-full bg-[var(--amber)]" />
                <div className="absolute bottom-[22%] left-[30%] h-2 w-2 rounded-full bg-[var(--coral)]" />
              </div>
              <div className="absolute inset-0 flex flex-col justify-between p-6 text-white md:p-8">
                <div>
                  <p className="text-xs uppercase tracking-[0.22em] text-white/60">
                    Live roster
                  </p>
                  <p className="display mt-2 text-4xl md:text-5xl">
                    10 AI employees
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {HELPERS.slice(0, 6).map((h) => (
                    <div
                      key={h.id}
                      className="rounded-2xl border border-white/10 bg-white/10 px-3 py-3 backdrop-blur"
                    >
                      <div
                        className="mb-2 h-2 w-2 rounded-full pulse-dot"
                        style={{ background: h.accent }}
                      />
                      <p className="font-semibold">{h.name}</p>
                      <p className="text-xs text-white/65">{h.role}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-24">
          <h2 className="display rise text-4xl md:text-5xl">One job per hire</h2>
          <p className="rise rise-delay-1 mt-3 max-w-2xl text-[var(--muted)]">
            Like Sintra-style specialists, each Brigade employee owns a lane — then
            Forge blueprints apps the Marblism way.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {HELPERS.map((h, i) => (
              <Link
                key={h.id}
                href={`/workspace/helpers/${h.id}`}
                className={`helper-tile rise rise-delay-${(i % 4) + 1} rounded-[1.35rem] p-5 text-white`}
                style={{
                  background: `linear-gradient(145deg, ${h.color}, #071618)`,
                  ["--tile-accent" as string]: h.accent,
                }}
              >
                <p className="text-xs uppercase tracking-[0.16em] text-white/55">
                  {h.role}
                </p>
                <h3 className="display mt-2 text-3xl">{h.name}</h3>
                <p className="mt-2 text-sm text-white/75">{h.tagline}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="mt-24 grid gap-6 lg:grid-cols-3">
          {[
            {
              title: "Shared Brain",
              copy: "Drop brand docs once. Every employee reads them before they work.",
            },
            {
              title: "Automations",
              copy: "Schedule recurring work — weekly briefs, social packs, inbox drafts.",
            },
            {
              title: "App Builder",
              copy: "Describe a product. Forge returns pages, models, and a build plan.",
            },
          ].map((item, i) => (
            <div
              key={item.title}
              className={`panel rise rise-delay-${i + 1} rounded-[1.4rem] p-6`}
            >
              <h3 className="display text-3xl">{item.title}</h3>
              <p className="mt-3 text-[var(--muted)]">{item.copy}</p>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
