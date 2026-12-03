import { InfoNav } from "@/features/policies/components/policy-nav";

export default function InfoLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 py-6 md:grid-cols-[14rem_1fr] md:gap-6">
      <aside>
        <InfoNav />
      </aside>
      <article className="min-w-0 rounded border border-zinc-200 bg-white p-5 sm:p-8">{children}</article>
    </div>
  );
}
