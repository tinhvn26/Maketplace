"use client";

import { Minus, Plus } from "lucide-react";

export function QuantityStepper({ value, onChange, label, disabled = false }: { value: number; onChange: (value: number) => void; label: string; disabled?: boolean }) {
  return (
    <div className="inline-flex items-center rounded border border-zinc-300" role="group" aria-label={label}>
      <button
        type="button"
        onClick={() => onChange(Math.max(1, value - 1))}
        disabled={disabled || value <= 1}
        aria-label="Giảm số lượng"
        className="flex size-9 items-center justify-center text-zinc-700 hover:bg-zinc-50 disabled:text-zinc-300"
      >
        <Minus aria-hidden className="size-4" strokeWidth={1.75} />
      </button>
      <input
        aria-label="Số lượng"
        inputMode="numeric"
        value={value}
        disabled={disabled}
        onChange={(event) => {
          const next = Number(event.target.value.replace(/\D/g, ""));
          onChange(Math.min(999, Math.max(1, next || 1)));
        }}
        className="h-9 w-12 border-x border-zinc-300 text-center text-sm tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-brand/30 disabled:bg-zinc-50"
      />
      <button
        type="button"
        onClick={() => onChange(Math.min(999, value + 1))}
        disabled={disabled || value >= 999}
        aria-label="Tăng số lượng"
        className="flex size-9 items-center justify-center text-zinc-700 hover:bg-zinc-50 disabled:text-zinc-300"
      >
        <Plus aria-hidden className="size-4" strokeWidth={1.75} />
      </button>
    </div>
  );
}
