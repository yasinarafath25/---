"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateOrderNoteAction } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function OrderNoteEditor({
  orderId,
  initialNote,
}: {
  orderId: string;
  initialNote: string;
}) {
  const router = useRouter();
  const [note, setNote] = useState(initialNote);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="space-y-2">
      <Textarea
        value={note}
        onChange={(e) => setNote(e.target.value)}
        maxLength={1000}
        placeholder="কিচেন/ডেলিভারি টিমের জন্য অভ্যন্তরীণ নোট (গ্রাহক দেখতে পাবেন না)"
        className="min-h-24"
      />
      <div className="flex items-center gap-3">
        <Button
          size="sm"
          disabled={isPending || note === initialNote}
          onClick={() =>
            startTransition(async () => {
              const res = await updateOrderNoteAction(orderId, note);
              setMsg({ ok: res.ok, text: res.message });
              if (res.ok) router.refresh();
            })
          }
        >
          {isPending ? "সংরক্ষণ হচ্ছে..." : "নোট সংরক্ষণ"}
        </Button>
        {msg && (
          <span
            className={`text-xs font-semibold ${msg.ok ? "text-[#1F6E4A]" : "text-[#A63228]"}`}
          >
            {msg.text}
          </span>
        )}
      </div>
    </div>
  );
}
