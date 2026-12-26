"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import { GuestApp } from "@/components/guest/GuestApp";

function GuestTableContent() {
  const params = useParams<{ tableId?: string }>();
  const raw = Array.isArray(params?.tableId) ? params.tableId[0] : params?.tableId;
  return <GuestApp tableId={raw || "T4"} />;
}

export default function GuestTablePage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm font-medium text-stone-500">
          Loading table menu...
        </div>
      }
    >
      <GuestTableContent />
    </Suspense>
  );
}
