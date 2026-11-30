"use client";

import { useEffect, useState, useTransition } from "react";

type Entry = {
  id: string;
  title: string;
  content: string;
  kind: string;
  createdAt: string;
};

export default function BrainPage() {
  const [entries, setEntries] = useState<Entry[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [kind, setKind] = useState("brand");
  const [pending, startTransition] = useTransition();
  const [loaded, setLoaded] = useState(false);

  function refresh() {
    return fetch("/api/brain")
      .then((r) => r.json())
      .then((data) => setEntries(data.entries ?? []))
      .finally(() => setLoaded(true));
  }

  useEffect(() => {
    refresh();
  }, []);

  function addEntry() {
    if (!title.trim() || !content.trim() || pending) return;
    startTransition(async () => {
      const res = await fetch("/api/brain", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ title, content, kind }),
      });
      if (res.ok) {
        setTitle("");
        setContent("");
        await refresh();
      }
    });
  }

  function remove(id: string) {
    startTransition(async () => {
      await fetch(`/api/brain?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await refresh();
    });
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="rise panel rounded-[1.5rem] p-5 md:p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--teal)]">
          Shared memory
        </p>
        <h1 className="display mt-2 text-4xl md:text-5xl">Brain</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          Teach Brigade your brand, offers, and rules once. Every employee pulls from
          this before they reply.
        </p>

        <div className="mt-6 space-y-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title — e.g. Brand voice"
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none ring-[var(--lime)] focus:ring-2"
          />
          <select
            value={kind}
            onChange={(e) => setKind(e.target.value)}
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none"
          >
            <option value="brand">Brand</option>
            <option value="product">Product</option>
            <option value="policy">Policy</option>
            <option value="note">Note</option>
          </select>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            placeholder="Paste guidelines, FAQs, offers, tone notes…"
            className="w-full rounded-2xl border border-[var(--line)] bg-white px-4 py-3 outline-none ring-[var(--lime)] focus:ring-2"
          />
          <button
            type="button"
            className="btn btn-primary"
            onClick={addEntry}
            disabled={pending}
          >
            Save to Brain
          </button>
        </div>
      </section>

      <section className="rise rise-delay-2 space-y-3">
        {!loaded ? (
          <p className="text-sm text-[var(--muted)]">Loading Brain…</p>
        ) : entries.length === 0 ? (
          <div className="rounded-[1.5rem] border border-dashed border-[var(--line)] bg-white/60 px-5 py-10 text-sm text-[var(--muted)]">
            Brain is empty. Add a brand kit snippet to unlock contextual replies.
          </div>
        ) : (
          entries.map((entry) => (
            <article
              key={entry.id}
              className="rounded-[1.35rem] border border-[var(--line)] bg-white/75 p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)]">
                    {entry.kind}
                  </p>
                  <h2 className="mt-1 text-xl font-semibold">{entry.title}</h2>
                </div>
                <button
                  type="button"
                  className="text-sm font-semibold text-[var(--coral)]"
                  onClick={() => remove(entry.id)}
                >
                  Remove
                </button>
              </div>
              <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-[var(--muted)]">
                {entry.content}
              </p>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
