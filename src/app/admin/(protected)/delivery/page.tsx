import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  deleteDeliveryZoneAction,
  toggleDeliveryZoneAction,
  upsertDeliveryZoneAction,
} from "@/actions/admin-actions";
import {
  AdminActionButton,
  AdminActionForm,
} from "@/components/admin/admin-ui";
import { formatBDT } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";

export default async function AdminDeliveryZonesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const perm = await checkAdminPagePermission("catalog:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const sp = await searchParams;
  const zones = (await Repository.getDeliveryZones(true));
  const editing = sp.edit ? zones.find((z) => z.id === sp.edit) : undefined;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#29251F]">
          ডেলিভারি জোন ও চার্জ ব্যবস্থাপনা
        </h1>
        <p className="text-sm text-[#777064]">
          এলাকাভিত্তিক ডেলিভারি চার্জ, ফ্রি ডেলিভারি সীমা এবং পচনশীল খাবার পরিবহন নীতি নির্ধারণ করুন
        </p>
      </div>

      <AdminActionForm
        key={editing?.id ?? "new"}
        action={upsertDeliveryZoneAction}
        resetOnSuccess={!editing}
        successHref={editing ? "/admin/delivery" : undefined}
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#245C45]">
            {editing ? `সম্পাদনা: ${editing.name_bn}` : "নতুন ডেলিভারি জোন যোগ করুন"}
          </h2>
          {editing && (
            <Link
              href="/admin/delivery"
              className="text-xs font-bold text-[#B65F3D] hover:underline"
            >
              বাতিল করুন
            </Link>
          )}
        </div>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div>
            <Label>জোনের বাংলা নাম *</Label>
            <Input
              name="name_bn"
              required
              defaultValue={editing?.name_bn}
              placeholder="ঢাকা দক্ষিণ - ওয়ারী ও পুরান ঢাকা"
            />
          </div>
          <div>
            <Label>ইংরেজি নাম</Label>
            <Input
              name="name_en"
              defaultValue={editing?.name_en}
              placeholder="Dhaka South - Wari"
            />
          </div>
          <div>
            <Label>জেলা *</Label>
            <Input
              name="district"
              defaultValue={editing?.district ?? "ঢাকা"}
              required
            />
          </div>
          <div>
            <Label>উপজেলা / জোন অংশ *</Label>
            <Input
              name="upazila"
              defaultValue={editing?.upazila ?? "ঢাকা দক্ষিণ"}
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
          <div className="sm:col-span-2">
            <Label>আওতাভুক্ত এলাকাসমূহ (কমা দিয়ে)</Label>
            <Input
              name="areas"
              defaultValue={editing?.areas.join(", ")}
              placeholder="ওয়ারী, লালবাগ, চকবাজার, সদরঘাট"
            />
          </div>
          <div>
            <Label>ডেলিভারি চার্জ (৳) *</Label>
            <Input
              name="base_charge"
              type="number"
              min={0}
              defaultValue={editing?.charge.base_charge ?? 80}
              required
            />
          </div>
          <div>
            <Label>ফ্রি ডেলিভারি ন্যূনতম সীমা (৳)</Label>
            <Input
              name="free_delivery_min_order"
              type="number"
              min={0}
              defaultValue={
                editing
                  ? (editing.charge.free_delivery_min_order ?? "")
                  : 1600
              }
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
          <div>
            <Label>আনুমানিক ডেলিভারি সময়</Label>
            <Input
              name="estimated_hours"
              defaultValue={editing?.estimated_hours ?? "৪–৬ ঘণ্টা"}
            />
          </div>
          <div className="flex flex-wrap gap-4 pb-3 text-xs font-bold">
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="is_active"
                defaultChecked={editing ? editing.is_active : true}
              />
              জোন সক্রিয়
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="allow_cod"
                defaultChecked={editing ? editing.allow_cod : true}
              />
              ক্যাশ অন ডেলিভারি অনুমোদিত
            </label>
            <label className="inline-flex items-center gap-1.5">
              <input
                type="checkbox"
                name="allow_perishable"
                defaultChecked={editing ? editing.allow_perishable : true}
              />
              পচনশীল পিঠা/কেক অনুমোদিত
            </label>
          </div>
        </div>

        <Button type="submit" size="sm">
          {editing ? "পরিবর্তন সংরক্ষণ করুন" : "ডেলিভারি জোন সংরক্ষণ করুন"}
        </Button>
      </AdminActionForm>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {zones.map((z) => (
          <div
            key={z.id}
            className={`rounded-lg border bg-white p-5 space-y-2 ${
              editing?.id === z.id
                ? "border-[#245C45] ring-1 ring-[#245C45]"
                : "border-[#E9DFD0]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-bold text-[#29251F]">{z.name_bn}</h3>
              <div className="flex gap-1.5 shrink-0">
                <Badge variant={z.is_active ? "success" : "muted"}>
                  {z.is_active ? "সক্রিয়" : "বন্ধ"}
                </Badge>
                <Badge variant="default">{formatBDT(z.charge.base_charge)}</Badge>
              </div>
            </div>
            <p className="text-xs text-[#777064]">
              {z.district}, {z.upazila} • এলাকা: {z.areas.join(", ") || "—"} •
              সময়: {z.estimated_hours}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              {z.charge.free_delivery_min_order && (
                <Badge variant="success">
                  {formatBDT(z.charge.free_delivery_min_order)}+ ফ্রি ডেলিভারি
                </Badge>
              )}
              <Badge variant={z.allow_cod ? "outline" : "warning"}>
                {z.allow_cod ? "COD চালু" : "COD বন্ধ"}
              </Badge>
              <Badge variant={z.allow_perishable ? "outline" : "warning"}>
                {z.allow_perishable
                  ? "সব পচনশীল ও শুকনো পিঠা"
                  : "শুধু শুকনো পিঠা কুরিয়ার"}
              </Badge>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Link href={`/admin/delivery?edit=${z.id}`}>
                <Button size="sm" variant="outline">
                  সম্পাদনা
                </Button>
              </Link>
              <AdminActionButton
                action={toggleDeliveryZoneAction.bind(null, z.id, !z.is_active)}
                label={z.is_active ? "বন্ধ করুন" : "চালু করুন"}
              />
              <AdminActionButton
                action={deleteDeliveryZoneAction.bind(null, z.id)}
                label="মুছুন"
                variant="destructive"
                confirmText={`"${z.name_bn}" জোনটি মুছে ফেলবেন? পুরনো অর্ডারের তথ্য অপরিবর্তিত থাকবে।`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
