import Link from "next/link";
import { Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ADMIN_ROLE_BN } from "@/lib/labels";
import type { AdminRole } from "@/types/domain";

export function AdminAccessDenied({ role }: { role: string }) {
  return (
    <div className="max-w-lg mx-auto my-12 rounded-lg border border-[#F1B9B5] bg-white p-8 text-center space-y-4">
      <div className="mx-auto h-12 w-12 rounded-md border border-[#F1B9B5] bg-[#FCECEB] text-[#A63228] flex items-center justify-center">
        <Lock className="h-5 w-5" />
      </div>
      <h1 className="text-xl font-bold text-[#29251F]">
        প্রবেশাধিকার সংরক্ষিত (403 Forbidden)
      </h1>
      <p className="text-sm text-[#777064]">
        আপনার বর্তমান ভূমিকা (<strong>{ADMIN_ROLE_BN[role as AdminRole] ?? role}</strong>) অনুযায়ী এই বিভাগটি দেখার বা পরিবর্তনের অনুমতি নেই।
      </p>
      <Link href="/admin">
        <Button variant="outline" size="sm">
          অ্যাডমিন ওভারভিউতে ফিরুন
        </Button>
      </Link>
    </div>
  );
}
