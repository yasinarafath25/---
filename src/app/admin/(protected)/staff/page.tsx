import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission, requireAdminSession } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { AdminActionForm } from "@/components/admin/admin-ui";
import { StaffRowControls } from "@/components/admin/staff-row-controls";
import { createStaffAction } from "@/actions/admin-actions";
import { ADMIN_ROLES, ADMIN_ROLE_BN } from "@/lib/labels";
import { ROLE_PERMISSIONS } from "@/lib/services/ecommerce-engine";
import { formatDateBn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";

const PERMISSION_BN: Record<string, string> = {
  "admin:manage_roles": "স্টাফ ও ভূমিকা",
  "settings:write": "সাইট সেটিংস",
  "catalog:write": "পণ্য, ক্যাটাগরি, কুপন, ডেলিভারি",
  "orders:write": "অর্ডার ও গ্রাহক",
  "content:write": "ব্যানার, কালেকশন, রিভিউ, ইনবক্স",
  "audit:read": "অডিট লগ",
};

export default async function AdminStaffPage() {
  const perm = await checkAdminPagePermission("admin:manage_roles");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;
  const me = await requireAdminSession();

  const staff = (await Repository.getAdminUsers());

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#29251F]">স্টাফ ও ভূমিকা ব্যবস্থাপনা</h1>
        <p className="text-sm text-[#777064]">
          কিচেন, অর্ডার ও কন্টেন্ট টিমের সদস্য যোগ করুন এবং প্রত্যেকের প্রবেশাধিকার নির্ধারণ করুন
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
        {ADMIN_ROLES.map((r) => (
          <div key={r} className="rounded-lg border border-[#E9DFD0] bg-white p-4 space-y-2">
            <p className="font-bold text-[#245C45]">{ADMIN_ROLE_BN[r]}</p>
            <ul className="text-xs text-[#777064] space-y-0.5">
              {ROLE_PERMISSIONS[r].map((p) => (
                <li key={p}>• {PERMISSION_BN[p] ?? p}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <AdminActionForm
        action={createStaffAction}
        resetOnSuccess
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-[#245C45]">নতুন স্টাফ যোগ করুন</h2>
        <p className="text-xs text-[#777064]">
          ইমেইলটি আগে থেকে গ্রাহক অ্যাকাউন্টে থাকলে সেই অ্যাকাউন্টকেই স্টাফ করা হবে (পাসওয়ার্ড অপরিবর্তিত থাকবে)।
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <div>
            <Label>পূর্ণ নাম *</Label>
            <Input name="full_name" required />
          </div>
          <div>
            <Label>ইমেইল *</Label>
            <Input name="email" type="email" required className="font-en" />
          </div>
          <div>
            <Label>মোবাইল *</Label>
            <Input name="phone" required placeholder="01XXXXXXXXX" className="font-en" />
          </div>
          <div>
            <Label>প্রাথমিক পাসওয়ার্ড *</Label>
            <Input
              name="password"
              type="password"
              minLength={10}
              required
              autoComplete="new-password"
            />
          </div>
          <div>
            <Label>ভূমিকা *</Label>
            <select
              name="role"
              defaultValue="ORDER_MANAGER"
              className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
            >
              {ADMIN_ROLES.map((r) => (
                <option key={r} value={r}>
                  {ADMIN_ROLE_BN[r]}
                </option>
              ))}
            </select>
          </div>
        </div>
        <Button type="submit" size="sm">
          স্টাফ যোগ করুন
        </Button>
      </AdminActionForm>

      <section className="rounded-lg border border-[#E9DFD0] bg-white divide-y divide-[#E9DFD0]">
        {staff.map(({ admin, profile }) => (
          <div
            key={admin.id}
            className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
          >
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold">{profile.full_name}</span>
                <Badge variant="default">{ADMIN_ROLE_BN[admin.role]}</Badge>
                {!admin.is_active && <Badge variant="danger">বন্ধ</Badge>}
                {admin.user_id === me.profile.id && <Badge variant="accent">আপনি</Badge>}
              </div>
              <p className="text-xs font-en text-[#777064]">
                {profile.email} • {profile.phone}
              </p>
              <p className="text-[11px] text-[#777064]">
                শেষ লগইন:{" "}
                {admin.last_login_at ? formatDateBn(admin.last_login_at) : "এখনও লগইন করেননি"}
              </p>
            </div>
            {admin.user_id !== me.profile.id && (
              <StaffRowControls
                adminId={admin.id}
                role={admin.role}
                isActive={admin.is_active}
              />
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
