import type { Metadata } from "next";
import { Suspense } from "react";
import { ManagerSkeleton } from "@/features/admin/components/taxonomy-managers";
import { UserManager } from "@/features/admin/components/people-managers";

export const metadata: Metadata = { title: "Người dùng" };

export default function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  return (
    <Suspense fallback={<ManagerSkeleton />}>
      <UserManager searchParams={searchParams} />
    </Suspense>
  );
}
