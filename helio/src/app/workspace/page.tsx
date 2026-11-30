import Link from "next/link";
import { HELPERS } from "@/lib/helpers";

export default function WorkspaceHome() {
  return (
    <div>
      <div className="rise mb-8 max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--teal)]">
          Your AI workforce
        </p>
        <h1 className="display mt-2 text-5xl md:text-6xl">Meet the team</h1>
        <p className="mt-3 text-[var(--muted)]">
          Delegate to a specialist, teach everyone through Brain, or ask Forge to
          scaffold a new product.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {HELPERS.map((h, i) => (
          <Link
            key={h.id}
            href={`/workspace/helpers/${h.id}`}
            className={`helper-tile rise rise-delay-${(i % 4) + 1} rounded-[1.4rem] border border-[var(--line)] bg-white/75 p-5`}
            style={{ ["--tile-accent" as string]: h.accent }}
          >
            <div className="flex items-center justify-between">
              <span
                className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-sm font-bold text-white"
                style={{ background: h.color }}
              >
                {h.name.slice(0, 1)}
              </span>
              <span className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                {h.role}
              </span>
            </div>
            <h2 className="display mt-4 text-3xl">{h.name}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">{h.tagline}</p>
            <p className="mt-4 text-xs font-medium text-[var(--teal)]">
              {h.skills.join(" · ")}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}
