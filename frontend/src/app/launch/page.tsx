import { Suspense } from "react";
import LaunchWizard from "@/components/LaunchWizard";

export default function LaunchPage() {
  return (
    <Suspense fallback={null}>
      <LaunchWizard />
    </Suspense>
  );
}
