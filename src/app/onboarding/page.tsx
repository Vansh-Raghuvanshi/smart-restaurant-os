import { Suspense } from "react";
import { OnboardingWizard } from "@/components/onboarding/OnboardingWizard";

export default function OnboardingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] text-sm text-stone-500">
          Loading HEARTOS onboarding...
        </div>
      }
    >
      <OnboardingWizard />
    </Suspense>
  );
}
