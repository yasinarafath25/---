import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  deleteCollectionAction,
  toggleSeasonalCollectionAction,
  upsertSeasonalCollectionAction,
} from "@/actions/admin-actions";
import {
  AdminActionButton,
  AdminActionForm,
  ImageUrlField,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import { formatDateBn, toBengaliDigits } from "@/lib/utils";

export default async function AdminCollectionsPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const perm = await checkAdminPagePermission("content:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const sp = await searchParams;
  const collections = (await Repository.getSeasonalCollections(true));
  const products = (await Repository.queryProducts({
    includeInactive: true,
    pageSize: 1000,
  })).items;
  const editing = sp.edit
    ? collections.find((c) => c.id === sp.edit)
    : undefined;
  const productCounts = new Map(
    await Promise.all(
      collections.map(
        async (c) => [c.id, (await Repository.getCollectionProductIds(c.id)).length] as const
      )
    )
  );
  const selectedIds = new Set(
    editing ? (await Repository.getCollectionProductIds(editing.id)) : []
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#29251F]">
          মৌসুমী ক্যাম্পেইন ও উৎসব কালেকশন
        </h1>
        <p className="text-sm text-[#777064]">
          শীতকালীন পিঠা উৎসব, নবান্ন, পহেলা বৈশাখ ও ঈদের কালেকশন সময়সূচিসহ নিয়ন্ত্রণ করুন
        </p>
      </div>

      <AdminActionForm
        key={editing?.id ?? "new"}
        action={upsertSeasonalCollectionAction}
        resetOnSuccess={!editing}
        successHref={editing ? "/admin/collections" : undefined}
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#245C45]">
            {editing
              ? `সম্পাদনা: ${editing.title_bn}`
              : "নতুন মৌসুমী ক্যাম্পেইন তৈরি করুন"}
          </h2>
          {editing && (
            <Link
              href="/admin/collections"
              className="text-xs font-bold text-[#B65F3D] hover:underline"
            >
              বাতিল করুন
            </Link>
          )}
        </div>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>বাংলা শিরোনাম *</Label>
            <Input
              name="title_bn"
              required
              defaultValue={editing?.title_bn}
              placeholder="যেমন: পৌষ সংক্রান্তি পিঠা মেলা"
            />
          </div>
          <div>
            <Label>ইংরেজি শিরোনাম *</Label>
            <Input
              name="title_en"
              required
              defaultValue={editing?.title_en}
              placeholder="Poush Sankranti Festival"
            />
          </div>
          <div>
            <Label>ব্যাজ টেক্সট</Label>
            <Input
              name="badge_text"
              defaultValue={editing?.badge_text ?? "মৌসুমী আয়োজন"}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>Slug (ঐচ্ছিক)</Label>
            <Input name="slug" defaultValue={editing?.slug} />
          </div>
          <div>
            <Label>শুরুর তারিখ (ঐচ্ছিক)</Label>
            <Input
              type="date"
              name="starts_at"
              defaultValue={editing?.starts_at?.slice(0, 10)}
            />
          </div>
          <div>
            <Label>শেষের তারিখ (ঐচ্ছিক)</Label>
            <Input
              type="date"
              name="ends_at"
              defaultValue={editing?.ends_at?.slice(0, 10)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-4">
            <div>
              <Label>সাবটাইটেল</Label>
              <Input name="subtitle_bn" defaultValue={editing?.subtitle_bn} />
            </div>
            <div>
              <Label>কালেকশনের বিবরণ</Label>
              <Textarea
                name="description_bn"
                defaultValue={editing?.description_bn}
              />
            </div>
          </div>
          <div>
            <Label>ব্যানার ছবি</Label>
            <ImageUrlField
              name="banner_url"
              defaultValue={editing?.banner_url ?? ""}
            />
          </div>
        </div>

        <div>
          <Label>
            এই ক্যাম্পেইনের অন্তর্ভুক্ত পণ্য নির্বাচন করুন
            {editing ? ` (${toBengaliDigits(selectedIds.size)}টি নির্বাচিত)` : ""}
          </Label>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2 mt-1.5 max-h-56 overflow-y-auto p-3 rounded-md border border-[#E9DFD0] bg-[#FFF8ED]/50 text-xs">
            {products.map((p) => (
              <label key={p.id} className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  name="product_ids"
                  value={p.id}
                  defaultChecked={selectedIds.has(p.id)}
                />
                <span>{p.name_bn}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs font-bold">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              name="is_active"
              defaultChecked={editing ? editing.is_active : true}
            />
            ক্যাম্পেইন সক্রিয়
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              name="is_featured_home"
              defaultChecked={editing ? editing.is_featured_home : true}
            />
            হোমপেজে প্রদর্শন করুন
          </label>
        </div>

        <Button type="submit" size="sm">
          {editing ? "পরিবর্তন সংরক্ষণ করুন" : "ক্যাম্পেইন সংরক্ষণ করুন"}
        </Button>
      </AdminActionForm>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {collections.map((col) => (
          <div
            key={col.id}
            className={`rounded-lg border bg-white p-5 space-y-3 ${
              editing?.id === col.id
                ? "border-[#245C45] ring-1 ring-[#245C45]"
                : "border-[#E9DFD0]"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <Badge variant="secondary">{col.badge_text}</Badge>
              <div className="flex items-center gap-2">
                {col.is_featured_home && <Badge variant="accent">হোমপেজে</Badge>}
                <Badge variant={col.is_active ? "success" : "muted"}>
                  {col.is_active ? "সক্রিয়" : "বন্ধ"}
                </Badge>
              </div>
            </div>
            <h3 className="text-lg font-bold text-[#29251F]">{col.title_bn}</h3>
            <p className="text-xs font-en text-[#777064]">
              /collections/{col.slug} •{" "}
              {toBengaliDigits(productCounts.get(col.id) ?? 0)}টি পণ্য
            </p>
            {col.description_bn && (
              <p className="text-xs text-[#777064] line-clamp-2">
                {col.description_bn}
              </p>
            )}
            {(col.starts_at || col.ends_at) && (
              <p className="text-[11px] font-semibold text-[#245C45]">
                সময়কাল: {col.starts_at ? formatDateBn(col.starts_at) : "—"} থেকে{" "}
                {col.ends_at ? formatDateBn(col.ends_at) : "—"}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <Link href={`/admin/collections?edit=${col.id}`}>
                <Button size="sm" variant="outline">
                  সম্পাদনা
                </Button>
              </Link>
              <AdminActionButton
                action={async () => {
                  "use server";
                  await toggleSeasonalCollectionAction(col.id, !col.is_active);
                  return { ok: true };
                }}
                label={col.is_active ? "বন্ধ করুন" : "চালু করুন"}
              />
              <AdminActionButton
                action={deleteCollectionAction.bind(null, col.id)}
                label="মুছুন"
                variant="destructive"
                confirmText={`"${col.title_bn}" কালেকশনটি মুছে ফেলবেন? পণ্যগুলো মুছবে না।`}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
