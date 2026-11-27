import { Repository } from "@/lib/repositories/store";
import { SEASONS, SEASON_KEYS, getCurrentSeason } from "@/lib/seasons";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { getPaymentGatewayReadiness } from "@/lib/payments/gateways";
import { updateSiteSettingsAction } from "@/actions/admin-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/primitives";
import { Badge } from "@/components/ui/badge";
import { formatDateBn } from "@/lib/utils";
import Link from "next/link";
import { ADMIN_ROLE_BN, auditActionBn } from "@/lib/labels";
import type { AdminRole } from "@/types/domain";

export default async function AdminSettingsPage() {
  const perm = await checkAdminPagePermission("settings:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const settings = (await Repository.getSiteSettings());
  const gatewayStatus = getPaymentGatewayReadiness();
  const adminUsers = (await Repository.getAdminUsers());
  const auditLogs = (await Repository.getAuditLogs(60));

  return (
    <div className="space-y-10">
      <div>
        <h1 className="text-2xl font-bold text-[#29251F]">
          সাইট সেটিংস, পেমেন্ট কনফিগারেশন ও অডিট লগ
        </h1>
        <p className="text-sm text-[#777064]">
          ব্র্যান্ডের নাম, যোগাযোগ তথ্য, ঘোষণা বার্তা, পেমেন্ট মাধ্যম ও নিরাপত্তা অডিট লগ
        </p>
      </div>

      {/* Site Settings Form */}
      <form
        action={async (fd) => {
          "use server";
          await updateSiteSettingsAction(fd);
        }}
        className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-5"
      >
        <h2 className="text-lg font-bold text-[#245C45]">
          ব্যবসায়িক ও ওয়েবসাইট সেটিংস
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>ব্যবসার বাংলা নাম</Label>
            <Input
              name="business_name_bn"
              defaultValue={settings.business_name_bn}
              required
            />
          </div>
          <div>
            <Label>ব্যবসার ইংরেজি নাম</Label>
            <Input
              name="business_name_en"
              defaultValue={settings.business_name_en}
              required
            />
          </div>
          <div>
            <Label>ট্যাগলাইন</Label>
            <Input name="tagline_bn" defaultValue={settings.tagline_bn} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>ফোন নম্বর</Label>
            <Input name="phone" defaultValue={settings.phone} />
          </div>
          <div>
            <Label>হোয়াটসঅ্যাপ নম্বর (দেশের কোডসহ)</Label>
            <Input name="whatsapp" defaultValue={settings.whatsapp} />
          </div>
          <div>
            <Label>ইমেইল</Label>
            <Input name="email" defaultValue={settings.email} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>ব্যবসায়িক ঠিকানা / অপারেশন নোট</Label>
            <Input name="address_bn" defaultValue={settings.address_bn} />
          </div>
          <div>
            <Label>ব্যবসায়িক সময়সূচি</Label>
            <Input
              name="business_hours_bn"
              defaultValue={settings.business_hours_bn}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <Label>ফেসবুক পেজ লিংক</Label>
            <Input name="facebook_url" defaultValue={settings.facebook_url} />
          </div>
          <div>
            <Label>ইনস্টাগ্রাম লিংক</Label>
            <Input name="instagram_url" defaultValue={settings.instagram_url} />
          </div>
          <div>
            <Label>ডিফল্ট প্রস্তুতি সময় (ঘণ্টা)</Label>
            <Input
              name="default_prep_hours"
              type="number"
              defaultValue={settings.default_prep_hours}
            />
          </div>
        </div>

        <div className="rounded-md border border-[#E9DFD0] bg-[#FFF8ED] p-4 space-y-2">
          <Label>চলতি ঋতু (পিঠা সাজানোর ক্রম)</Label>
          <select
            name="season_override"
            defaultValue={settings.season_override ?? ""}
            className="w-full sm:max-w-md h-11 rounded-md border border-[#E9DFD0] bg-white px-3 text-sm"
          >
            <option value="">
              বাংলা পঞ্জিকা অনুযায়ী স্বয়ংক্রিয় (এখন: {SEASONS[getCurrentSeason()].name_bn})
            </option>
            {SEASON_KEYS.map((k) => (
              <option key={k} value={k}>
                হাতে নির্ধারণ: {SEASONS[k].name_bn} ({SEASONS[k].months_bn})
              </option>
            ))}
          </select>
          <p className="text-xs text-[#777064]">
            চলতি ঋতুর পিঠা হোমপেজ ও শপে সবার উপরে দেখায়, তারপর পরের ঋতুগুলো একে একে। শীতের পিঠা আগেভাগে সামনে আনতে চাইলে এখানে “শীত” বাছাই করুন।
          </p>
        </div>

        <div>
          <Label>টপ অ্যানাউন্সমেন্ট বার বার্তা</Label>
          <Input
            name="announcement_bn"
            defaultValue={settings.announcement_bn}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <Label>ডিফল্ট SEO শিরোনাম</Label>
            <Input
              name="seo_default_title"
              defaultValue={settings.seo_default_title}
            />
          </div>
          <div>
            <Label>ডিফল্ট SEO বিবরণ</Label>
            <Input
              name="seo_default_description"
              defaultValue={settings.seo_default_description}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-2 text-xs font-bold">
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              name="announcement_active"
              defaultChecked={settings.announcement_active}
            />
            অ্যানাউন্সমেন্ট বার সক্রিয়
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              name="enable_cod"
              defaultChecked={settings.enable_cod}
            />
            ক্যাশ অন ডেলিভারি চালু
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              name="enable_bkash"
              defaultChecked={settings.enable_bkash}
            />
            bKash অপশন প্রদর্শন
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              name="enable_nagad"
              defaultChecked={settings.enable_nagad}
            />
            Nagad অপশন প্রদর্শন
          </label>
          <label className="inline-flex items-center gap-1.5">
            <input
              type="checkbox"
              name="enable_sslcommerz"
              defaultChecked={settings.enable_sslcommerz}
            />
            SSLCommerz অপশন প্রদর্শন
          </label>
        </div>

        <Button type="submit">সেটিংস সংরক্ষণ করুন</Button>
      </form>

      {/* Payment Gateway Environment Readiness */}
      <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-4">
        <h2 className="text-lg font-bold text-[#29251F]">
          পেমেন্ট গেটওয়ে API সংযোগ অবস্থা (.env)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          {Object.entries(gatewayStatus).map(([provider, st]) => (
            <div
              key={provider}
              className="rounded-md border border-[#E9DFD0] p-4 space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold font-en">{provider}</span>
                <Badge variant={st.configured ? "success" : "warning"}>
                  {st.mode}
                </Badge>
              </div>
              <p className="text-[#777064]">{st.note_bn}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Admin RBAC Roster & Audit Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#29251F]">
            অনুমোদিত অ্যাডমিন সদস্যবৃন্দ
          </h2>
          {perm.adminRole === "SUPER_ADMIN" && (
            <Link href="/admin/staff" className="text-xs font-bold text-[#245C45] hover:underline">
              স্টাফ যোগ / ভূমিকা পরিবর্তন করুন →
            </Link>
          )}
          {adminUsers.map(({ admin, profile }) => (
            <div
              key={admin.id}
              className="flex items-center justify-between rounded-md bg-[#FFF8ED] p-3.5 text-xs"
            >
              <div>
                <p className="font-bold text-sm">{profile.full_name}</p>
                <p className="text-[#777064]">{profile.email}</p>
              </div>
              <Badge variant={admin.is_active ? "default" : "muted"}>{ADMIN_ROLE_BN[admin.role]}</Badge>
            </div>
          ))}
        </div>

        <div className="lg:col-span-7 rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-3">
          <h2 className="text-lg font-bold text-[#29251F]">
            সাম্প্রতিক নিরাপত্তা অডিট লগ (Audit Logs)
          </h2>
          {auditLogs.length === 0 ? (
            <p className="text-sm text-[#777064]">
              এখনও কোনো প্রশাসনিক পরিবর্তন রেকর্ড হয়নি।
            </p>
          ) : (
            <div className="max-h-96 overflow-y-auto divide-y divide-[#E9DFD0] text-xs">
              {auditLogs.map((log) => (
                <div key={log.id} className="py-2.5 flex justify-between gap-3">
                  <div>
                    <span className="font-bold text-[#245C45]">
                      {auditActionBn(log.action)}
                    </span>{" "}
                    <span className="text-[#777064]">
                      • {ADMIN_ROLE_BN[log.actor_role as AdminRole] ?? log.actor_role}
                      {typeof log.metadata?.order_number === "string"
                        ? ` • ${log.metadata.order_number}`
                        : typeof log.metadata?.name_bn === "string"
                          ? ` • ${log.metadata.name_bn}`
                          : typeof log.metadata?.title_bn === "string"
                            ? ` • ${log.metadata.title_bn}`
                            : typeof log.metadata?.code === "string"
                              ? ` • ${log.metadata.code}`
                              : ""}
                    </span>
                  </div>
                  <span className="text-[#777064] shrink-0">
                    {formatDateBn(log.created_at)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
