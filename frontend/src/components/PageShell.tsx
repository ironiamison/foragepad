import { ReactNode } from "react";
import { MobileNav } from "@/components/MobileNav";
import { FurnaceBackdrop } from "@/components/FurnaceBackdrop";
import { FurnaceFireCanvas } from "@/components/FurnaceFireCanvas";
import { ChainGuard } from "@/components/ChainGuard";

export function PageShell({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`page-shell grid-bg furnace-shell ${className}`.trim()}>
      <FurnaceFireCanvas intensity={0.35} />
      <FurnaceBackdrop />
      <ChainGuard />
      <div className="page-content">{children}</div>
      <MobileNav />
    </div>
  );
}
