import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-sm px-2.5 py-0.5 text-xs font-semibold tracking-wide transition-colors",
  {
    variants: {
      variant: {
        default: "bg-[#245C45] text-white",
        secondary: "bg-[#B65F3D] text-white",
        accent: "bg-[#D6A64F]/20 text-[#5F410D] border border-[#D6A64F]/50",
        outline: "border border-[#D9CCB8] bg-white text-[#29251F]",
        success: "bg-[#EAF5EF] text-[#1F6E4A] border border-[#C6E1D3]",
        warning: "bg-[#FDF3E1] text-[#8A4F10] border border-[#EDD097]",
        danger: "bg-[#FCECEB] text-[#A63228] border border-[#EAB6B2]",
        muted: "bg-[#F5ECDC] text-[#5F584D]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <div className={cn(badgeVariants({ variant }), className)} {...props} />;
}
