import type { Badge } from "../products";

const tones: Record<Badge["tone"], string> = {
  neutral: "bg-zinc-100 text-zinc-700 ring-zinc-200",
  pending: "bg-amber-50 text-amber-800 ring-amber-200",
  live: "bg-green-50 text-green-800 ring-green-200",
  rejected: "bg-red-50 text-red-800 ring-red-200",
  edited: "bg-sky-50 text-sky-800 ring-sky-200",
};

export function ProductBadge({ badge }: { badge: Badge }) {
  return <span className={`inline-flex shrink-0 items-center rounded px-2 py-0.5 text-xs font-medium ring-1 ${tones[badge.tone]}`}>{badge.label}</span>;
}
