"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="min-h-[65vh] flex items-center justify-center px-4">
      <div className="rounded-lg border border-[#F1B9B5] bg-white p-8 max-w-md text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[#A63228] mb-2">
          সাময়িক ত্রুটি
        </p>
        <h2 className="text-xl font-bold text-[#29251F] mb-2">
          পাতাটি লোড করতে সামান্য অসুবিধা হয়েছে
        </h2>
        <p className="text-sm text-[#777064] mb-6">
          অনুগ্রহ করে পুনরায় চেষ্টা করুন অথবা মূল পাতায় ফিরে যান।
        </p>
        <Button onClick={() => reset()}>পুনরায় চেষ্টা করুন</Button>
      </div>
    </div>
  );
}
