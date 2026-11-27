import type { Metadata } from "next";
import Link from "next/link";
import { LogOut, ArrowRight } from "lucide-react";
import { requireCustomerSession } from "@/lib/auth/session";
import { Repository } from "@/lib/repositories/store";
import { logoutAction } from "@/actions/storefront-actions";
import {
  AddressBookClient,
  ProfileSettingsClient,
} from "@/components/storefront/account-client-panels";
import { formatBDT, formatDateBn, toBengaliDigits } from "@/lib/utils";
import { ORDER_STATUS_BN, PAYMENT_METHOD_BN, PAYMENT_STATUS_BN } from "@/lib/labels";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "আমার অ্যাকাউন্ট",
};

export default async function CustomerAccountPage() {
  const session = await requireCustomerSession();
  const orders = (await Repository.getOrders({ userId: session.profile.id }));
  const addresses = (await Repository.getCustomerAddresses(session.profile.id));
  const zones = (await Repository.getDeliveryZones());

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-[#E9DFD0]">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#B65F3D]">
            গ্রাহক ড্যাশবোর্ড
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#29251F]">
            স্বাগতম, {session.profile.full_name}
          </h1>
          <p className="text-sm text-[#777064]">
            {session.profile.phone} • {session.profile.email}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {session.adminRole && (
            <Link href="/admin">
              <Button variant="secondary" size="sm">
                অ্যাডমিন প্যানেল
              </Button>
            </Link>
          )}
          <form action={logoutAction}>
            <Button type="submit" variant="outline" size="sm">
              <LogOut className="h-4 w-4" />
              লগআউট
            </Button>
          </form>
        </div>
      </div>

      {/* Order History */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-[#29251F]">
          আমার অর্ডার ইতিহাস ({toBengaliDigits(orders.length)})
        </h2>

        {orders.length === 0 ? (
          <div className="rounded-lg border border-[#E9DFD0] bg-white p-8 text-center space-y-3">
            <p className="font-semibold text-[#29251F]">
              আপনি এখনও কোনো অর্ডার প্রদান করেননি।
            </p>
            <Link href="/shop">
              <Button size="sm">প্রথম অর্ডার করুন</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {orders.map((order) => (
              <div
                key={order.id}
                className="rounded-lg border border-[#E9DFD0] bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold font-en text-[#29251F]">
                      {order.order_number}
                    </span>
                    <Badge variant="default">{ORDER_STATUS_BN[order.order_status]}</Badge>
                    <Badge
                      variant={
                        order.payment_status === "PAID" ? "success" : "warning"
                      }
                    >
                      পেমেন্ট: {PAYMENT_STATUS_BN[order.payment_status]}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#777064]">
                    ডেলিভারি তারিখ: {formatDateBn(order.delivery_date)} • মোট পদ:{" "}
                    {toBengaliDigits(order.items.length)}টি
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-[#245C45]">
                    {formatBDT(order.total_amount)}
                  </span>
                  <Link href={`/account/orders/${order.id}`}>
                    <Button variant="outline" size="sm">
                      বিস্তারিত ও ট্র্যাকিং
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Address Management */}
      <AddressBookClient addresses={addresses} zones={zones} />

      {/* Profile & Password Management */}
      <ProfileSettingsClient profile={session.profile} />
    </div>
  );
}
