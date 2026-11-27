-- ============================================================================
-- Migration 0004: Supabase Storage Buckets, Payment Admin RLS & Atomic Order RPC
-- ============================================================================

-- 1. Ensure authorized Order Managers / Admins can update payment status (e.g. COD collected)
DROP POLICY IF EXISTS "Order managers update payments" ON public.payments;
CREATE POLICY "Order managers update payments" ON public.payments
  FOR UPDATE USING (
    public.has_admin_role(ARRAY['SUPER_ADMIN', 'ADMIN', 'ORDER_MANAGER']::admin_role[])
  );

-- 2. Create Storage Buckets (products, banners, brand) with strict 5MB raster limits
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  ('products', 'products', TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('banners',  'banners',  TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('brand',    'brand',    TRUE, 5242880, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/avif'])
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read access on storefront buckets
DROP POLICY IF EXISTS "Public read storefront media" ON storage.objects;
CREATE POLICY "Public read storefront media" ON storage.objects
  FOR SELECT USING (bucket_id IN ('products', 'banners', 'brand'));

-- Admin-only upload / modify / delete policies
DROP POLICY IF EXISTS "Admins upload storefront media" ON storage.objects;
CREATE POLICY "Admins upload storefront media" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id IN ('products', 'banners', 'brand')
    AND public.has_admin_role(ARRAY['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER']::admin_role[])
  );

DROP POLICY IF EXISTS "Admins update storefront media" ON storage.objects;
CREATE POLICY "Admins update storefront media" ON storage.objects
  FOR UPDATE USING (
    bucket_id IN ('products', 'banners', 'brand')
    AND public.has_admin_role(ARRAY['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER']::admin_role[])
  );

DROP POLICY IF EXISTS "Admins delete storefront media" ON storage.objects;
CREATE POLICY "Admins delete storefront media" ON storage.objects
  FOR DELETE USING (
    bucket_id IN ('products', 'banners', 'brand')
    AND public.has_admin_role(ARRAY['SUPER_ADMIN', 'ADMIN', 'CONTENT_MANAGER']::admin_role[])
  );

-- 3. Atomic Stock-Locking Order Placement RPC (prevents overselling under concurrency)
CREATE OR REPLACE FUNCTION public.place_order_atomic(
  p_order_number TEXT,
  p_idempotency_key TEXT,
  p_user_id UUID,
  p_customer_name TEXT,
  p_customer_phone TEXT,
  p_customer_email TEXT,
  p_district TEXT,
  p_upazila TEXT,
  p_area TEXT,
  p_delivery_address TEXT,
  p_delivery_zone_id UUID,
  p_delivery_zone_name TEXT,
  p_delivery_instructions TEXT,
  p_delivery_date DATE,
  p_delivery_time_slot TEXT,
  p_payment_method payment_method,
  p_subtotal NUMERIC,
  p_discount_amount NUMERIC,
  p_coupon_id UUID,
  p_coupon_code TEXT,
  p_delivery_charge NUMERIC,
  p_total_amount NUMERIC,
  p_items JSONB
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_existing_id UUID;
  v_order_id UUID;
  v_item JSONB;
  v_product_id UUID;
  v_qty INTEGER;
  v_stock INTEGER;
  v_track BOOLEAN;
  v_pay_status payment_status;
BEGIN
  -- 1. Idempotency check
  SELECT id INTO v_existing_id FROM public.orders WHERE idempotency_key = p_idempotency_key;
  IF v_existing_id IS NOT NULL THEN
    RETURN v_existing_id;
  END IF;

  -- 2. Row-level inventory lock & deduction
  FOR v_item IN SELECT * FROM jsonb_array_elements(p_items)
  LOOP
    v_product_id := (v_item->>'product_id')::UUID;
    v_qty := (v_item->>'quantity')::INTEGER;

    SELECT stock_qty, track_inventory
      INTO v_stock, v_track
    FROM public.inventory
    WHERE product_id = v_product_id
    FOR UPDATE;

    IF NOT FOUND THEN
      RAISE EXCEPTION 'Inventory record not found for product %', v_product_id;
    END IF;

    IF v_track AND v_stock < v_qty THEN
      RAISE EXCEPTION 'Insufficient stock for product % (available: %, requested: %)', v_product_id, v_stock, v_qty;
    END IF;

    IF v_track THEN
      UPDATE public.inventory
      SET stock_qty = stock_qty - v_qty, updated_at = NOW()
      WHERE product_id = v_product_id;
    END IF;
  END LOOP;

  -- 3. Increment coupon usage safely if applied
  IF p_coupon_id IS NOT NULL THEN
    UPDATE public.coupons
    SET used_count = used_count + 1
    WHERE id = p_coupon_id
      AND is_active = TRUE
      AND (usage_limit IS NULL OR used_count < usage_limit);
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Coupon usage limit reached or inactive';
    END IF;
  END IF;

  v_pay_status := CASE
    WHEN p_payment_method = 'CASH_ON_DELIVERY' THEN 'PENDING'::payment_status
    ELSE 'UNPAID'::payment_status
  END;

  -- 4. Insert Order
  INSERT INTO public.orders (
    order_number, idempotency_key, user_id,
    customer_name, customer_phone, customer_email,
    district, upazila, area, delivery_address,
    delivery_zone_id, delivery_zone_name, delivery_instructions,
    delivery_date, delivery_time_slot,
    order_status, payment_status, payment_method,
    subtotal, discount_amount, coupon_id, coupon_code_snapshot,
    delivery_charge, total_amount, status_history
  ) VALUES (
    p_order_number, p_idempotency_key, p_user_id,
    p_customer_name, p_customer_phone, p_customer_email,
    p_district, p_upazila, p_area, p_delivery_address,
    p_delivery_zone_id, p_delivery_zone_name, p_delivery_instructions,
    p_delivery_date, p_delivery_time_slot,
    'NEW', v_pay_status, p_payment_method,
    p_subtotal, p_discount_amount, p_coupon_id, p_coupon_code,
    p_delivery_charge, p_total_amount,
    jsonb_build_array(jsonb_build_object('status', 'NEW', 'at', NOW(), 'note', 'অর্ডার সফলভাবে গৃহীত হয়েছে'))
  )
  RETURNING id INTO v_order_id;

  -- 5. Insert Order Item Snapshots
  INSERT INTO public.order_items (
    order_id, product_id, variant_id,
    product_name_bn_snapshot, product_name_en_snapshot,
    variant_label_snapshot, unit_price_snapshot,
    quantity, line_total, customization_snapshot
  )
  SELECT
    v_order_id,
    (elem->>'product_id')::UUID,
    NULLIF(elem->>'variant_id', '')::UUID,
    elem->>'product_name_bn_snapshot',
    elem->>'product_name_en_snapshot',
    elem->>'variant_label_snapshot',
    (elem->>'unit_price_snapshot')::NUMERIC,
    (elem->>'quantity')::INTEGER,
    (elem->>'line_total')::NUMERIC,
    COALESCE(elem->'customization_snapshot', '{}'::jsonb)
  FROM jsonb_array_elements(p_items) AS elem;

  -- 6. Insert Payment Ledger Row
  INSERT INTO public.payments (order_id, provider, status, amount, currency)
  VALUES (v_order_id, p_payment_method, v_pay_status, p_total_amount, 'BDT');

  RETURN v_order_id;
END;
$$;
