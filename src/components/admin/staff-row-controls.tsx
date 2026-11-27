"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { updateStaffAction } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { ADMIN_ROLES, ADMIN_ROLE_BN } from "@/lib/labels";
import type { AdminRole } from "@/types/domain";

export function StaffRowControls({
  adminId,
  role,
  isActive,
}: {
  adminId: string;
  role: AdminRole;
  isActive: boolean;
}) {
  const router = useRouter();
  const [nextRole, setNextRole] = useState<AdminRole>(role);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const run = (patch: { role?: string; is_active?: boolean }) =>
    startTransition(async () => {
      setError(null);
      const res = await updateStaffAction(adminId, patch);
      if (!res.ok) setError(res.message);
      router.refresh();
    });

  return (
    <div className="flex flex-col items-end gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={nextRole}
          onChange={(e) => setNextRole(e.target.value as AdminRole)}
          aria-label="ভূমিকা"
          className="h-9 rounded-md border border-[#E9DFD0] bg-white px-2 text-xs font-bold"
        >
          {ADMIN_ROLES.map((r) => (
            <option key={r} value={r}>
              {ADMIN_ROLE_BN[r]}
            </option>
          ))}
        </select>
        <Button
          size="sm"
          disabled={isPending || nextRole === role}
          onClick={() => run({ role: nextRole })}
        >
          ভূমিকা সংরক্ষণ
        </Button>
        <Button
          size="sm"
          variant={isActive ? "destructive" : "outline"}
          disabled={isPending}
          onClick={() => {
            if (isActive && !window.confirm("এই স্টাফের অ্যাডমিন প্রবেশাধিকার বন্ধ করবেন?")) return;
            run({ is_active: !isActive });
          }}
        >
          {isActive ? "প্রবেশাধিকার বন্ধ" : "পুনরায় চালু"}
        </Button>
      </div>
      {error && <span className="text-[11px] font-semibold text-[#A63228]">{error}</span>}
    </div>
  );
}
