"use client";

import { useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import {
  addCustomerAddressAction,
  changePasswordAction,
  deleteCustomerAddressAction,
  submitReviewAction,
  updateProfileAction,
} from "@/actions/storefront-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, Label } from "@/components/ui/primitives";
import type {
  CustomerAddress,
  DeliveryZoneWithCharge,
  Profile,
} from "@/types/domain";

export function ProfileSettingsClient({
  profile,
}: {
  profile: Omit<Profile, "password_hash">;
}) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwMsg, setPwMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {/* Profile Update */}
      <form
        action={(fd) => {
          startTransition(async () => {
            const res = await updateProfileAction(fd);
            setMsg({ ok: res.ok, text: res.message });
          });
        }}
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-[#245C45]">ব্যক্তিগত তথ্য</h2>
        {msg && (
          <Alert variant={msg.ok ? "success" : "destructive"}>{msg.text}</Alert>
        )}
        <div>
          <Label htmlFor="pf-name">পূর্ণ নাম</Label>
          <Input
            id="pf-name"
            name="full_name"
            defaultValue={profile.full_name}
            required
          />
        </div>
        <div>
          <Label htmlFor="pf-phone">মোবাইল নম্বর</Label>
          <Input
            id="pf-phone"
            name="phone"
            defaultValue={profile.phone}
            required
          />
        </div>
        <div>
          <Label>ইমেইল</Label>
          <Input value={profile.email} disabled />
        </div>
        <Button type="submit" disabled={isPending} size="sm">
          প্রোফাইল সংরক্ষণ করুন
        </Button>
      </form>

      {/* Password Management */}
      <form
        action={(fd) => {
          startTransition(async () => {
            const res = await changePasswordAction(fd);
            setPwMsg({ ok: res.ok, text: res.message });
          });
        }}
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4"
      >
        <h2 className="text-lg font-bold text-[#245C45]">পাসওয়ার্ড পরিবর্তন</h2>
        {pwMsg && (
          <Alert variant={pwMsg.ok ? "success" : "destructive"}>
            {pwMsg.text}
          </Alert>
        )}
        <div>
          <Label htmlFor="pw-cur">বর্তমান পাসওয়ার্ড</Label>
          <Input
            id="pw-cur"
            name="current_password"
            type="password"
            required
          />
        </div>
        <div>
          <Label htmlFor="pw-new">নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)</Label>
          <Input
            id="pw-new"
            name="new_password"
            type="password"
            minLength={8}
            required
          />
        </div>
        <Button type="submit" variant="outline" disabled={isPending} size="sm">
          পাসওয়ার্ড আপডেট করুন
        </Button>
      </form>
    </div>
  );
}

