import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  deleteCategoryAction,
  toggleCategoryAction,
  upsertCategoryAction,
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
import { toBengaliDigits } from "@/lib/utils";

export default async function AdminCategoriesPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string }>;
}) {
  const perm = await checkAdminPagePermission("catalog:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const sp = await searchParams;
  const categories = (await Repository.getCategories(true));
  const products = (await Repository.queryProducts({
    includeInactive: true,
    pageSize: 1000,
  })).items;
  const editing = sp.edit ? categories.find((c) => c.id === sp.edit) : undefined;
  const countFor = (id: string) =>
    products.filter((p) => p.category_id === id).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-[#29251F]">ক্যাটাগরি ব্যবস্থাপনা</h1>
        <p className="text-sm text-[#777064]">
          শীতকালীন পিঠা, ঐতিহ্যবাহী পিঠা, কেক ও উৎসব প্যাকেজের ক্যাটাগরি তৈরি, সম্পাদনা ও মুছে ফেলা
        </p>
      </div>

      <AdminActionForm
        key={editing?.id ?? "new"}
        action={upsertCategoryAction}
        resetOnSuccess={!editing}
        successHref={editing ? "/admin/categories" : undefined}
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-[#245C45]">
            {editing ? `সম্পাদনা: ${editing.name_bn}` : "নতুন ক্যাটাগরি যোগ করুন"}
          </h2>
          {editing && (
            <Link
              href="/admin/categories"
              className="text-xs font-bold text-[#B65F3D] hover:underline"
            >
              বাতিল করে নতুন যোগ করুন
            </Link>
          )}
        </div>
        {editing && <input type="hidden" name="id" value={editing.id} />}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>বাংলা নাম *</Label>
            <Input
              name="name_bn"
              required
              defaultValue={editing?.name_bn}
              placeholder="যেমন: গায়ে হলুদ ডালা"
            />
          </div>
          <div>
            <Label>ইংরেজি নাম *</Label>
            <Input
              name="name_en"
              required
              defaultValue={editing?.name_en}
              placeholder="Wedding Platter"
            />
          </div>
          <div>
            <Label>Slug (ঐচ্ছিক)</Label>
            <Input
              name="slug"
              defaultValue={editing?.slug}
              placeholder="wedding-platter"
            />
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>ক্যাটাগরির ছবি</Label>
            <ImageUrlField
              name="image_url"
              defaultValue={editing?.image_url ?? "/images/products/puli-pitha.jpg"}
            />
          </div>
          <div className="space-y-4">
            <div>
              <Label>বিবরণ</Label>
              <Textarea
                name="description_bn"
                defaultValue={editing?.description_bn}
                className="min-h-[72px]"
                placeholder="ক্যাটাগরির সংক্ষিপ্ত বিবরণ..."
              />
            </div>
            <div>
              <Label>অবস্থা</Label>
              <select
                name="is_active"
                defaultValue={editing && !editing.is_active ? "false" : "true"}
                className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
              >
                <option value="true">সক্রিয় (স্টোরে দেখাবে)</option>
                <option value="false">নিষ্ক্রিয় (লুকানো)</option>
              </select>
            </div>
          </div>
        </div>
        <Button type="submit" size="sm">
          {editing ? "পরিবর্তন সংরক্ষণ করুন" : "ক্যাটাগরি যোগ করুন"}
        </Button>
      </AdminActionForm>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {categories.map((cat) => {
          const count = countFor(cat.id);
          return (
            <div
              key={cat.id}
              className={`rounded-lg border bg-white p-4 flex gap-4 ${
                editing?.id === cat.id
                  ? "border-[#245C45] ring-1 ring-[#245C45]"
                  : "border-[#E9DFD0]"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={cat.image_url}
                alt=""
                className="h-20 w-20 rounded-md object-cover shrink-0 bg-[#F5ECDC]"
              />
              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-bold text-[#29251F]">{cat.name_bn}</h3>
                  <Badge variant={cat.is_active ? "success" : "muted"}>
                    {cat.is_active ? "সক্রিয়" : "নিষ্ক্রিয়"}
                  </Badge>
                  <Badge variant="outline">{toBengaliDigits(count)}টি পণ্য</Badge>
                </div>
                <p className="text-xs font-en text-[#777064]">/{cat.slug}</p>
                {cat.description_bn && (
                  <p className="text-xs text-[#777064] line-clamp-2">
                    {cat.description_bn}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link href={`/admin/categories?edit=${cat.id}`}>
                    <Button size="sm" variant="outline">
                      সম্পাদনা
                    </Button>
                  </Link>
                  <AdminActionButton
                    action={toggleCategoryAction.bind(null, cat.id, !cat.is_active)}
                    label={cat.is_active ? "নিষ্ক্রিয় করুন" : "সক্রিয় করুন"}
                  />
                  <AdminActionButton
                    action={deleteCategoryAction.bind(null, cat.id)}
                    label="মুছুন"
                    variant="destructive"
                    confirmText={`"${cat.name_bn}" ক্যাটাগরিটি স্থায়ীভাবে মুছে ফেলবেন?`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
