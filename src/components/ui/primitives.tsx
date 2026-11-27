import * as React from "react";
import { cn } from "@/lib/utils";

export const Label = React.forwardRef<
  HTMLLabelElement,
  React.LabelHTMLAttributes<HTMLLabelElement>
>(({ className, ...props }, ref) => (
  <label
    ref={ref}
    className={cn("block text-sm font-semibold text-[#29251F] mb-1.5", className)}
    {...props}
  />
));
Label.displayName = "Label";

export function Alert({
  className,
  variant = "default",
  ...props
}: React.HTMLAttributes<HTMLDivElement> & {
  variant?: "default" | "success" | "warning" | "destructive";
}) {
  const styles = {
    default: "border-[#E9DFD0] bg-[#FFF8ED] text-[#29251F]",
    success: "border-[#C6E1D3] bg-[#EAF5EF] text-[#1B573B]",
    warning: "border-[#EDD097] bg-[#FDF3E1] text-[#7D460B]",
    destructive: "border-[#EAB6B2] bg-[#FCECEB] text-[#942920]",
  }[variant];

  return (
    <div
      role="alert"
      className={cn("rounded-md border p-4 text-sm leading-relaxed", styles, className)}
      {...props}
    />
  );
}

export function Skeleton({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-[#EFE4D1]", className)}
      {...props}
    />
  );
}

export function Separator({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("h-px w-full bg-[#E9DFD0]", className)} {...props} />
  );
}
