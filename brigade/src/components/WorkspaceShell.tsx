"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

const NAV = [
  { href: "/workspace", label: "Team", exact: true },
  { href: "/workspace/brain", label: "Brain" },
  { href: "/workspace/automations", label: "Automations" },
  { href: "/workspace/builder", label: "Builder" },
];

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [viewer, setViewer] = useState<{ name: string; simulated?: boolean } | null>(
    null,
  );

  useEffect(() => {
    fetch("/api/me")
      .then((r) => r.json())
      .then((data) => {
        if (data.verified) {
          setViewer({ name: data.name, simulated: data.simulated });
        }
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="min-h-screen atmosphere relative">
      <div className="grain absolute inset-0" aria-hidden />
      <div className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col px-4 pb-8 pt-4 md:px-6">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link href="/" className="brand-mark text-2xl tracking-tight">
              Brigade
            </Link>
            <nav className="shell-nav hidden items-center gap-1 rounded-full border border-[var(--line)] bg-white/60 p-1 md:flex">
              {NAV.map((item) => {
                const current = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    className="rounded-full px-3.5 py-1.5 text-sm font-semibold text-[var(--muted)] transition hover:text-[var(--ink)]"
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>
          <div className="flex items-center gap-3 text-sm">
            {viewer ? (
              <span className="rounded-full border border-[var(--line)] bg-white/70 px-3 py-1.5 font-medium">
                {viewer.name}
                {viewer.simulated ? " · sample viewer" : ""}
              </span>
            ) : (
              <span className="text-[var(--muted)]">Loading…</span>
            )}
          </div>
        </header>

        <nav className="shell-nav mb-5 flex gap-1 overflow-x-auto rounded-full border border-[var(--line)] bg-white/60 p-1 md:hidden">
          {NAV.map((item) => {
            const current = item.exact
              ? pathname === item.href
              : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={current ? "page" : undefined}
                className="whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm font-semibold text-[var(--muted)]"
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
