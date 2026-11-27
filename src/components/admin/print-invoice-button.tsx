"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

export function PrintInvoiceButton() {
  return (
    <Button onClick={() => window.print()} size="sm">
      <Printer className="h-4 w-4" /> প্রিন্ট করুন
    </Button>
  );
}
