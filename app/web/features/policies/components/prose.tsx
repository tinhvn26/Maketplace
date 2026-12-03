import type { ReactNode } from "react";

/** Long-form text for the policy pages: readable line length, clear section rhythm. */
export function DocumentHeader({ title, updated }: { title: string; updated: string }) {
  return (
    <header className="mb-6 border-b border-zinc-200 pb-4">
      <h1 className="text-2xl font-semibold text-zinc-900">{title}</h1>
      <p className="mt-1 text-sm text-zinc-500">Cập nhật lần cuối: {updated}</p>
    </header>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mt-6 max-w-prose first-of-type:mt-0">
      <h2 className="text-base font-semibold text-zinc-900">{title}</h2>
      <div className="mt-2 space-y-2 text-sm leading-6 text-zinc-700 [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">{children}</div>
    </section>
  );
}
