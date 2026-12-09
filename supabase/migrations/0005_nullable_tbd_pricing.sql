-- Batch Stage 9.1: Nullable TBC pricing for unpriced items (e.g., FW25 Hoodie Sets)
-- Allows admin-published blanks with NULL base_price_egp / variant price_egp while still blocking unpriced bespoke orders server-side.

ALTER TABLE public.products
  ALTER COLUMN base_price_egp DROP NOT NULL;

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT c.conname
    FROM pg_constraint c
    WHERE c.conrelid = 'public.products'::regclass
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%base_price_egp%'
  LOOP
    EXECUTE format('ALTER TABLE public.products DROP CONSTRAINT IF EXISTS %I', r.conname);
  END LOOP;
END;
$$;

ALTER TABLE public.products
  ADD CONSTRAINT products_base_price_egp_check
  CHECK (base_price_egp IS NULL OR base_price_egp > 0);

ALTER TABLE public.product_variants
  ALTER COLUMN price_egp DROP NOT NULL;

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT c.conname
    FROM pg_constraint c
    WHERE c.conrelid = 'public.product_variants'::regclass
      AND c.contype = 'c'
      AND pg_get_constraintdef(c.oid) ILIKE '%price_egp%'
  LOOP
    EXECUTE format('ALTER TABLE public.product_variants DROP CONSTRAINT IF EXISTS %I', r.conname);
  END LOOP;
END;
$$;

ALTER TABLE public.product_variants
  ADD CONSTRAINT product_variants_price_egp_check
  CHECK (price_egp IS NULL OR price_egp > 0);

CREATE OR REPLACE FUNCTION public.create_bespoke_order(
  p_product_id uuid,
  p_variant_id uuid,
  p_customer_name text,
  p_customer_phone text,
  p_university text,
  p_faculty text,
  p_batch_year text,
  p_design_file_path text,
  p_initial_size text,
  p_initial_qty integer,
  p_address text DEFAULT '',
  p_notes text DEFAULT '',
  p_discount_code text DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_product public.products%ROWTYPE;
  v_variant public.product_variants%ROWTYPE;
  v_phone_norm text;
  v_code text;
  v_order_id uuid;
  v_deposit_pct numeric(5, 2);
  v_discount_pct numeric(5, 2) := 0;
  v_discount_row public.discount_codes%ROWTYPE;
  v_unit_price numeric(10, 2);
  v_total numeric(12, 2);
BEGIN
  IF length(trim(COALESCE(p_customer_name, ''))) < 2 THEN
    RAISE EXCEPTION 'Customer name is required';
  END IF;
  v_phone_norm := public.normalize_egypt_phone(p_customer_phone);
  IF length(v_phone_norm) < 8 THEN
    RAISE EXCEPTION 'Valid phone number is required';
  END IF;
  IF COALESCE(p_initial_qty, 0) < 1 THEN
    RAISE EXCEPTION 'Quantity must be at least 1';
  END IF;

  SELECT * INTO v_product FROM public.products WHERE id = p_product_id AND visible = true AND status = 'published';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Product not available';
  END IF;

  IF p_variant_id IS NOT NULL THEN
    SELECT * INTO v_variant FROM public.product_variants WHERE id = p_variant_id AND product_id = p_product_id;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Variant not found';
    END IF;
    v_unit_price := COALESCE(v_variant.price_egp, v_product.base_price_egp);
  ELSE
    v_unit_price := v_product.base_price_egp;
  END IF;

  IF v_unit_price IS NULL OR v_unit_price <= 0 THEN
    RAISE EXCEPTION 'Price for this piece is not confirmed yet — please contact Batch for a quote'
      USING ERRCODE = 'P0001';
  END IF;

  SELECT COALESCE((value_json ->> 'percent')::numeric, 50)
  INTO v_deposit_pct
  FROM public.settings
  WHERE key = 'deposit_percent';
  v_deposit_pct := COALESCE(v_deposit_pct, 50);

  IF p_discount_code IS NOT NULL AND trim(p_discount_code) <> '' THEN
    SELECT * INTO v_discount_row
    FROM public.discount_codes
    WHERE upper(code) = upper(trim(p_discount_code))
      AND active = true
      AND (expires_at IS NULL OR expires_at > timezone('utc', now()))
      AND (usage_limit IS NULL OR used_count < usage_limit)
    FOR UPDATE;
    IF NOT FOUND THEN
      RAISE EXCEPTION 'Invalid or expired discount code';
    END IF;
    v_discount_pct := v_discount_row.percent;
    UPDATE public.discount_codes SET used_count = used_count + 1 WHERE id = v_discount_row.id;
  END IF;

  v_code := 'BCH-' || upper(substr(encode(gen_random_bytes(4), 'hex'), 1, 6));

  INSERT INTO public.orders (
    code, user_id, customer_name, customer_phone, customer_phone_normalized,
    university, faculty, batch_year, design_file_path, address, notes,
    discount_code, discount_percent, status, deposit_percent, paid_status, payment_method
  )
  VALUES (
    v_code, auth.uid(), trim(p_customer_name), trim(p_customer_phone), v_phone_norm,
    trim(COALESCE(p_university, '')), trim(COALESCE(p_faculty, '')), trim(COALESCE(p_batch_year, '')),
    trim(COALESCE(p_design_file_path, '')), trim(COALESCE(p_address, '')), trim(COALESCE(p_notes, '')),
    CASE WHEN v_discount_row.code IS NOT NULL THEN v_discount_row.code ELSE NULL END,
    v_discount_pct, 'new', v_deposit_pct, 'unpaid', 'instapay'
  )
  RETURNING id INTO v_order_id;

  INSERT INTO public.order_items (
    order_id, product_id, variant_id, product_name_snapshot_en, product_name_snapshot_ar,
    qty, size, unit_price_egp
  )
  VALUES (
    v_order_id, v_product.id, p_variant_id, v_product.name_en, v_product.name_ar,
    p_initial_qty, COALESCE(NULLIF(trim(p_initial_size), ''), 'M'), v_unit_price
  );

  INSERT INTO public.size_entries (order_id, name, size, qty)
  VALUES (
    v_order_id, trim(p_customer_name), COALESCE(NULLIF(trim(p_initial_size), ''), 'M'), p_initial_qty
  );

  v_total := public.compute_order_totals(v_order_id);

  RETURN jsonb_build_object(
    'order_id', v_order_id,
    'code', v_code,
    'total_egp', v_total,
    'status', 'new',
    'paid_status', 'unpaid'
  );
END;
$$;

REVOKE ALL ON FUNCTION public.create_bespoke_order(uuid, uuid, text, text, text, text, text, text, text, integer, text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.create_bespoke_order(uuid, uuid, text, text, text, text, text, text, text, integer, text, text, text) TO anon, authenticated;
