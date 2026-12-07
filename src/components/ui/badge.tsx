import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#0f2544] text-white",
        crimson: "bg-[#b91c1c] text-white",
        gold: "bg-amber-100 text-amber-900 border border-amber-300",
        emerald: "bg-emerald-100 text-emerald-900 border border-emerald-300",
        slate: "bg-slate-100 text-slate-800 border border-slate-200",
        destructive: "bg-red-100 text-red-900 border border-red-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
