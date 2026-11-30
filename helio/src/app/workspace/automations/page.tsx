"use client";

import { useEffect, useState, useTransition } from "react";
import { HELPERS } from "@/lib/helpers";

type Automation = {
  id: string;
  helperId: string;
  name: string;
  prompt: string;
  schedule: string;
  enabled: boolean;
  lastRunAt: string | null;
  lastResult: string | null;
};

export default function AutomationsPage() {
  const [items, setItems] = useState<Automation[]>([]);
  const [name, setName] = useState("");
  const [prompt, setPrompt] = useState("");
  const [helperId, setHelperId] = useState("pulse");
  const [schedule, setSchedule] = useState("daily");
  const [pending, startTransition] = useTransition();
  const [activeResult, setActiveResult] = useState<string | null>(null);

  function refresh() {
    return fetch("/api/automations")
      .then((r) => r.json())
      .then((data) => setItems(data.automations ?? []));
  }

  useEffect(() => {
    refresh();
  }, []);

  function create() {
    if (!name.trim() || !prompt.trim() || pending) return;
    startTransition(async () => {
      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, prompt, helperId, schedule }),
      });
      if (res.ok) {
        setName("");
        setPrompt("");
        await refresh();
      }
    });
  }

  function run(id: string) {
    startTransition(async () => {
      const res = await fetch("/api/automations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ action: "run", id }),
      });
      const data = await res.json();
      if (res.ok) {
        setActiveResult(data.result);
        await refresh();
      }
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      await fetch(`/api/automations?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      await refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="rise panel rounded-[1.5rem] p-5 md:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--teal)]">
          Scheduled work
        </p>
        <h1 className="display mt-2 text-4xl md:text-5xl">Automations</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Describe recurring tasks in plain language. Run them now, or keep them
          ready on a schedule.
        </p>

        <div className="mt-6 space-y-3">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Name — e.g. Monday social pack"
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none ring-[var(--lime)] focus:ring-2"
          />
          <select
            value={helperId}
            onChange={(e) => setHelperId(e.target.value)}
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
          >
            {HELPERS.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} · {h.role}
              </option>
            ))}
          </select>
          <select
            value={schedule}
            onChange={(e) => setSchedule(e.target.value)}
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3"
          >
            <option value="hourly">Hourly</option>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={6}
            placeholder="What should the employee do each run?"
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none ring-[var(--lime)] focus:ring-2"
          />
          <button type="button" className="btn btn-primary" onClick={create} disabled={pending}>
            Create automation
          </button>
        </div>
      </section>

      <section className="space-y-3">
        {items.length === 0 ? (
          <div className="rise rounded-[1.5rem] border border-dashed border-[var(--line)] bg-white/60 px-5 py-10 text-sm text-[var(--muted)]">
            No automations yet. Create one for weekly briefs, inbox drafts, or SEO
            checks.
          </div>
        ) : (
          items.map((item) => {
            const helper = HELPERS.find((h) => h.id === item.helperId);
            return (
              <article
                key={item.id}
                className="rise rounded-[1.35rem] border border-[var(--line)] bg-white/75 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                      {helper?.name ?? item.helperId} · {item.schedule}
                    </p>
                    <h2 className="mt-1 text-xl font-semibold">{item.name}</h2>
                    <p className="mt-2 text-sm text-[var(--muted)]">{item.prompt}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className="btn btn-lime !px-3 !py-2 text-sm"
                      onClick={() => run(item.id)}
                      disabled={pending}
                    >
                      Run now
                    </button>
                    <button
                      type="button"
                      className="text-sm font-semibold text-[var(--coral)]"
                      onClick={() => remove(item.id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
                {item.lastResult ? (
                  <p className="mt-3 line-clamp-4 rounded-xl bg-[var(--fog)] px-3 py-2 text-xs text-[var(--muted)]">
                    Last run: {item.lastResult}
                  </p>
                ) : null}
              </article>
            );
          })
        )}

        {activeResult ? (
          <div className="rounded-[1.35rem] border border-[var(--line)] bg-[var(--ink)] p-5 text-sm text-[var(--mist)]">
            <p className="text-xs uppercase tracking-[0.16em] text-[var(--lime)]">
              Latest run
            </p>
            <pre className="mt-3 whitespace-pre-wrap font-sans leading-relaxed">
              {activeResult}
            </pre>
          </div>
        ) : null}
      </section>
    </div>
  );
}
