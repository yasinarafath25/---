"use client";

import { useTransition } from "react";
import {
  moderateReviewAction,
  resolveContactMessageAction,
} from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";

export function ReviewModerationButtons({
  reviewId,
  isApproved,
}: {
  reviewId: string;
  isApproved: boolean;
}) {
  const [isPending, startTransition] = useTransition();
  return (
    <div className="flex gap-2">
      {!isApproved ? (
        <Button
          size="sm"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await moderateReviewAction(reviewId, true);
            })
          }
        >
          অনুমোদন করুন
        </Button>
      ) : (
        <Button
          size="sm"
          variant="outline"
          disabled={isPending}
          onClick={() =>
            startTransition(async () => {
              await moderateReviewAction(reviewId, false);
            })
          }
        >
          লুকান
        </Button>
      )}
    </div>
  );
}

export function ResolveMessageButton({ messageId }: { messageId: string }) {
  const [isPending, startTransition] = useTransition();
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={isPending}
      onClick={() =>
        startTransition(async () => {
          await resolveContactMessageAction(messageId);
        })
      }
    >
      সমাধানকৃত চিহ্নিত করুন
    </Button>
  );
}
