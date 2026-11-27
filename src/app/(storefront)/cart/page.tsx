import type { Metadata } from "next";
import { Repository } from "@/lib/repositories/store";
import { CartPageClient } from "@/components/storefront/cart-page-client";

export const metadata: Metadata = {
  title: "শপিং কার্ট",
};

export default async function CartPage() {
  const zones = (await Repository.getDeliveryZones());

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">
          আপনার অর্ডার ঝুড়ি
        </p>
        <h1 className="text-3xl font-bold text-[#29251F]">শপিং কার্ট</h1>
      </div>
      <CartPageClient zones={zones} />
    </div>
  );
}
