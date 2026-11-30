"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import type { Helper } from "@/lib/helpers";

type Msg = { id: string; role: string; content: string };

function renderInline(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("_") && part.endsWith("_")) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }
    return <span key={i}>{part}</span>;
  });
}

function MessageBody({ content }: { content: string }) {
  const blocks = content.split(/\n{2,}/);
  return (
    <div className="space-y-2">
      {blocks.map((block, i) => {
        const lines = block.split("\n");
        if (lines.every((l) => /^\d+\.\s/.test(l.trim()) || l.trim() === "")) {
          return (
            <ol key={i} className="list-decimal space-y-1 pl-5">
              {lines
                .filter((l) => l.trim())
                .map((l, j) => (
                  <li key={j}>{renderInline(l.replace(/^\d+\.\s/, ""))}</li>
                ))}
            </ol>
          );
        }
        return (
          <div key={i} className="space-y-1">
            {lines.map((line, j) => {
              if (line.startsWith("### ")) {
                return (
                  <p key={j} className="font-semibold">
                    {renderInline(line.slice(4))}
                  </p>
                );
              }
              if (line.startsWith("- ")) {
                return (
                  <p key={j} className="pl-3">
                    • {renderInline(line.slice(2))}
                  </p>
                );
              }
              return <p key={j}>{renderInline(line)}</p>;
            })}
          </div>
        );
      })}
    </div>
  );
}

export function HelperChat({ helper }: { helper: Helper }) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [mode, setMode] = useState<"live" | "sample" | null>(null);
  const [pending, startTransition] = useTransition();
  const [loading, setLoading] = useState(true);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/chat?helperId=${helper.id}`)
      .then((r) => r.json())
      .then((data) => {
        setConversationId(data.conversationId);
        setMessages(data.messages ?? []);
      })
      .finally(() => setLoading(false));
  }, [helper.id]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  function send() {
    const text = input.trim();
    if (!text || pending) return;
    setInput("");
    const optimistic: Msg = {
      id: `local-${Date.now()}`,
      role: "user",
      content: text,
    };
    setMessages((m) => [...m, optimistic]);

    startTransition(async () => {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          helperId: helper.id,
          conversationId,
          message: text,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessages((m) => [
          ...m,
          {
            id: `err-${Date.now()}`,
            role: "assistant",
            content: "Could not reach Brigade right now. Try again.",
          },
        ]);
        return;
      }
      setConversationId(data.conversationId);
      setMode(data.mode);
      setMessages((m) => [...m, data.message]);
    });
  }

  return (
    <div className="grid h-[calc(100vh-8.5rem)] grid-rows-[auto_1fr_auto] overflow-hidden rounded-[1.5rem] border border-[var(--line)] bg-white/70 shadow-[var(--shadow)] backdrop-blur">
      <div
        className="flex items-start justify-between gap-4 border-b border-[var(--line)] px-5 py-4"
        style={{ background: `linear-gradient(120deg, ${helper.color}, #0b1f21)` }}
      >
        <div className="text-white">
          <p className="text-xs uppercase tracking-[0.18em] text-white/70">
            {helper.role}
          </p>
          <h1 className="display mt-1 text-3xl">{helper.name}</h1>
          <p className="mt-1 max-w-xl text-sm text-white/80">{helper.tagline}</p>
        </div>
        <div className="hidden rounded-2xl bg-white/10 px-3 py-2 text-xs text-white/90 sm:block">
          {helper.skills.join(" · ")}
        </div>
      </div>

      <div className="space-y-3 overflow-y-auto px-4 py-5 md:px-6">
        {loading ? (
          <p className="text-sm text-[var(--muted)]">Loading conversation…</p>
        ) : messages.length === 0 ? (
          <div className="rise mx-auto max-w-lg rounded-2xl border border-dashed border-[var(--line)] bg-[var(--fog)] px-5 py-6 text-sm text-[var(--muted)]">
            Ask {helper.name} for {helper.specialty.toLowerCase()}. Mentions from
            Brain are applied automatically.
          </div>
        ) : (
          messages.map((m) => (
            <div
              key={m.id}
              className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`chat-bubble max-w-[min(42rem,92%)] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  m.role === "user"
                    ? "bg-[var(--ink)] text-[var(--lime)]"
                    : "border border-[var(--line)] bg-white text-[var(--ink)]"
                }`}
              >
                <MessageBody content={m.content} />
              </div>
            </div>
          ))
        )}
        {pending ? (
          <div className="text-sm text-[var(--muted)]">{helper.name} is working…</div>
        ) : null}
        <div ref={endRef} />
      </div>

      <div className="border-t border-[var(--line)] bg-white/80 p-3 md:p-4">
        {mode === "sample" ? (
          <p className="mb-2 text-xs text-[var(--muted)]">
            Sample reply mode — live OpenAI responses unlock after you add the key.
          </p>
        ) : null}
        <form
          className="flex gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={`Message ${helper.name}…`}
            className="min-w-0 flex-1 rounded-full border border-[var(--line)] bg-white px-4 py-3 outline-none ring-[var(--lime)] focus:ring-2"
          />
          <button type="submit" className="btn btn-primary" disabled={pending}>
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
