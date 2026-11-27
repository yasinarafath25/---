"use client";

import { useState, useTransition } from "react";
import { subscribeNewsletterAction } from "@/actions/storefront-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function NewsletterForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          const res = await subscribeNewsletterAction(formData);
          setMessage(res.message);
        });
      }}
      className="max-w-md mx-auto space-y-3"
    >
      <div className="flex flex-col sm:flex-row gap-2.5">
        <Input
          type="email"
          name="email"
          required
          placeholder="আপনার ইমেইল ঠিকানা লিখুন..."
          className="bg-white"
        />
        <Button type="submit" variant="accent" disabled={isPending}>
          {isPending ? "যুক্ত হচ্ছে..." : "যুক্ত হোন"}
        </Button>
      </div>
      {message && (
        <p className="text-xs font-semibold text-[#D6A64F] text-center">
          {message}
        </p>
      )}
    </form>
  );
}
