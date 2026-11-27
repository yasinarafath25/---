import type { Metadata } from "next";
import { Repository } from "@/lib/repositories/store";
import { getSessionUser } from "@/lib/auth/session";
import { getPaymentGatewayReadiness } from "@/lib/payments/gateways";
import { CheckoutFormClient } from "@/components/storefront/checkout-form-client";

export const metadata: Metadata = {
  title: "চেকআউট ও অর্ডার নিশ্চিতকরণ",
};

export default async function CheckoutPage() {
  const [zones, settings, session] = await Promise.all([
    Promise.resolve((await Repository.getDeliveryZones())),
    Promise.resolve((await Repository.getSiteSettings())),
    getSessionUser(),
  ]);

  const savedAddresses = session
    ? (await Repository.getCustomerAddresses(session.profile.id))
    : [];

  const gatewayReadiness = getPaymentGatewayReadiness();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">
          নিরাপদ অর্ডার প্রক্রিয়া
        </p>
        <h1 className="text-3xl font-bold text-[#29251F]">চেকআউট</h1>
      </div>

      <CheckoutFormClient
        zones={zones}
        settings={settings}
        gatewayReadiness={gatewayReadiness}
        initialProfile={session?.profile ?? null}
        savedAddresses={savedAddresses}
      />
    </div>
  );
}
