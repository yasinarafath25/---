"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  loginCustomerAction,
  registerCustomerAction,
} from "@/actions/storefront-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, Label } from "@/components/ui/primitives";

export function CustomerLoginForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const res = await loginCustomerAction(fd);
          if (!res.ok) {
            setError(res.message);
            return;
          }
          router.push(res.isAdmin ? "/admin" : "/account");
          router.refresh();
        });
      }}
      className="space-y-4"
    >
      {error && <Alert variant="destructive">{error}</Alert>}

      <div>
        <Label htmlFor="login-id">ইমেইল অথবা মোবাইল নম্বর *</Label>
        <Input
          id="login-id"
          name="identifier"
          required
          placeholder="017XXXXXXXX অথবা you@example.com"
        />
      </div>

      <div>
        <Label htmlFor="login-pw">পাসওয়ার্ড *</Label>
        <Input
          id="login-pw"
          name="password"
          type="password"
          required
          placeholder="••••••••"
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "যাচাই করা হচ্ছে..." : "লগইন করুন"}
      </Button>

      <p className="text-center text-sm text-[#777064] pt-2">
        নতুন গ্রাহক?{" "}
        <Link
          href="/account/register"
          className="font-bold text-[#245C45] hover:underline"
        >
          নতুন অ্যাকাউন্ট খুলুন
        </Link>
      </p>
    </form>
  );
}

export function CustomerRegisterForm() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        setError(null);
        startTransition(async () => {
          const res = await registerCustomerAction(fd);
          if (!res.ok) {
            setError(res.message);
            return;
          }
          router.push("/account");
          router.refresh();
        });
      }}
      className="space-y-4"
    >
      {error && <Alert variant="destructive">{error}</Alert>}

      <div>
        <Label htmlFor="reg-name">পূর্ণ নাম *</Label>
        <Input
          id="reg-name"
          name="full_name"
          required
          placeholder="আপনার পূর্ণ নাম"
        />
      </div>

      <div>
        <Label htmlFor="reg-phone">বাংলাদেশি মোবাইল নম্বর *</Label>
        <Input
          id="reg-phone"
          name="phone"
          required
          placeholder="017XXXXXXXX"
        />
      </div>

      <div>
        <Label htmlFor="reg-email">ইমেইল ঠিকানা *</Label>
        <Input
          id="reg-email"
          name="email"
          type="email"
          required
          placeholder="you@example.com"
        />
      </div>

      <div>
        <Label htmlFor="reg-pw">পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর) *</Label>
        <Input
          id="reg-pw"
          name="password"
          type="password"
          minLength={8}
          required
          placeholder="কমপক্ষে ৮ অক্ষরের পাসওয়ার্ড"
        />
      </div>

      <Button type="submit" disabled={isPending} className="w-full">
        {isPending ? "অ্যাকাউন্ট তৈরি হচ্ছে..." : "রেজিস্ট্রেশন সম্পন্ন করুন"}
      </Button>

      <p className="text-center text-sm text-[#777064] pt-2">
        ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
        <Link
          href="/account/login"
          className="font-bold text-[#245C45] hover:underline"
        >
          লগইন করুন
        </Link>
      </p>
    </form>
  );
}
