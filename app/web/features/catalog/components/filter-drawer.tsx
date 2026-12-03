"use client";

import { useRef, type ReactNode } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import { buttonClass } from "@/shared/ui/ui";

/** Below lg the filters live in a modal dialog opened by a button; lg and up render them inline elsewhere. */
export function FilterDrawer({ activeCount, children }: { activeCount: number; children: ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  return (
    <div className="lg:hidden">
      <button type="button" onClick={() => dialog.current?.showModal()} className={buttonClass("outline", "gap-2")}>
        <SlidersHorizontal aria-hidden className="size-4" strokeWidth={1.75} />
        Bộ lọc{activeCount > 0 && <span className="tabular-nums text-brand">({activeCount})</span>}
      </button>
      <dialog
        ref={dialog}
        aria-label="Bộ lọc"
        className="m-0 ml-auto h-dvh max-h-none w-[min(22rem,100vw)] max-w-none bg-white p-0 backdrop:bg-black/40"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
          <h2 className="font-semibold">Bộ lọc</h2>
          <button type="button" onClick={() => dialog.current?.close()} className="rounded p-2 hover:bg-zinc-100" aria-label="Đóng bộ lọc">
            <X aria-hidden className="size-5" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-4">{children}</div>
      </dialog>
    </div>
  );
}
