import { Repository } from "@/lib/repositories/store";
import { checkAdminPagePermission } from "@/lib/auth/session";
import { AdminAccessDenied } from "@/components/admin/admin-access-denied";
import { ProductManagerClient } from "@/components/admin/product-manager-client";

export default async function AdminProductsPage() {
  const perm = await checkAdminPagePermission("catalog:write");
  if (!perm.allowed) return <AdminAccessDenied role={perm.adminRole} />;

  const products = (await Repository.queryProducts({
    includeInactive: true,
    pageSize: 1000,
  })).items;
  const categories = (await Repository.getCategories(true));

  return <ProductManagerClient products={products} categories={categories} />;
}
