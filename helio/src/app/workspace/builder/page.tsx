"use client";

import { useEffect, useState, useTransition } from "react";

type Blueprint = {
  name: string;
  summary: string;
  pages: { path: string; title: string; story: string }[];
  models: { name: string; fields: string[] }[];
  stack: string[];
  plan?: string;
  mode?: string;
};

type Project = {
  id: string;
  name: string;
  prompt: string;
  blueprint: Blueprint;
  createdAt: string;
};

export default function BuilderPage() {
  const [prompt, setPrompt] = useState(
    "A client portal where freelancers share proposals, invoices, and project updates with customers.",
  );
  const [projects, setProjects] = useState<Project[]>([]);
  const [active, setActive] = useState<Project | null>(null);
  const [pending, startTransition] = useTransition();

  function refresh() {
    return fetch("/api/apps")
      .then((r) => r.json())
      .then((data) => setProjects(data.projects ?? []));
  }

  useEffect(() => {
    refresh();
  }, []);

  function generate() {
    if (!prompt.trim() || pending) return;
    startTransition(async () => {
      const res = await fetch("/api/apps", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const data = await res.json();
      if (res.ok) {
        setActive(data);
        await refresh();
      }
    });
  }

  const blueprint = active?.blueprint;

  return (
    <div>
      <div className="rise mb-6 max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--teal)]">
          Marblism-style generation
        </p>
        <h1 className="display mt-2 text-5xl md:text-6xl">App Builder</h1>
        <p className="mt-3 text-[var(--muted)]">
          Describe a product. Forge returns pages, a data model, stack choices, and
          an implementation plan you can iterate on.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <section className="rise panel rounded-[1.5rem] p-5 md:p-6">
          <label className="text-sm font-semibold">Product prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={8}
            className="mt-2 w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none ring-[var(--lime)] focus:ring-2"
          />
          <button
            type="button"
            className="btn btn-primary mt-4 min-w-[11rem]"
            onClick={generate}
            disabled={pending}
            aria-busy={pending}
          >
            {pending ? "Forging…" : "Generate blueprint"}
          </button>

          <div className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
              Recent projects
            </h2>
            <div className="mt-3 space-y-2">
              {projects.length === 0 ? (
                <p className="text-sm text-[var(--muted)]">No blueprints yet.</p>
              ) : (
                projects.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setActive(p)}
                    className="block w-full rounded-2xl border border-[var(--line)] bg-white/80 px-4 py-3 text-left hover:border-[var(--teal)]"
                  >
                    <span className="font-semibold">{p.name}</span>
                    <span className="mt-1 block line-clamp-2 text-xs text-[var(--muted)]">
                      {p.prompt}
                    </span>
                  </button>
                ))
              )}
            </div>
          </div>
        </section>

        <section className="rise rise-delay-2 rounded-[1.5rem] border border-[var(--line)] bg-white/75 p-5 md:p-6">
          {!blueprint ? (
            <div className="flex h-full min-h-[320px] items-center justify-center text-sm text-[var(--muted)]">
              Your generated blueprint appears here.
            </div>
          ) : (
            <div className="space-y-6">
              <div>
                <p className="text-xs uppercase tracking-[0.16em] text-[var(--muted)]">
                  Blueprint{blueprint.mode === "sample" ? " · sample mode" : ""}
                </p>
                <h2 className="display mt-1 text-4xl">{blueprint.name}</h2>
                <p className="mt-2 text-sm text-[var(--muted)]">{blueprint.summary}</p>
              </div>

              <div>
                <h3 className="font-semibold">Pages</h3>
                <ul className="mt-2 space-y-2">
                  {blueprint.pages.map((page) => (
                    <li
                      key={page.path}
                      className="rounded-xl bg-[var(--fog)] px-3 py-2 text-sm"
                    >
                      <span className="font-semibold">{page.title}</span>
                      <span className="text-[var(--muted)]"> · {page.path}</span>
                      <p className="text-[var(--muted)]">{page.story}</p>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-semibold">Data model</h3>
                <div className="mt-2 grid gap-2 sm:grid-cols-3">
                  {blueprint.models.map((model) => (
                    <div
                      key={model.name}
                      className="rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
                    >
                      <p className="font-semibold">{model.name}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">
                        {model.fields.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="font-semibold">Stack</h3>
                <p className="mt-1 text-sm text-[var(--muted)]">
                  {blueprint.stack.join(" · ")}
                </p>
              </div>

              {blueprint.plan ? (
                <div>
                  <h3 className="font-semibold">Implementation plan</h3>
                  <pre className="mt-2 whitespace-pre-wrap rounded-2xl bg-[var(--ink)] p-4 font-sans text-sm leading-relaxed text-[var(--mist)]">
                    {blueprint.plan}
                  </pre>
                </div>
              ) : null}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
