"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { TenantDashboard } from "@/components/workspace/TenantDashboard";

function WorkspaceContent() {
  const params = useParams<{ slug?: string }>();
  const slug = Array.isArray(params?.slug) ? params.slug[0] : params?.slug;
  return <TenantDashboard slug={slug || "default"} />;
}

export default function WorkspacePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm text-stone-500">
          Loading restaurant workspace...
        </div>
      }
    >
      <WorkspaceContent />
    </Suspense>
  );
}
