-- ============================================================================
-- Migration 0002: Row Level Security (RLS) & RBAC Policies Across All 24 Tables
-- ============================================================================

CREATE OR REPLACE FUNCTION public.has_admin_role(allowed_roles admin_role[])
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.admin_users au
    WHERE au.user_id = auth.uid()
      AND au.is_active = TRUE
      AND au.role = ANY(allowed_roles)
  );
$$;

-- Enable RLS on every table
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE admin_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_images ENABLE ROW LEVEL SECURITY;
ALTER TABLE seasonal_collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_products ENABLE ROW LEVEL SECURITY;
ALTER TABLE carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_zones ENABLE ROW LEVEL SECURITY;
ALTER TABLE delivery_charges ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE banners ENABLE ROW LEVEL SECURITY;
ALTER TABLE contact_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Public Catalog Read Policies
CREATE POLICY "Public read active categories" ON categories
  FOR SELECT USING (is_active = TRUE OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Public read active products" ON products
  FOR SELECT USING (is_active = TRUE OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Public read product variants" ON product_variants
  FOR SELECT USING (is_active = TRUE OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Public read product images" ON product_images
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read inventory" ON inventory
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read availability" ON product_availability
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read seasonal collections" ON seasonal_collections
  FOR SELECT USING (is_active = TRUE OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Public read collection products" ON collection_products
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read delivery zones" ON delivery_zones
  FOR SELECT USING (is_active = TRUE OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[]));

CREATE POLICY "Public read delivery charges" ON delivery_charges
  FOR SELECT USING (is_active = TRUE OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[]));

CREATE POLICY "Public read approved reviews" ON reviews
  FOR SELECT USING (is_approved = TRUE OR auth.uid() = user_id OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Public read site settings" ON site_settings
  FOR SELECT USING (TRUE);

CREATE POLICY "Public read active banners" ON banners
  FOR SELECT USING (is_active = TRUE OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

-- Customer Self Policies
CREATE POLICY "Users read own profile" ON profiles
  FOR SELECT USING (auth.uid() = id OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[]));

CREATE POLICY "Users update own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users insert own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users manage own addresses" ON customer_addresses
  FOR ALL USING (auth.uid() = user_id OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[]))
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own carts" ON carts
  FOR ALL USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users manage own cart items" ON cart_items
  FOR ALL USING (
    EXISTS (SELECT 1 FROM carts c WHERE c.id = cart_items.cart_id AND c.user_id = auth.uid())
  );

CREATE POLICY "Users read own orders" ON orders
  FOR SELECT USING (auth.uid() = user_id OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[]));

CREATE POLICY "Users read own order items" ON order_items
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = order_items.order_id AND o.user_id = auth.uid())
    OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[])
  );

CREATE POLICY "Users read own payments" ON payments
  FOR SELECT USING (
    EXISTS (SELECT 1 FROM orders o WHERE o.id = payments.order_id AND o.user_id = auth.uid())
    OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[])
  );

CREATE POLICY "Verified buyers submit reviews" ON reviews
  FOR INSERT WITH CHECK (
    auth.uid() = user_id
    AND EXISTS (
      SELECT 1 FROM orders o
      WHERE o.id = reviews.order_id
        AND o.user_id = auth.uid()
        AND o.order_status = 'DELIVERED'
    )
  );

CREATE POLICY "Anyone can submit contact message" ON contact_messages
  FOR INSERT WITH CHECK (TRUE);

-- Admin Write Policies
CREATE POLICY "Super admins manage admin_users" ON admin_users
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN']::admin_role[]));

CREATE POLICY "Admins read own admin record" ON admin_users
  FOR SELECT USING (auth.uid() = user_id OR has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins manage catalog" ON categories
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins manage products" ON products
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins manage variants" ON product_variants
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins manage images" ON product_images
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Admins manage inventory" ON inventory
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins manage availability" ON product_availability
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Content & Admins manage collections" ON seasonal_collections
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Content & Admins manage collection links" ON collection_products
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Admins manage coupons" ON coupons
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins manage delivery zones" ON delivery_zones
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins manage delivery charges" ON delivery_charges
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Order managers update orders" ON orders
  FOR UPDATE USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER']::admin_role[]));

CREATE POLICY "Content & Admins manage banners" ON banners
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Content & Admins moderate reviews" ON reviews
  FOR UPDATE USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Admins read & resolve contact messages" ON contact_messages
  FOR SELECT USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Admins update contact messages" ON contact_messages
  FOR UPDATE USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','CONTENT_MANAGER']::admin_role[]));

CREATE POLICY "Admins manage site settings" ON site_settings
  FOR ALL USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]))
  WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins read audit logs" ON audit_logs
  FOR SELECT USING (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN']::admin_role[]));

CREATE POLICY "Admins insert audit logs" ON audit_logs
  FOR INSERT WITH CHECK (has_admin_role(ARRAY['SUPER_ADMIN','ADMIN','ORDER_MANAGER','CONTENT_MANAGER']::admin_role[]));
