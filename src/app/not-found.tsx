import Link from "next/link";
import { Button } from "@/components/ui/button";
import { BrandEmblem } from "@/components/brand/bengali-motifs";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 text-center">
      <div className="rounded-lg border border-[#E9DFD0] bg-white p-8 sm:p-12 max-w-lg">
        <BrandEmblem className="h-10 w-10 mx-auto mb-3" />
        <p className="text-sm font-semibold text-[#B65F3D] mb-2">৪০৪ • পৃষ্ঠা পাওয়া যায়নি</p>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#29251F] mb-3">
          আপনি যে পাতাটি খুঁজছেন তা এখানে নেই
        </h1>
        <p className="text-[#777064] mb-6">
          লিংকটি পরিবর্তিত হতে পারে অথবা পণ্যটি বর্তমানে তালিকায় নেই। আমাদের তাজা পিঠা ও কেকের তালিকা থেকে ঘুরে আসুন।
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/">
            <Button>মূল পাতায় ফিরুন</Button>
          </Link>
          <Link href="/shop">
            <Button variant="outline">সব পিঠা দেখুন</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
