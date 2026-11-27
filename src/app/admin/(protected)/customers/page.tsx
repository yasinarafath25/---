import Link from "next/link";
import { Download } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default async function AdminCustomersPage({
  searchParams,
}: {
  searchParams: Promise<{ phone?: string; sort?: string }>;
}) {
  const perm = await checkAdminPagePermission("orders:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const sp = await searchParams;
  const customers = (await Repository.getCustomersAdmin(sp.phone));
  const sort = sp.sort ?? "newest";
  customers.sort((a, b) =>
    sort === "spent"
      ? b.total_spent - a.total_spent
      : sort === "orders"
        ? b.orders_count - a.orders_count
        : b.profile.created_at.localeCompare(a.profile.created_at)
  );
  const totalSpent = customers.reduce((s, c) => s + c.total_spent, 0);
  const repeat = customers.filter((c) => c.orders_count > 1).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#29251F]">গ্রাহক ব্যবস্থাপনা</h1>
          <p className="text-sm text-[#777064]">
            নিবন্ধিত গ্রাহক অনুসন্ধান, অর্ডার ইতিহাস ও সংরক্ষিত ঠিকানা দেখুন
          </p>
        </div>
        <a href="/api/admin/export?type=customers">
          <Button variant="outline" size="sm">
            <Download className="h-3.5 w-3.5" /> CSV এক্সপোর্ট
          </Button>
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-4">
          <p className="text-xs text-[#777064]">মোট গ্রাহক</p>
          <p className="text-2xl font-bold">{toBengaliDigits(customers.length)}</p>
        </div>
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-4">
          <p className="text-xs text-[#777064]">পুনরায় অর্ডারকারী</p>
          <p className="text-2xl font-bold text-[#245C45]">{toBengaliDigits(repeat)}</p>
        </div>
        <div className="rounded-lg border border-[#E9DFD0] bg-white p-4">
          <p className="text-xs text-[#777064]">মোট ক্রয় (নিবন্ধিত)</p>
          <p className="text-2xl font-bold text-[#245C45]">{formatBDT(totalSpent)}</p>
        </div>
      </div>

      <form
        action="/admin/customers"
        method="GET"
        className="rounded-lg border border-[#E9DFD0] bg-white p-4 flex flex-wrap gap-3"
      >
        <Input
          name="phone"
          defaultValue={sp.phone || ""}
          placeholder="মোবাইল নম্বর, নাম বা ইমেইল দিয়ে খুঁজুন..."
          className="max-w-sm"
        />
        <select
          name="sort"
          defaultValue={sort}
          className="h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm font-semibold"
        >
          <option value="newest">নতুন নিবন্ধন আগে</option>
          <option value="spent">সর্বোচ্চ ক্রয় আগে</option>
          <option value="orders">সর্বোচ্চ অর্ডার আগে</option>
        </select>
        <Button type="submit">খুঁজুন</Button>
      </form>

      <div className="rounded-lg border border-[#E9DFD0] bg-white overflow-x-auto">
        <table className="w-full text-left text-xs sm:text-sm">
          <thead>
            <tr className="border-b border-[#E9DFD0] bg-[#FFF8ED] text-[#777064]">
              <th className="p-4">গ্রাহকের নাম</th>
              <th className="p-4">মোবাইল ও ইমেইল</th>
              <th className="p-4">মোট অর্ডার</th>
              <th className="p-4">মোট ক্রয়মূল্য</th>
              <th className="p-4">এলাকা</th>
              <th className="p-4">নিবন্ধন</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E9DFD0]">
            {customers.length === 0 ? (
              <tr>
                <td colSpan={6} className="p-8 text-center text-[#777064]">
                  কোনো নিবন্ধিত গ্রাহক পাওয়া যায়নি।
                </td>
              </tr>
            ) : (
              customers.map(({ profile, orders_count, total_spent, addresses }) => (
                <tr key={profile.id} className="hover:bg-[#FFF8ED]/60">
                  <td className="p-4">
                    <Link
                      href={`/admin/customers/${profile.id}`}
                      className="font-bold text-[#245C45] hover:underline"
                    >
                      {profile.full_name}
                    </Link>
                    {!profile.is_active && (
                      <Badge variant="danger" className="ml-2">
                        স্থগিত
                      </Badge>
                    )}
                  </td>
                  <td className="p-4">
                    <span className="block font-semibold font-en">{profile.phone}</span>
                    <span className="text-xs text-[#777064] font-en">{profile.email}</span>
                  </td>
                  <td className="p-4 font-bold">{toBengaliDigits(orders_count)}টি</td>
                  <td className="p-4 font-bold text-[#245C45]">{formatBDT(total_spent)}</td>
                  <td className="p-4 text-xs text-[#777064]">
                    {addresses.length === 0
                      ? "—"
                      : addresses.map((a) => `${a.area}, ${a.district}`).join(" | ")}
                  </td>
                  <td className="p-4 text-xs text-[#777064]">
                    {formatDateBn(profile.created_at)}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
