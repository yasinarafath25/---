import * as React from "react";
import { cn } from "@/lib/utils";

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      "flex min-h-[96px] w-full rounded-md border border-[#D9CCB8] bg-white px-3.5 py-2.5 text-base text-[#29251F] placeholder:text-[#777064]/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245C45] focus-visible:border-[#245C45] disabled:cursor-not-allowed disabled:opacity-50",
      className
    )}
    {...props}
  />
));
Textarea.displayName = "Textarea";
