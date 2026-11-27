"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Calendar,
  ClipboardList,
  FileText,
  FolderTree,
  ImagePlus,
  LayoutDashboard,
  Loader2,
  Settings,
  ShieldCheck,
  ShoppingBag,
  TicketPercent,
  Truck,
  Users,
} from "lucide-react";

const NAV_ICONS = {
  LayoutDashboard,
  ClipboardList,
  ShoppingBag,
  FolderTree,
  Calendar,
  Users,
  TicketPercent,
  Truck,
  FileText,
  ShieldCheck,
  Settings,
};
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

type ActionResult = { ok: boolean; message?: string };

/**
 * Form wrapper that runs a server action, shows a success/error message,
 * and optionally resets or navigates (e.g. clears ?edit=) after success.
 */
export function AdminActionForm({
  action,
  children,
  className,
  resetOnSuccess = false,
  successHref,
}: {
  action: (fd: FormData) => Promise<ActionResult>;
  children: React.ReactNode;
  className?: string;
  resetOnSuccess?: boolean;
  successHref?: string;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null
  );

  return (
    <form
      ref={formRef}
      className={className}
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        setFeedback(null);
        startTransition(async () => {
          const res = await action(fd);
          setFeedback({
            ok: res.ok,
            text: res.message || (res.ok ? "সংরক্ষিত হয়েছে" : "ব্যর্থ হয়েছে"),
          });
          if (res.ok) {
            if (resetOnSuccess) formRef.current?.reset();
            if (successHref) router.push(successHref);
            router.refresh();
          }
        });
      }}
    >
      <fieldset disabled={isPending} className="contents">
        {children}
      </fieldset>
      {(isPending || feedback) && (
        <p
          role="status"
          className={cn(
            "text-sm font-semibold mt-3",
            isPending
              ? "text-[#777064]"
              : feedback?.ok
                ? "text-[#1F6E4A]"
                : "text-[#A63228]"
          )}
        >
          {isPending ? "সংরক্ষণ হচ্ছে..." : feedback?.text}
        </p>
      )}
    </form>
  );
}

/** Small button that runs a bound server action, with optional confirm(). */
export function AdminActionButton({
  action,
  label,
  confirmText,
  variant = "outline",
  className,
}: {
  action: () => Promise<ActionResult>;
  label: string;
  confirmText?: string;
  variant?: "default" | "outline" | "destructive" | "ghost" | "secondary";
  className?: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <Button
        type="button"
        size="sm"
        variant={variant}
        disabled={isPending}
        className={className}
        onClick={() => {
          if (confirmText && !window.confirm(confirmText)) return;
          setError(null);
          startTransition(async () => {
            const res = await action();
            if (!res.ok) setError(res.message || "ব্যর্থ হয়েছে");
            router.refresh();
          });
        }}
      >
        {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : null}
        {label}
      </Button>
      {error && (
        <span className="text-[11px] font-semibold text-[#A63228] max-w-56">
          {error}
        </span>
      )}
    </span>
  );
}

/** Text input for an image path plus an upload button using /api/admin/upload. */
export function ImageUrlField({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="space-y-2">
      <div className="flex gap-2">
        <Input
          name={name}
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="/images/..."
        />
        <label className="shrink-0 inline-flex items-center gap-1.5 h-11 px-3 rounded-md border border-[#D9CCB8] bg-white text-xs font-bold cursor-pointer hover:bg-[#FFF8ED]">
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4 text-[#245C45]" />
          )}
          আপলোড
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/avif"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setUploading(true);
              setError(null);
              try {
                const fd = new FormData();
                fd.append("file", file);
                const res = await fetch("/api/admin/upload", {
                  method: "POST",
                  body: fd,
                });
                const data = (await res.json()) as {
                  ok: boolean;
                  url?: string;
                  message?: string;
                };
                if (data.ok && data.url) setUrl(data.url);
                else setError(data.message || "ছবি আপলোড ব্যর্থ হয়েছে");
              } catch {
                setError("ছবি আপলোড ব্যর্থ হয়েছে");
              } finally {
                setUploading(false);
                e.target.value = "";
              }
            }}
          />
        </label>
      </div>
      {url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt=""
          className="h-16 w-24 rounded-md object-cover border border-[#E9DFD0]"
        />
      )}
      {error && <p className="text-xs font-semibold text-[#A63228]">{error}</p>}
    </div>
  );
}

export type AdminNavItem = {
  href: string;
  label: string;
  /** Name of a lucide icon in NAV_ICONS (plain string so it can cross the server/client boundary). */
  icon: keyof typeof NAV_ICONS;
  badge?: number;
};

export function AdminNavLinks({
  items,
  compact = false,
}: {
  items: AdminNavItem[];
  compact?: boolean;
}) {
  const pathname = usePathname();
  return (
    <>
      {items.map((item) => {
        const Icon = NAV_ICONS[item.icon] ?? LayoutDashboard;
        const active =
          item.href === "/admin"
            ? pathname === "/admin"
            : pathname === item.href || pathname.startsWith(item.href + "/");
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-2.5 rounded-md font-semibold transition-colors",
              compact ? "px-3 py-2.5 text-xs" : "px-3.5 py-2.5 text-sm",
              active
                ? "bg-[#FFF8ED] text-[#1D4B38]"
                : "text-[#FFF8ED]/90 hover:bg-white/12 hover:text-white"
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 shrink-0",
                active ? "text-[#B65F3D]" : "text-[#D6A64F]"
              )}
            />
            <span className="flex-1">{item.label}</span>
            {item.badge ? (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#B65F3D] text-white text-[10px] font-bold inline-flex items-center justify-center">
                {item.badge}
              </span>
            ) : null}
          </Link>
        );
      })}
    </>
  );
}
