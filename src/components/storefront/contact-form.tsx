"use client";

import { useState, useTransition } from "react";
import { submitContactMessageAction } from "@/actions/storefront-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, Label } from "@/components/ui/primitives";

export function ContactForm() {
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(
    null
  );
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          const res = await submitContactMessageAction(formData);
          setStatus(res);
        });
      }}
      className="space-y-4"
    >
      {status && (
        <Alert variant={status.ok ? "success" : "destructive"}>
          {status.message}
        </Alert>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="name">আপনার নাম *</Label>
          <Input id="name" name="name" required placeholder="পূর্ণ নাম লিখুন" />
        </div>
        <div>
          <Label htmlFor="phone">মোবাইল নম্বর *</Label>
          <Input
            id="phone"
            name="phone"
            required
            placeholder="017XXXXXXXX"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <Label htmlFor="email">ইমেইল (ঐচ্ছিক)</Label>
          <Input
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <Label htmlFor="subject">বিষয় *</Label>
          <Input
            id="subject"
            name="subject"
            required
            placeholder="গায়ে হলুদ / ইভেন্ট অর্ডার / সাধারণ জিজ্ঞাসা"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="message">বিস্তারিত বার্তা *</Label>
        <Textarea
          id="message"
          name="message"
          required
          placeholder="আপনার পছন্দের পিঠা, পরিমাণ, অনুষ্ঠানের তারিখ বা যেকোনো প্রশ্ন লিখুন..."
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
        {isPending ? "পাঠানো হচ্ছে..." : "বার্তা পাঠান"}
      </Button>
    </form>
  );
}
