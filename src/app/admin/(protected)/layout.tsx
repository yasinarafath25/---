import Link from "next/link";
import { ExternalLink, LogOut } from "lucide-react";
import { requireAdminSession } from "@/lib/auth/session";
import { roleHasPermission } from "@/lib/services/ecommerce-engine";
import { logoutAction } from "@/actions/storefront-actions";
import { Badge } from "@/components/ui/badge";
import { BrandEmblem } from "@/components/brand/bengali-motifs";
import { AdminNavLinks, type AdminNavItem } from "@/components/admin/admin-ui";
import { Repository } from "@/lib/repositories/store";
import { ADMIN_ROLE_BN } from "@/lib/labels";
import { DEMO_BLOCK_MESSAGE, isDemoEmail } from "@/lib/demo";

const ADMIN_NAV: Array<{ href: string; label: string; icon: AdminNavItem["icon"]; perm: string | null }> = [
  { href: "/admin", label: "ওভারভিউ", icon: "LayoutDashboard", perm: null },
  { href: "/admin/orders", label: "অর্ডার ব্যবস্থাপনা", icon: "ClipboardList", perm: "orders:write" },
  { href: "/admin/products", label: "পণ্য ও স্টক", icon: "ShoppingBag", perm: "catalog:write" },
  { href: "/admin/categories", label: "ক্যাটাগরি", icon: "FolderTree", perm: "catalog:write" },
  { href: "/admin/collections", label: "মৌসুমী আয়োজন", icon: "Calendar", perm: "content:write" },
  { href: "/admin/customers", label: "গ্রাহক তালিকা", icon: "Users", perm: "orders:write" },
  { href: "/admin/promotions", label: "কুপন ও প্রমোশন", icon: "TicketPercent", perm: "catalog:write" },
  { href: "/admin/delivery", label: "ডেলিভারি জোন", icon: "Truck", perm: "catalog:write" },
  { href: "/admin/content", label: "ব্যানার, রিভিউ ও ইনবক্স", icon: "FileText", perm: "content:write" },
  { href: "/admin/staff", label: "স্টাফ ও ভূমিকা", icon: "ShieldCheck", perm: "admin:manage_roles" },
  { href: "/admin/settings", label: "সেটিংস ও অডিট লগ", icon: "Settings", perm: "settings:write" },
];

export default async function AdminProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const admin = await requireAdminSession();
  const newOrders = (await Repository.getOrderStatusCounts()).NEW;
  const openMessages = (await Repository.getContactMessages()).filter(
    (m) => !m.is_resolved
  ).length;
  const pendingReviews = (await Repository.getAllReviewsAdmin()).filter(
    (r) => !r.is_approved
  ).length;
  const visibleNav = ADMIN_NAV.filter(
    (item) => !item.perm || roleHasPermission(admin.adminRole, item.perm)
  ).map(({ href, label, icon }) => ({
    href,
    label,
    icon,
    badge:
      href === "/admin/orders"
        ? newOrders
        : href === "/admin/content"
          ? openMessages + pendingReviews
          : 0,
  }));

  return (
    <div className="min-h-screen bg-[#FFF8ED] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="no-print lg:w-68 shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto bg-[#1D4B38] text-[#FFF8ED] p-5 flex flex-col justify-between">
        <div className="space-y-6">
          <div className="pb-4 border-b border-white/15 space-y-2.5">
            <div className="flex items-center gap-2.5">
              <BrandEmblem variant="cream" className="h-9 w-9 shrink-0" />
              <div className="min-w-0">
                <span className="text-base font-bold text-white block leading-snug">
                  ঘরোয়া পিঠাঘর
                </span>
                <span className="text-[11px] text-[#D6A64F] font-semibold block leading-snug">
                  কিচেন ও ই-কমার্স অ্যাডমিন
                </span>
              </div>
            </div>
            <div>
              <Badge
                variant="accent"
                className="bg-[#D6A64F] text-[#29251F] text-[10px]"
              >
                {ADMIN_ROLE_BN[admin.adminRole]}
              </Badge>
            </div>
          </div>

          {/* Mobile Collapsible Admin Menu */}
          <details className="lg:hidden">
            <summary className="cursor-pointer rounded-md bg-white/10 px-3.5 py-2.5 text-sm font-bold text-[#FFF8ED] flex items-center justify-between list-none">
              <span>অ্যাডমিন নেভিগেশন মেনু</span>
              <span className="text-xs text-[#D6A64F]">খুলুন / বন্ধ</span>
            </summary>
            <nav className="mt-2 grid grid-cols-2 gap-1.5">
              <AdminNavLinks items={visibleNav} compact />
            </nav>
          </details>

          {/* Desktop Persistent Admin Sidebar Nav */}
          <nav className="hidden lg:grid lg:grid-cols-1 gap-1">
            <AdminNavLinks items={visibleNav} />
          </nav>
        </div>

        <div className="pt-5 mt-6 border-t border-white/15 space-y-2 text-xs">
          <p className="text-[#E9DFD0]/80 truncate">
            লগইনকৃত: <strong>{admin.profile.full_name}</strong>
          </p>
          <div className="flex items-center gap-2">
            <Link
              href="/"
              className="flex-1 inline-flex items-center justify-center gap-1.5 h-9 rounded-lg bg-white/10 hover:bg-white/20 text-white font-semibold"
            >
              <ExternalLink className="h-3.5 w-3.5" /> স্টোরফ্রন্ট
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="h-9 px-3 rounded-lg bg-[#A63228] text-white font-semibold inline-flex items-center gap-1"
              >
                <LogOut className="h-3.5 w-3.5" /> প্রস্থান
              </button>
            </form>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-7 lg:p-9 overflow-x-auto">
        {isDemoEmail(admin.profile.email) && (
          <div
            role="status"
            className="no-print mb-5 rounded-lg border border-[#D6A64F] bg-[#FFF3D6] px-4 py-3 text-sm text-[#5A4313]"
          >
            <strong className="text-[#8A5A12]">ডেমো মোড</strong> — {DEMO_BLOCK_MESSAGE.replace("ডেমো মোড: ", "")}
            {" "}বোতাম চাপলে "পরিবর্তন সংরক্ষণ হবে না" বার্তা দেখাবে।
          </div>
        )}
        {children}
      </main>
    </div>
  );
}
