import type { Metadata } from "next";
import { Phone, MessageCircle, MapPin, Clock, Mail } from "lucide-react";
import { Repository } from "@/lib/repositories/store";
import { ContactForm } from "@/components/storefront/contact-form";

export const metadata: Metadata = {
  title: "যোগাযোগ করুন",
  description:
    "ঘরোয়া পিঠাঘরের সাথে ফোনে, হোয়াটসঅ্যাপে অথবা মেসেজ ফর্মের মাধ্যমে যোগাযোগ করুন।",
};

export default async function ContactPage() {
  const settings = (await Repository.getSiteSettings());

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="max-w-2xl">
        <p className="text-sm font-bold text-[#B65F3D] mb-1">যোগাযোগ ও সহায়তা</p>
        <h1 className="text-3xl sm:text-4xl font-bold text-[#29251F]">
          আপনার যেকোনো প্রশ্ন বা অনুষ্ঠানের অর্ডারের জন্য আমরা পাশে আছি
        </h1>
        <p className="text-[#777064] mt-2">
          বিয়ে, গায়ে হলুদ, পারিবারিক দাওয়াত বা কাস্টম কেকের অর্ডারের জন্য সরাসরি কল করুন অথবা নিচের ফর্মটি পূরণ করুন।
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-lg border border-[#E9DFD0] bg-white p-6 space-y-5">
            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] text-[#245C45] flex items-center justify-center shrink-0">
                <Phone className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-bold text-[#29251F]">ফোন নম্বর</h2>
                <p className="text-sm text-[#777064]">{settings.phone}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] text-[#245C45] flex items-center justify-center shrink-0">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-bold text-[#29251F]">হোয়াটসঅ্যাপ ও ফেসবুক</h2>
                <p className="text-sm text-[#777064]">WhatsApp: +{settings.whatsapp}</p>
                <a
                  href={settings.facebook_url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-xs font-bold text-[#245C45] hover:underline"
                >
                  অফিসিয়াল ফেসবুক পেজ ভিজিট করুন →
                </a>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] text-[#245C45] flex items-center justify-center shrink-0">
                <Mail className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-bold text-[#29251F]">ইমেইল</h2>
                <p className="text-sm text-[#777064]">{settings.email}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] text-[#245C45] flex items-center justify-center shrink-0">
                <MapPin className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-bold text-[#29251F]">কিচেন লোকেশন</h2>
                <p className="text-sm text-[#777064]">{settings.address_bn}</p>
              </div>
            </div>

            <div className="flex items-start gap-3.5">
              <div className="h-9 w-9 rounded-md border border-[#E9DFD0] bg-[#FFF8ED] text-[#245C45] flex items-center justify-center shrink-0">
                <Clock className="h-4 w-4" />
              </div>
              <div>
                <h2 className="font-bold text-[#29251F]">অর্ডার ও ডেলিভারি সময়</h2>
                <p className="text-sm text-[#777064]">
                  {settings.business_hours_bn}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 rounded-lg border border-[#E9DFD0] bg-white p-6 sm:p-8">
          <h2 className="text-xl font-bold text-[#29251F] mb-5">
            আমাদের বার্তা পাঠান
          </h2>
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
