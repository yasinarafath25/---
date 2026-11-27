import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  deleteCouponAction,
  toggleCouponAction,
  upsertCouponAction,
} from "@/actions/admin-actions";
import {
  AdminActionButton,
  AdminActionForm,
} from "@/components/admin/admin-ui";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";

export default async function AdminPromotionsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const perm = await checkAdminPagePermission("catalog:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const sp = await searchParams;
  const coupons = (await Repository.getCoupons(true));
  const editing = sp.edit ? coupons.find((c) => c.id === sp.edit) : undefined;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#29251F]">কুপন ও প্রমোশন</h1>
        <p className="text-sm text-[#777064]">
          শতাংশ (%) অথবা নির্দিষ্ট টাকার ছাড়ের কুপন কোড তৈরি, সম্পাদনা ও নিয়ন্ত্রণ করুন
        </p>
      </div>

      <AdminActionForm
        key={editing?.id ?? "new"}
        action={upsertCouponAction}
        resetOnSuccess={!editing}
        successHref={editing ? "/admin/promotions" : undefined}
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#245C45]">
            {editing ? `সম্পাদনা: ${editing.code}` : "নতুন কুপন তৈরি করুন"}
          </h2>
          {editing && (
            <Link
              href="/admin/promotions"
              className="text-xs font-bold text-[#B65F3D] hover:underline"
            >
              বাতিল করুন
            </Link>
          )}
        </div>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>কুপন কোড (ইংরেজি বড় হাতের) *</Label>
            <Input
              name="code"
              required
              defaultValue={editing?.code}
              placeholder="WINTER15"
              className="font-en uppercase"
            />
          </div>
          <div>
            <Label>বিবরণ *</Label>
            <Input
              name="title_bn"
              required
              defaultValue={editing?.title_bn}
              placeholder="শীতকালীন ১৫% ছাড়"
            />
          </div>
          <div>
            <Label>ছাড়ের ধরন *</Label>
            <select
              name="discount_type"
              defaultValue={editing?.discount_type ?? "PERCENTAGE"}
              className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
            >
              <option value="PERCENTAGE">শতাংশ (%)</option>
              <option value="FIXED">নির্দিষ্ট টাকা (৳)</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <Label>ছাড়ের পরিমাণ *</Label>
            <Input
              name="discount_value"
              type="number"
              min={1}
              required
              defaultValue={editing?.discount_value}
            />
          </div>
          <div>
            <Label>ন্যূনতম অর্ডার মূল্য (৳)</Label>
            <Input
              name="min_order_amount"
              type="number"
              min={0}
              defaultValue={editing?.min_order_amount ?? 500}
            />
          </div>
          <div>
            <Label>সর্বোচ্চ ছাড় সীমা (৳, ঐচ্ছিক)</Label>
            <Input
              name="max_discount_amount"
              type="number"
              min={0}
              defaultValue={editing?.max_discount_amount ?? ""}
            />
          </div>
          <div>
            <Label>সর্বোচ্চ ব্যবহার সংখ্যা</Label>
            <Input
              name="usage_limit"
              type="number"
              min={0}
              defaultValue={editing ? (editing.usage_limit ?? "") : 100}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <Label>মেয়াদ শেষের তারিখ</Label>
            <Input
              type="date"
              name="expires_at"
              defaultValue={editing?.expires_at?.slice(0, 10)}
            />
          </div>
          <label className="inline-flex items-center gap-2 text-xs font-bold pb-3">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={editing ? editing.is_active : true}
            />
            কুপনটি সক্রিয় রাখুন
          </label>
        </div>

        <Button type="submit" size="sm">
          {editing ? "পরিবর্তন সংরক্ষণ করুন" : "কুপন সংরক্ষণ করুন"}
        </Button>
      </AdminActionForm>

      {coupons.length === 0 ? (
        <div className="rounded-lg border border-dashed border-[#D9CCB8] bg-white p-10 text-center text-sm text-[#777064]">
          এখনও কোনো কুপন তৈরি হয়নি।
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {coupons.map((c) => {
            const expired = Boolean(c.expires_at && c.expires_at.slice(0, 10) < today);
            const exhausted = c.usage_limit !== null && c.used_count >= c.usage_limit;
            return (
              <div
                key={c.id}
                className={`rounded-lg border bg-white p-5 space-y-2 ${
                  editing?.id === c.id
                    ? "border-[#245C45] ring-1 ring-[#245C45]"
                    : "border-[#E9DFD0]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-en font-bold text-lg text-[#245C45]">
                    {c.code}
                  </span>
                  <div className="flex gap-1.5">
                    {expired && <Badge variant="danger">মেয়াদোত্তীর্ণ</Badge>}
                    {exhausted && <Badge variant="warning">সীমা শেষ</Badge>}
                    <Badge variant={c.is_active ? "success" : "muted"}>
                      {c.is_active ? "সক্রিয়" : "নিষ্ক্রিয়"}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm font-semibold">{c.title_bn}</p>
                <p className="text-xs text-[#777064]">
                  ছাড়:{" "}
                  {c.discount_type === "PERCENTAGE"
                    ? `${toBengaliDigits(c.discount_value)}%`
                    : formatBDT(c.discount_value)}
                  {c.max_discount_amount
                    ? ` (সর্বোচ্চ ${formatBDT(c.max_discount_amount)})`
                    : ""}{" "}
                  • ন্যূনতম অর্ডার: {formatBDT(c.min_order_amount)}
                </p>
                <p className="text-xs text-[#777064]">
                  ব্যবহৃত: {toBengaliDigits(c.used_count)}
                  {c.usage_limit !== null
                    ? ` / ${toBengaliDigits(c.usage_limit)}`
                    : ""}{" "}
                  বার
                  {c.expires_at ? ` • মেয়াদ: ${formatDateBn(c.expires_at)}` : ""}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link href={`/admin/promotions?edit=${c.id}`}>
                    <Button size="sm" variant="outline">
                      সম্পাদনা
                    </Button>
                  </Link>
                  <AdminActionButton
                    action={toggleCouponAction.bind(null, c.id, !c.is_active)}
                    label={c.is_active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}
                  />
                  <AdminActionButton
                    action={deleteCouponAction.bind(null, c.id)}
                    label="মুছুন"
                    variant="destructive"
                    confirmText={`"${c.code}" কুপনটি স্থায়ীভাবে মুছে ফেলবেন?`}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
