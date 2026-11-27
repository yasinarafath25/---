import Link from "next/link";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import {
  deleteBannerAction,
  deleteContactMessageAction,
  deleteReviewAction,
  upsertBannerAction,
} from "@/actions/admin-actions";
import {
  ResolveMessageButton,
  ReviewModerationButtons,
} from "@/components/admin/content-moderation-buttons";
import {
  AdminActionButton,
  AdminActionForm,
  ImageUrlField,
} from "@/components/admin/admin-ui";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import { formatDateBn, toBengaliDigits } from "@/lib/utils";

const PLACEMENT_BN = {
  HERO: "হোমপেজ হিরো",
  PROMO: "প্রমো ব্যানার",
  GALLERY: "গ্যালারি কার্ড",
} as const;

export default async function AdminContentPage({
  searchParams,
}: {
  searchParams: Promise<{ edit?: string; tab?: string }>;
}) {
  const perm = await checkAdminPagePermission("content:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const sp = await searchParams;
  const tab = sp.tab ?? "banners";
  const banners = (await Repository.getBanners(undefined, true));
  const reviews = (await Repository.getAllReviewsAdmin());
  const messages = (await Repository.getContactMessages());
  const subscribers = (await Repository.getNewsletterSubscribers());
  const productNames = new Map(
    (await Repository.queryProducts({ includeInactive: true, pageSize: 1000 })).items.map(
      (p) => [p.id, p.name_bn]
    )
  );
  const editing = sp.edit ? banners.find((b) => b.id === sp.edit) : undefined;
  const pendingReviews = reviews.filter((r) => !r.is_approved).length;
  const openMessages = messages.filter((m) => !m.is_resolved).length;

  const tabs = [
    { key: "banners", label: `ব্যানার (${toBengaliDigits(banners.length)})` },
    {
      key: "reviews",
      label: `রিভিউ (${toBengaliDigits(reviews.length)})`,
      alert: pendingReviews,
    },
    {
      key: "inbox",
      label: `ইনবক্স (${toBengaliDigits(messages.length)})`,
      alert: openMessages,
    },
    {
      key: "newsletter",
      label: `নিউজলেটার (${toBengaliDigits(subscribers.length)})`,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#29251F]">
          কন্টেন্ট, ব্যানার, রিভিউ ও যোগাযোগ ইনবক্স
        </h1>
        <p className="text-sm text-[#777064]">
          হোমপেজ ব্যানার, যাচাইকৃত রিভিউ অনুমোদন, গ্রাহকদের বার্তা ও নিউজলেটার গ্রাহক পরিচালনা করুন
        </p>
      </div>

      <div className="flex flex-wrap gap-2 border-b border-[#E9DFD0] pb-3">
        {tabs.map((t) => (
          <Link
            key={t.key}
            href={`/admin/content?tab=${t.key}`}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-sm font-bold border ${
              tab === t.key
                ? "bg-[#245C45] text-white border-[#245C45]"
                : "bg-white text-[#29251F] border-[#E9DFD0] hover:border-[#245C45]"
            }`}
          >
            {t.label}
            {t.alert ? (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#B65F3D] text-white text-[10px] inline-flex items-center justify-center">
                {toBengaliDigits(t.alert)}
              </span>
            ) : null}
          </Link>
        ))}
      </div>

      {tab === "banners" && (
        <div className="space-y-6">
          <AdminActionForm
            key={editing?.id ?? "new"}
            action={upsertBannerAction}
            resetOnSuccess={!editing}
            successHref={editing ? "/admin/content?tab=banners" : undefined}
            className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
          >
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold text-[#245C45]">
                {editing ? `ব্যানার সম্পাদনা: ${editing.title_bn}` : "নতুন ব্যানার যোগ করুন"}
              </h2>
              {editing && (
                <Link
                  href="/admin/content?tab=banners"
                  className="text-xs font-bold text-[#B65F3D] hover:underline"
                >
                  বাতিল করুন
                </Link>
              )}
            </div>
            {editing && <input type="hidden" name="id" value={editing.id} />}
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
              <div>
                <Label>প্লেসমেন্ট</Label>
                <select
                  name="placement"
                  defaultValue={editing?.placement ?? "HERO"}
                  className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
                >
                  <option value="HERO">হোমপেজ হিরো ব্যানার</option>
                  <option value="PROMO">প্রমো ব্যানার</option>
                  <option value="GALLERY">গ্যালারি কার্ড</option>
                </select>
              </div>
              <div>
                <Label>উপরের ছোট ট্যাগ</Label>
                <Input name="eyebrow_bn" defaultValue={editing?.eyebrow_bn} />
              </div>
              <div className="sm:col-span-2">
                <Label>প্রধান শিরোনাম *</Label>
                <Input name="title_bn" defaultValue={editing?.title_bn} required />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div>
                  <Label>সাবটাইটেল</Label>
                  <Input name="subtitle_bn" defaultValue={editing?.subtitle_bn} />
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <Label>বাটনের লেখা</Label>
                    <Input
                      name="cta_label_bn"
                      defaultValue={editing?.cta_label_bn ?? "পিঠা অর্ডার করুন"}
                    />
                  </div>
                  <div>
                    <Label>বাটনের লিংক</Label>
                    <Input
                      name="cta_href"
                      defaultValue={editing?.cta_href ?? "/shop"}
                      className="font-en"
                    />
                  </div>
                  <div>
                    <Label>ক্রম</Label>
                    <Input
                      name="sort_order"
                      type="number"
                      min={1}
                      defaultValue={editing?.sort_order ?? banners.length + 1}
                    />
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold">
                  <input
                    type="checkbox"
                    name="is_active"
                    defaultChecked={editing ? editing.is_active : true}
                  />
                  ব্যানার সক্রিয়
                </label>
              </div>
              <div>
                <Label>ব্যানার ছবি</Label>
                <ImageUrlField
                  name="image_url"
                  defaultValue={editing?.image_url ?? "/images/hero-bengali-kitchen.jpg"}
                />
              </div>
            </div>
            <Button type="submit" size="sm">
              {editing ? "পরিবর্তন সংরক্ষণ করুন" : "ব্যানার যোগ করুন"}
            </Button>
          </AdminActionForm>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {banners.map((b) => (
              <div
                key={b.id}
                className={`rounded-lg border bg-white overflow-hidden ${
                  editing?.id === b.id
                    ? "border-[#245C45] ring-1 ring-[#245C45]"
                    : "border-[#E9DFD0]"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.image_url}
                  alt=""
                  className="h-32 w-full object-cover bg-[#1D4B38]"
                />
                <div className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline">{PLACEMENT_BN[b.placement]}</Badge>
                    <Badge variant={b.is_active ? "success" : "muted"}>
                      {b.is_active ? "সক্রিয়" : "বন্ধ"}
                    </Badge>
                    <span className="text-[11px] text-[#777064]">
                      ক্রম: {toBengaliDigits(b.sort_order)}
                    </span>
                  </div>
                  <h3 className="font-bold text-[#29251F]">{b.title_bn}</h3>
                  {b.subtitle_bn && (
                    <p className="text-xs text-[#777064] line-clamp-2">
                      {b.subtitle_bn}
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2 pt-1">
                    <Link href={`/admin/content?tab=banners&edit=${b.id}`}>
                      <Button size="sm" variant="outline">
                        সম্পাদনা
                      </Button>
                    </Link>
                    <AdminActionButton
                      action={deleteBannerAction.bind(null, b.id)}
                      label="মুছুন"
                      variant="destructive"
                      confirmText={`"${b.title_bn}" ব্যানারটি মুছে ফেলবেন?`}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "reviews" && (
        <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#29251F]">
            গ্রাহক রিভিউ মডারেশন
            {pendingReviews > 0 &&
              ` • ${toBengaliDigits(pendingReviews)}টি অপেক্ষমাণ`}
          </h2>
          {reviews.length === 0 ? (
            <p className="text-sm text-[#777064]">
              এখনও কোনো গ্রাহক রিভিউ জমা পড়েনি।
            </p>
          ) : (
            <div className="space-y-3">
              {reviews.map((r) => (
                <div
                  key={r.id}
                  className="rounded-md border border-[#E9DFD0] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm">{r.reviewer_name}</span>
                      <Badge variant={r.is_approved ? "success" : "warning"}>
                        {r.is_approved ? "প্রকাশিত" : "অপেক্ষমাণ"}
                      </Badge>
                      <span className="text-xs font-bold text-[#B5822A]">
                        {"★".repeat(r.rating)}
                        {"☆".repeat(Math.max(0, 5 - r.rating))}
                      </span>
                    </div>
                    <p className="text-xs text-[#777064]">
                      পণ্য: {productNames.get(r.product_id) ?? "মুছে ফেলা পণ্য"} •{" "}
                      {formatDateBn(r.created_at)}
                    </p>
                    <p className="text-sm text-[#29251F]">{r.comment}</p>
                  </div>
                  <div className="flex flex-wrap items-start gap-2">
                    <ReviewModerationButtons
                      reviewId={r.id}
                      isApproved={r.is_approved}
                    />
                    <AdminActionButton
                      action={deleteReviewAction.bind(null, r.id)}
                      label="মুছুন"
                      variant="ghost"
                      className="text-[#A63228]"
                      confirmText="এই রিভিউটি স্থায়ীভাবে মুছে ফেলবেন?"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "inbox" && (
        <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <h2 className="text-lg font-bold text-[#29251F]">
            যোগাযোগ ফর্ম ইনবক্স
            {openMessages > 0 && ` • ${toBengaliDigits(openMessages)}টি নতুন`}
          </h2>
          {messages.length === 0 ? (
            <p className="text-sm text-[#777064]">কোনো বার্তা নেই।</p>
          ) : (
            <div className="space-y-3">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`rounded-md border p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4 ${
                    m.is_resolved ? "border-[#E9DFD0]" : "border-[#EDD097] bg-[#FDF3E1]/40"
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold">{m.subject}</span>
                      <Badge variant={m.is_resolved ? "success" : "warning"}>
                        {m.is_resolved ? "সমাধানকৃত" : "নতুন"}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#777064]">
                      প্রেরক: {m.name} •{" "}
                      <a href={`tel:${m.phone}`} className="underline font-en">
                        {m.phone}
                      </a>
                      {m.email && (
                        <>
                          {" • "}
                          <a href={`mailto:${m.email}`} className="underline font-en">
                            {m.email}
                          </a>
                        </>
                      )}{" "}
                      • {formatDateBn(m.created_at)}
                    </p>
                    <p className="text-sm text-[#29251F] whitespace-pre-line">
                      {m.message}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2 shrink-0">
                    {!m.is_resolved && <ResolveMessageButton messageId={m.id} />}
                    <AdminActionButton
                      action={deleteContactMessageAction.bind(null, m.id)}
                      label="মুছুন"
                      variant="ghost"
                      className="text-[#A63228]"
                      confirmText="এই বার্তাটি মুছে ফেলবেন?"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {tab === "newsletter" && (
        <section className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-bold text-[#29251F]">
              নিউজলেটার গ্রাহক তালিকা
            </h2>
            {subscribers.length > 0 && (
              <a href="/api/admin/export?type=newsletter">
                <Button size="sm" variant="outline">
                  CSV ডাউনলোড
                </Button>
              </a>
            )}
          </div>
          {subscribers.length === 0 ? (
            <p className="text-sm text-[#777064]">এখনও কেউ সাবস্ক্রাইব করেননি।</p>
          ) : (
            <ul className="divide-y divide-[#E9DFD0] text-sm">
              {subscribers.map((s) => (
                <li key={s.email} className="py-2.5 flex justify-between gap-3">
                  <span className="font-en">{s.email}</span>
                  <span className="text-xs text-[#777064]">
                    {formatDateBn(s.created_at)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  );
}
