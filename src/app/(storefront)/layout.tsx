import { Repository } from "@/lib/repositories/store";
import { getSessionUser } from "@/lib/auth/session";
import { StorefrontHeader } from "@/components/layout/storefront-header";
import { StorefrontFooter } from "@/components/layout/storefront-footer";

export default async function StorefrontLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [settings, session] = await Promise.all([
    Promise.resolve((await Repository.getSiteSettings())),
    getSessionUser(),
  ]);

  return (
    <div className="min-h-screen flex flex-col">
      <StorefrontHeader
        settings={settings}
        isLoggedIn={Boolean(session)}
        isAdmin={Boolean(session?.adminRole)}
      />
      <main className="flex-1">{children}</main>
      <StorefrontFooter settings={settings} />
    </div>
  );
}