export function AddressBookClient({
  addresses,
  zones,
}: {
  addresses: CustomerAddress[];
  zones: DeliveryZoneWithCharge[];
}) {
  const [feedback, setFeedback] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-6">
      <h2 className="text-lg font-bold text-[#245C45]">সংরক্ষিত ঠিকানাসমূহ</h2>

      {addresses.length === 0 ? (
        <p className="text-sm text-[#777064]">
          এখনও কোনো ডেলিভারি ঠিকানা সংরক্ষণ করা হয়নি। নিচের ফর্ম থেকে যোগ করুন।
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {addresses.map((addr) => (
            <div
              key={addr.id}
              className="rounded-md border border-[#E9DFD0] bg-[#FFF8ED]/60 p-4 flex justify-between gap-3"
            >
              <div className="text-xs space-y-1">
                <span className="inline-block px-2 py-0.5 rounded-md bg-[#245C45] text-white font-bold">
                  {addr.label}
                </span>
                <p className="font-bold text-sm text-[#29251F]">
                  {addr.recipient_name} • {addr.phone}
                </p>
                <p className="text-[#777064]">
                  {addr.street_address}, {addr.area}, {addr.upazila},{" "}
                  {addr.district}
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  startTransition(async () => {
                    await deleteCustomerAddressAction(addr.id);
                  })
                }
                aria-label="ঠিকানা মুছুন"
                className="h-8 w-8 rounded-lg text-[#A63228] hover:bg-[#FCECEB] inline-flex items-center justify-center shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <details className="pt-3 border-t border-[#E9DFD0]">
        <summary className="cursor-pointer text-sm font-bold text-[#B65F3D]">
          + নতুন ডেলিভারি ঠিকানা যোগ করুন
        </summary>

        <form
          action={(fd) => {
            startTransition(async () => {
              const res = await addCustomerAddressAction(fd);
              setFeedback(res.message);
            });
          }}
          className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          {feedback && (
            <div className="sm:col-span-2">
              <Alert variant="success">{feedback}</Alert>
            </div>
          )}
          <div>
            <Label>লেবেল (বাসা / অফিস)</Label>
            <Input name="label" defaultValue="বাসা" required />
          </div>
          <div>
            <Label>প্রাপকের নাম *</Label>
            <Input name="recipient_name" required />
          </div>
          <div>
            <Label>মোবাইল নম্বর *</Label>
            <Input name="phone" placeholder="017XXXXXXXX" required />
          </div>
          <div>
            <Label>ডেলিভারি জোন</Label>
            <select
              name="zone_id"
              className="w-full h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
            >
              {zones.map((z) => (
                <option key={z.id} value={z.id}>
                  {z.name_bn}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label>জেলা *</Label>
            <Input name="district" defaultValue="ঢাকা" required />
          </div>
          <div>
            <Label>উপজেলা / থানা *</Label>
            <Input name="upazila" required />
          </div>
          <div>
            <Label>এলাকা *</Label>
            <Input name="area" required />
          </div>
          <div>
            <Label>বাসা ও রোড ঠিকানা *</Label>
            <Input name="street_address" required />
          </div>
          <div className="sm:col-span-2 flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-xs font-semibold">
              <input type="checkbox" name="is_default" defaultChecked />
              ডিফল্ট ঠিকানা হিসেবে সেট করুন
            </label>
            <Button type="submit" size="sm" disabled={isPending}>
              ঠিকানা সংরক্ষণ করুন
            </Button>
          </div>
        </form>
      </details>
    </div>
  );
}

export function OrderReviewFormClient({
  orderId,
  productId,
  productNameBn,
}: {
  orderId: string;
  productId: string;
  productNameBn: string;
}) {
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      action={(fd) => {
        startTransition(async () => {
          const res = await submitReviewAction(fd);
          setMsg({ ok: res.ok, text: res.message });
        });
      }}
      className="rounded-md border border-[#E9DFD0] bg-[#FFF8ED] p-4 space-y-3 mt-2"
    >
      <input type="hidden" name="order_id" value={orderId} />
      <input type="hidden" name="product_id" value={productId} />
      <p className="text-xs font-bold text-[#245C45]">
        “{productNameBn}” সম্পর্কে আপনার প্রকৃত অভিজ্ঞতা লিখুন:
      </p>
      {msg && (
        <Alert variant={msg.ok ? "success" : "destructive"}>{msg.text}</Alert>
      )}
      <div className="flex items-center gap-3">
        <Label htmlFor={`rt-${productId}`} className="mb-0 text-xs">
          রেটিং:
        </Label>
        <select
          id={`rt-${productId}`}
          name="rating"
          defaultValue="5"
          className="h-9 rounded-lg border border-[#E9DFD0] bg-white px-2.5 text-xs font-bold"
        >
          <option value="5">★★★★★ (৫/৫ - চমৎকার)</option>
          <option value="4">★★★★☆ (৪/৫ - ভালো)</option>
          <option value="3">★★★☆☆ (৩/৫ - মোটামুটি)</option>
          <option value="2">★★☆☆☆ (২/৫)</option>
          <option value="1">★☆☆☆☆ (১/৫)</option>
        </select>
      </div>
      <Textarea
        name="comment"
        required
        placeholder="পিঠা বা কেকের স্বাদ, তাজা মান ও প্যাকেজিং কেমন লেগেছে জানান..."
        className="min-h-[70px] text-sm"
      />
      <Button type="submit" size="sm" disabled={isPending}>
        রিভিউ জমা দিন
      </Button>
    </form>
  );
}
