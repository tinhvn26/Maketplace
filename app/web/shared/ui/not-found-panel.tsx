import Link from "next/link";
import { PackageSearch } from "lucide-react";
import { buttonClass } from "./ui";

export function NotFoundPanel({ title, message }: { title: string; message: string }) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-6">
      <div className="flex flex-col items-center gap-3 rounded border border-zinc-200 bg-white px-4 py-16 text-center">
        <PackageSearch aria-hidden className="size-12 text-zinc-300" strokeWidth={1.75} />
        <h1 className="text-lg font-semibold text-zinc-900">{title}</h1>
        <p className="max-w-md text-sm text-zinc-600">{message}</p>
        <Link href="/" className={buttonClass("primary", "mt-2")}>
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}
