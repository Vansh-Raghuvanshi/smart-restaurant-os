import { Suspense } from "react";
import { GuestApp } from "@/components/guest/GuestApp";

export default function GuestRootPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#FAF9F6]" />}>
      <GuestApp tableId="T4" />
    </Suspense>
  );
}
