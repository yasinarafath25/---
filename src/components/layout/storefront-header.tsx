"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  Search,
  ShoppingBag,
  User,
  X,
  Plus,
  Minus,
  Trash2,
} from "lucide-react";
import { useCart } from "@/context/cart-context";
import { formatBDT, toBengaliDigits } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { BrandEmblem } from "@/components/brand/bengali-motifs";
import type { SiteSettings } from "@/types/domain";

const NAV_LINKS = [
  { href: "/", label: "হোম" },
  { href: "/shop", label: "সব পিঠা" },
  { href: "/collections/winter-pitha-festival", label: "শীতকালীন কালেকশন" },
  { href: "/category/homemade-cakes", label: "কেক" },
  { href: "/collections/eid-special", label: "ঈদ স্পেশাল" },
  { href: "/category/special-packages", label: "গিফট বক্স" },
  { href: "/about", label: "আমাদের গল্প" },
  { href: "/contact", label: "যোগাযোগ" },
];

export function StorefrontHeader({
  settings,
  isLoggedIn,
  isAdmin,
}: {
  settings: SiteSettings;
  isLoggedIn: boolean;
  isAdmin: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    items,
    totalCount,
    subtotal,
    isDrawerOpen,
    setDrawerOpen,
    updateQuantity,
    removeItem,
  } = useCart();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    setSearchOpen(false);
    setMobileMenuOpen(false);
    router.push(q ? `/shop?q=${encodeURIComponent(q)}` : "/shop");
  };

  return (
    <>
      {/* Announcement Strip — Clean matte editorial typography, zero decorative AI icons */}
      {settings.announcement_active && settings.announcement_bn && (
        <div className="bg-[#245C45] text-[#FFF8ED] border-b border-[#D6A64F]/40 px-4 py-2 text-center text-xs sm:text-sm font-medium tracking-wide">
          <div className="max-w-7xl mx-auto">
            <span>{settings.announcement_bn}</span>
          </div>
        </div>
      )}

      {/* Main Header — Solid Warm Cream matte surface (no glassmorphism) */}
      <header className="sticky top-0 z-40 border-b border-[#E9DFD0] bg-[#FFF8ED]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2 sm:gap-4">
          {/* Mobile Menu Trigger + Handcrafted Brand Mark */}
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="মেনু খুলুন"
              className="xl:hidden inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#D9CCB8] bg-white text-[#29251F] hover:border-[#245C45]"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link href="/" className="flex items-center gap-2.5 group min-w-0">
              <BrandEmblem className="h-9 w-9 sm:h-11 sm:w-11 shrink-0" />
              <div className="leading-tight min-w-0">
                <span className="block text-[15px] sm:text-xl font-bold text-[#245C45] tracking-tight whitespace-nowrap truncate">
                  {settings.logo_text_bn || settings.business_name_bn}
                </span>
                <span className="hidden sm:block text-[11px] text-[#777064] font-medium whitespace-nowrap">
                  ঘরের ভালোবাসায় ঐতিহ্যবাহী বাংলা স্বাদ
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Navigation — Editorial underlined active states */}
          <nav
            aria-label="প্রধান নেভিগেশন"
            className="hidden xl:flex items-center gap-5"
          >
            {NAV_LINKS.map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`py-2 text-sm font-semibold transition-colors border-b-2 ${
                    active
                      ? "border-[#B65F3D] text-[#245C45]"
                      : "border-transparent text-[#29251F] hover:text-[#245C45] hover:border-[#D6A64F]"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>

          {/* Right Functional Actions: Search, Admin (if staff), Account, Cart */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="পণ্য খুঁজুন"
              className="inline-flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-md border border-[#D9CCB8] bg-white text-[#29251F] hover:border-[#245C45]"
            >
              <Search className="h-4.5 w-4.5" />
            </button>

            {isAdmin && (
              <Link
                href="/admin"
                className="hidden sm:inline-flex items-center h-11 px-3.5 rounded-md border border-[#B65F3D] bg-white text-xs font-bold text-[#B65F3D] hover:bg-[#B65F3D] hover:text-white transition-colors"
              >
                অ্যাডমিন
              </Link>
            )}

            <Link
              href={isLoggedIn ? "/account" : "/account/login"}
              aria-label="অ্যাকাউন্ট"
              className="inline-flex h-10 w-10 sm:w-auto sm:h-11 sm:px-3.5 items-center justify-center gap-1.5 rounded-md border border-[#D9CCB8] bg-white text-sm font-semibold text-[#29251F] hover:border-[#245C45]"
            >
              <User className="h-4.5 w-4.5 text-[#245C45]" />
              <span className="hidden md:inline">
                {isLoggedIn ? "অ্যাকাউন্ট" : "লগইন"}
              </span>
            </Link>

            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="শপিং কার্ট খুলুন"
              className="relative inline-flex h-10 sm:h-11 px-2.5 sm:px-4 items-center gap-1.5 sm:gap-2 rounded-md bg-[#245C45] text-white font-semibold text-sm hover:bg-[#1B4735] transition-colors"
            >
              <ShoppingBag className="h-4.5 w-4.5" />
              <span className="hidden sm:inline">কার্ট</span>
              <span className="inline-flex h-5 min-w-5 px-1.5 items-center justify-center rounded-sm bg-[#D6A64F] text-[#29251F] text-xs font-bold">
                {toBengaliDigits(totalCount)}
              </span>
            </button>
          </div>
        </div>

        {/* Collapsible Search Strip */}
        {searchOpen && (
          <div className="border-t border-[#E9DFD0] bg-white px-4 py-3">
            <form
              onSubmit={handleSearchSubmit}
              className="max-w-2xl mx-auto flex items-center gap-2"
            >
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="ভাপা পিঠা, পাটিসাপটা, নকশি পিঠা বা জন্মদিনের কেক খুঁজুন..."
                autoFocus
                className="flex-1 h-11 rounded-md border border-[#D9CCB8] bg-[#FFF8ED] px-4 text-base text-[#29251F] focus:outline-none focus:ring-2 focus:ring-[#245C45]"
              />
              <Button type="submit">খুঁজুন</Button>
            </form>
          </div>
        )}
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-50 xl:hidden bg-[#29251F]/50"
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="h-full w-[86%] max-w-sm bg-[#FFF8ED] p-5 flex flex-col justify-between overflow-y-auto border-r border-[#E9DFD0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E9DFD0]">
                <div className="flex items-center gap-2">
                  <BrandEmblem className="h-8 w-8" />
                  <span className="text-lg font-bold text-[#245C45]">
                    {settings.business_name_bn}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="মেনু বন্ধ করুন"
                  className="h-10 w-10 inline-flex items-center justify-center rounded-md bg-white border border-[#D9CCB8]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form onSubmit={handleSearchSubmit} className="my-4 flex gap-2">
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="পিঠা বা কেক খুঁজুন..."
                  className="flex-1 h-11 rounded-md border border-[#D9CCB8] bg-white px-3 text-base"
                />
                <Button type="submit" size="sm" className="h-11 px-4">
                  খুঁজুন
                </Button>
              </form>

              <nav className="flex flex-col divide-y divide-[#E9DFD0]/70">
                {NAV_LINKS.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-2 py-3 text-base font-semibold ${
                      pathname === link.href
                        ? "text-[#245C45] border-l-3 border-[#B65F3D] pl-3 bg-[#F5ECDC]/60"
                        : "text-[#29251F] hover:text-[#245C45]"
                    }`}
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/track-order"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-2 py-3 text-base font-semibold text-[#B65F3D]"
                >
                  অর্ডার ট্র্যাক করুন
                </Link>
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-2 py-3 text-base font-bold text-[#245C45]"
                  >
                    অ্যাডমিন ড্যাশবোর্ড
                  </Link>
                )}
              </nav>
            </div>

            <div className="pt-4 mt-6 border-t border-[#E9DFD0] text-xs text-[#777064] space-y-1">
              <p className="font-semibold text-[#29251F]">
                হেল্পলাইন: {settings.phone}
              </p>
              <p>{settings.business_hours_bn}</p>
            </div>
          </aside>
        </div>
      )}

      {/* Slide-out Shopping Cart Drawer */}
      {isDrawerOpen && (
        <div
          className="fixed inset-0 z-50 bg-[#29251F]/50 flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <aside
            className="h-full w-full max-w-md bg-white flex flex-col justify-between border-l border-[#E9DFD0]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-[#E9DFD0] flex items-center justify-between bg-[#FFF8ED]">
              <div>
                <h2 className="text-lg font-bold text-[#29251F]">
                  আপনার পিঠা ঝুড়ি ({toBengaliDigits(totalCount)})
                </h2>
                <p className="text-xs text-[#777064]">
                  অর্ডার নিশ্চিত হলে ঘরোয়া রান্নাঘরে তাজা প্রস্তুত করা হবে
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="কার্ট বন্ধ করুন"
                className="h-10 w-10 inline-flex items-center justify-center rounded-md border border-[#D9CCB8] bg-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {items.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <div className="mx-auto h-14 w-14 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] flex items-center justify-center text-[#245C45]">
                    <ShoppingBag className="h-6 w-6" />
                  </div>
                  <p className="font-semibold text-[#29251F]">
                    আপনার কার্টে এখনও কোনো পণ্য নেই
                  </p>
                  <p className="text-sm text-[#777064]">
                    গরম ভাপা পিঠা, পাটিসাপটা বা ঘরোয়া কেক যোগ করে শুরু করুন।
                  </p>
                  <Button
                    onClick={() => {
                      setDrawerOpen(false);
                      router.push("/shop");
                    }}
                  >
                    পণ্য দেখুন
                  </Button>
                </div>
              ) : (
                items.map((item) => (
                  <div
                    key={item.key}
                    className="flex gap-3.5 rounded-lg border border-[#E9DFD0] p-3 bg-[#FFF8ED]/40"
                  >
                    <div className="relative h-20 w-20 rounded-md overflow-hidden bg-white shrink-0 border border-[#E9DFD0]">
                      <Image
                        src={item.image_url}
                        alt={item.name_bn}
                        fill
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <Link
                        href={`/product/${item.slug}`}
                        onClick={() => setDrawerOpen(false)}
                        className="font-bold text-sm text-[#29251F] hover:text-[#245C45] line-clamp-1"
                      >
                        {item.name_bn}
                      </Link>
                      <p className="text-xs text-[#777064]">
                        {item.variant_label_bn}
                      </p>
                      {item.customization?.flavor && (
                        <p className="text-[11px] text-[#B65F3D] mt-0.5">
                          ফ্লেভার: {item.customization.flavor}
                          {item.customization.message_on_cake
                            ? ` • “${item.customization.message_on_cake}”`
                            : ""}
                        </p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="font-bold text-sm text-[#245C45]">
                          {formatBDT(item.unit_price * item.quantity)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="পরিমাণ কমান"
                            className="h-7 w-7 rounded-sm border border-[#D9CCB8] bg-white inline-flex items-center justify-center"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-7 text-center text-xs font-bold">
                            {toBengaliDigits(item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="পরিমাণ বাড়ান"
                            className="h-7 w-7 rounded-sm border border-[#D9CCB8] bg-white inline-flex items-center justify-center"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label="মুছে ফেলুন"
                            className="ml-1 h-7 w-7 rounded-sm text-[#A63228] hover:bg-[#FCECEB] inline-flex items-center justify-center"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {items.length > 0 && (
              <div className="p-5 border-t border-[#E9DFD0] bg-[#FFF8ED] space-y-3">
                <div className="flex items-center justify-between text-base font-bold">
                  <span>উপমোট (Subtotal)</span>
                  <span className="text-[#245C45]">{formatBDT(subtotal)}</span>
                </div>
                <p className="text-xs text-[#777064]">
                  ডেলিভারি চার্জ ও কুপন ছাড় চেকআউট পাতায় যুক্ত হবে।
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  <Link href="/cart" onClick={() => setDrawerOpen(false)}>
                    <Button variant="outline" className="w-full">
                      কার্ট দেখুন
                    </Button>
                  </Link>
                  <Link href="/checkout" onClick={() => setDrawerOpen(false)}>
                    <Button className="w-full">চেকআউট করুন</Button>
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </>
  );
}
