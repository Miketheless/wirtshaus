import { cn } from "@/lib/cn";
import type { PropsWithChildren } from "react";

type CardProps = PropsWithChildren<{ className?: string }>;

export const Card = ({ children, className }: CardProps) => (
  <div className={cn("rounded-3xl border border-amber-100 bg-white/90 p-6 shadow-lg shadow-amber-900/5", className)}>
    {children}
  </div>
);
