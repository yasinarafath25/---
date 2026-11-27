import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, MessageCircle, Phone } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { AdminActionButton } from "@/components/admin/admin-ui";
import { toggleCustomerActiveAction } from "@/actions/admin-actions";
import { formatBDT, formatDateBn, normalizeBDPhone, toBengaliDigits } from "@/lib/utils";
import { ORDER_STATUS_BN, orderStatusBadgeVariant } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";

export default async function AdminCustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const perm = await checkAdminPagePermission("orders:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const { id } = await params;
  const data = (await Repository.getCustomerDetail(id));
  if (!data) notFound();
  const { profile, orders, addresses, reviews, total_spent, is_staff } = data;
  const validOrders = orders.filter((o) => o.order_status !== "CANCELLED");
  const avg = validOrders.length ? total_spent / validOrders.length : 0;

  return (
    <div className="space-y-6 max-w-5xl">
      <Link
        href="/admin/customers"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-[#245C45] hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> গ্রাহক তালিকায় ফিরে যান
      </Link>

      <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#29251F]">{profile.full_name}</h1>
            <Badge variant={profile.is_active ? "success" : "danger"}>
              {profile.is_active ? "সক্রিয়" : "স্থগিত"}
            </Badge>
            {is_staff && <Badge variant="accent">স্টাফ</Badge>}
          </div>
          <p className="text-sm font-en text-[#777064]">
            {profile.phone} • {profile.email}
          </p>
          <p className="text-xs text-[#777064]">
            নিবন্ধন: {formatDateBn(profile.created_at)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href={`tel:${profile.phone}`}
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md border border-[#D9CCB8] text-xs font-bold hover:bg-[#FFF8ED]"
          >
            <Phone className="h-3.5 w-3.5" /> কল
          </a>
          <a
            href={`https://wa.me/88${normalizeBDPhone(profile.phone)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 h-9 px-3 rounded-md bg-[#1F8A4C] text-white text-xs font-bold"
          >
            <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
          </a>
          {!is_staff && (
            <AdminActionButton
              action={toggleCustomerActiveAction.bind(null, profile.id, !profile.is_active)}
              label={profile.is_active ? "অ্যাকাউন্ট স্থগিত করুন" : "অ্যাকাউন্ট চালু করুন"}
              variant={profile.is_active ? "destructive" : "default"}
              confirmText={
                profile.is_active
                  ? "এই গ্রাহক আর লগইন করতে পারবেন না। স্থগিত করবেন?"
                  : undefined
              }
            />
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          ["মোট অর্ডার", toBengaliDigits(orders.length)],
          ["সম্পন্ন অর্ডার", toBengaliDigits(orders.filter((o) => o.order_status === "DELIVERED").length)],
          ["মোট ক্রয়", formatBDT(total_spent)],
          ["গড় অর্ডার মূল্য", formatBDT(avg)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-lg border border-[#E9DFD0] bg-white p-4">
            <p className="text-xs text-[#777064]">{label}</p>
            <p className="text-xl font-bold text-[#245C45]">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-8 rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3">
          <h2 className="font-bold text-[#29251F]">অর্ডার ইতিহাস</h2>
          {orders.length === 0 ? (
            <p className="text-sm text-[#777064]">এখনও কোনো অর্ডার নেই।</p>
          ) : (
            <div className="divide-y divide-[#E9DFD0]">
              {orders.map((o) => (
                <Link
                  key={o.id}
                  href={`/admin/orders/${o.id}`}
                  className="py-3 flex flex-wrap items-center justify-between gap-2 hover:bg-[#FFF8ED]/60 -mx-2 px-2 rounded"
                >
                  <div>
                    <p className="font-bold font-en text-sm">{o.order_number}</p>
                    <p className="text-xs text-[#777064]">
                      {formatDateBn(o.created_at)} •{" "}
                      {toBengaliDigits(o.items.length)}টি পদ
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={orderStatusBadgeVariant(o.order_status)}>
                      {ORDER_STATUS_BN[o.order_status]}
                    </Badge>
                    <span className="font-bold text-sm">{formatBDT(o.total_amount)}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        <div className="lg:col-span-4 space-y-6">
          <section className="rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3">
            <h2 className="font-bold text-[#29251F]">সংরক্ষিত ঠিকানা</h2>
            {addresses.length === 0 ? (
              <p className="text-xs text-[#777064]">কোনো ঠিকানা সংরক্ষিত নেই।</p>
            ) : (
              addresses.map((a) => (
                <div key={a.id} className="rounded-md bg-[#FFF8ED] p-3 text-xs space-y-0.5">
                  <p className="font-bold">
                    {a.label} {a.is_default && <Badge variant="success">ডিফল্ট</Badge>}
                  </p>
                  <p>{a.recipient_name} • {a.phone}</p>
                  <p className="text-[#777064]">
                    {a.street_address}, {a.area}, {a.upazila}, {a.district}
                  </p>
                </div>
              ))
            )}
          </section>

          <section className="rounded-lg border border-[#E9DFD0] bg-white p-5 space-y-3">
            <h2 className="font-bold text-[#29251F]">
              রিভিউ ({toBengaliDigits(reviews.length)})
            </h2>
            {reviews.length === 0 ? (
              <p className="text-xs text-[#777064]">কোনো রিভিউ দেননি।</p>
            ) : (
              reviews.map((r) => (
                <div key={r.id} className="text-xs border-b border-[#E9DFD0] pb-2">
                  <span className="text-[#B5822A] font-bold">
                    {"★".repeat(r.rating)}
                  </span>{" "}
                  {r.comment}
                </div>
              ))
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
