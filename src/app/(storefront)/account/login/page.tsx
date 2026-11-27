import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth/session";
import { CustomerLoginForm } from "@/components/storefront/auth-forms";
import { BrandEmblem } from "@/components/brand/bengali-motifs";

export const metadata: Metadata = {
  title: "গ্রাহক লগইন",
};

export default async function LoginPage() {
  const session = await getSessionUser();
  if (session) {
    redirect("/account");
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="rounded-lg border border-[#E9DFD0] bg-white p-7 sm:p-9 space-y-6">
        <div className="text-center space-y-1.5">
          <BrandEmblem className="h-10 w-10 mx-auto mb-2" />
          <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">
            স্বাগতম
          </p>
          <h1 className="text-2xl font-bold text-[#29251F]">
            আপনার অ্যাকাউন্টে লগইন করুন
          </h1>
          <p className="text-xs text-[#777064]">
            অর্ডার ইতিহাস, সংরক্ষিত ঠিকানা ও অর্ডার ট্র্যাকিং দেখতে সাইন ইন করুন।
          </p>
        </div>

        <CustomerLoginForm />
      </div>
    </div>
  );
}
