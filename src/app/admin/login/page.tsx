"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { adminLoginAction } from "@/actions/admin-actions";
import { BrandEmblem, KanthaStitchRule } from "@/components/brand/bengali-motifs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, Label } from "@/components/ui/primitives";
import { DEMO_ADMIN_EMAIL, DEMO_ADMIN_PASSWORD } from "@/lib/demo";

export default function AdminLoginPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const hasDemo = Boolean(DEMO_ADMIN_EMAIL && DEMO_ADMIN_PASSWORD);

  const loginAsDemo = () => {
    const form = formRef.current;
    if (!form) return;
    (form.elements.namedItem("identifier") as HTMLInputElement).value = DEMO_ADMIN_EMAIL;
    (form.elements.namedItem("password") as HTMLInputElement).value = DEMO_ADMIN_PASSWORD;
    form.requestSubmit();
  };

  return (
    <div className="min-h-screen bg-[#FFF8ED] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md overflow-hidden rounded-lg border border-[#E9DFD0] bg-white">
        <KanthaStitchRule variant="light" />
        <div className="p-8 space-y-6">
          <div className="text-center space-y-2">
            <BrandEmblem className="h-11 w-11 mx-auto" />
            <h1 className="text-2xl font-bold text-[#29251F]">
              অ্যাডমিন প্যানেল লগইন
            </h1>
            <p className="text-xs text-[#777064]">
              শুধুমাত্র অনুমোদিত প্রশাসক ও কিচেন ম্যানেজারদের জন্য সংরক্ষিত।
            </p>
          </div>

        {hasDemo && (
          <div className="rounded-lg border border-[#D6A64F] bg-[#FFF3D6] p-4 space-y-2 text-sm text-[#5A4313]">
            <p className="font-bold text-[#8A5A12]">ডেমো দেখতে চান?</p>
            <p className="text-xs leading-relaxed">
              সব পেজ দেখা যাবে, কিন্তু কোনো পরিবর্তন সংরক্ষণ হবে না।
            </p>
            <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-xs">
              <dt className="font-semibold">ইমেইল</dt>
              <dd className="font-mono break-all select-all">{DEMO_ADMIN_EMAIL}</dd>
              <dt className="font-semibold">পাসওয়ার্ড</dt>
              <dd className="font-mono break-all select-all">{DEMO_ADMIN_PASSWORD}</dd>
            </dl>
            <Button type="button" variant="accent" size="sm" className="w-full" onClick={loginAsDemo} disabled={isPending}>
              ডেমো অ্যাকাউন্টে প্রবেশ করুন
            </Button>
          </div>
        )}

        {error && <Alert variant="destructive">{error}</Alert>}

        <form
          ref={formRef}
          action={(fd) => {
            setError(null);
            startTransition(async () => {
              const res = await adminLoginAction(fd);
              if (!res.ok) {
                setError(res.message || "লগইন ব্যর্থ হয়েছে");
                return;
              }
              router.push("/admin");
              router.refresh();
            });
          }}
          className="space-y-4"
        >
          <div>
            <Label htmlFor="adm-id">অ্যাডমিন ইমেইল বা ফোন *</Label>
            <Input
              id="adm-id"
              name="identifier"
              required
              placeholder="admin@ghoroapithaghor.bd"
            />
          </div>
          <div>
            <Label htmlFor="adm-pw">পাসওয়ার্ড *</Label>
            <Input
              id="adm-pw"
              name="password"
              type="password"
              required
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" disabled={isPending} className="w-full">
            {isPending ? "যাচাই হচ্ছে..." : "অ্যাডমিন ড্যাশবোর্ডে প্রবেশ করুন"}
          </Button>
        </form>

        <div className="pt-4 border-t border-[#E9DFD0] text-center text-xs text-[#777064] space-y-1">
          <Link href="/" className="font-bold text-[#245C45] hover:underline block">
            ← মূল ওয়েবসাইটে ফিরে যান
          </Link>
        </div>
        </div>
      </div>
    </div>
  );
}
