-- Batch Stage 2: Row-Level Security, narrow privileges, proof & payment gates, and server-checked RPCs.
-- Zero permissive placeholder policies; admin checks use server-controlled profiles or app_metadata only.

-- 1. Enable RLS on EVERY table in public
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.discount_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.size_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.proofs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gallery_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- 2. Revoke blanket privileges, then grant minimal explicit privileges per role
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

GRANT SELECT ON public.products, public.product_variants, public.price_tiers, public.faqs, public.gallery_items, public.settings TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.products, public.product_variants, public.price_tiers, public.discount_codes, public.orders, public.order_items, public.size_entries, public.proofs, public.messages, public.faqs, public.gallery_items, public.settings TO authenticated;
GRANT SELECT, UPDATE ON public.profiles TO authenticated;

-- 3. Server-verified admin role check (app_metadata or profiles.role ONLY — never user_metadata)
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT
    COALESCE((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin', false)
    OR EXISTS (
      SELECT 1
      FROM public.profiles p
      WHERE p.id = auth.uid()
        AND p.role = 'admin'
    );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_my_admin_status()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
  SELECT auth.uid() IS NOT NULL AND public.is_admin();
$$;

REVOKE ALL ON FUNCTION public.get_my_admin_status() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_admin_status() TO anon, authenticated;

-- 4. Phone normalization helper (Egypt + general digits)
CREATE OR REPLACE FUNCTION public.normalize_egypt_phone(p_phone text)
RETURNS text
LANGUAGE plpgsql
IMMUTABLE
AS $$
DECLARE
  digits text;
BEGIN
  digits := regexp_replace(COALESCE(p_phone, ''), '[^0-9]', '', 'g');
  IF digits LIKE '0020%' THEN
    digits := '0' || substr(digits, 5);
  ELSIF digits LIKE '20%' AND length(digits) = 12 THEN
    digits := '0' || substr(digits, 3);
  END IF;
  RETURN digits;
END;
$$;

-- 5. Auth user profile provisioning & admin safety triggers
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, role)
  VALUES (NEW.id, COALESCE(NEW.email, ''), 'customer')
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

CREATE OR REPLACE FUNCTION public.protect_admin_profile()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF TG_OP = 'UPDATE' THEN
    IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_admin() AND current_setting('role', true) <> 'service_role' THEN
      RAISE EXCEPTION 'Only an administrator or service role may change profile roles' USING ERRCODE = '42501';
    END IF;
    IF OLD.role = 'admin' AND NEW.role <> 'admin' THEN
      IF (SELECT count(*) FROM public.profiles WHERE role = 'admin' AND id <> OLD.id) = 0 THEN
        RAISE EXCEPTION 'Cannot remove the last admin account' USING ERRCODE = '42501';
      END IF;
    END IF;
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    IF OLD.role = 'admin' AND (SELECT count(*) FROM public.profiles WHERE role = 'admin' AND id <> OLD.id) = 0 THEN
      RAISE EXCEPTION 'Cannot delete the last admin account' USING ERRCODE = '42501';
    END IF;
    RETURN OLD;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_protect_admin_profile
  BEFORE UPDATE OR DELETE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.protect_admin_profile();

-- 6. Hard DB triggers for Approval Gate & InstaPay Payment Verification Gate
CREATE OR REPLACE FUNCTION public.enforce_proof_approval_gate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NEW.status IN ('in_production', 'ready', 'delivered')
     AND NEW.status IS DISTINCT FROM OLD.status THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.proofs pr
      WHERE pr.order_id = NEW.id
        AND pr.status = 'approved'
    ) THEN
      RAISE EXCEPTION 'Approval gate: order cannot enter production or delivery without an approved design proof'
        USING ERRCODE = '42501';
    END IF;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_proof_approval_gate
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_proof_approval_gate();

CREATE OR REPLACE FUNCTION public.enforce_payment_verification_gate()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
BEGIN
  IF NEW.payment_method IS DISTINCT FROM 'instapay' THEN
    RAISE EXCEPTION 'Only InstaPay payment method is allowed' USING ERRCODE = '42501';
  END IF;

  IF NEW.paid_status = 'paid' THEN
    IF TG_OP = 'INSERT' OR NEW.paid_status IS DISTINCT FROM OLD.paid_status THEN
      IF NOT public.is_admin() AND current_setting('role', true) <> 'service_role' THEN
        RAISE EXCEPTION 'Only an administrator may confirm an order as paid'
          USING ERRCODE = '42501';
      END IF;
      NEW.paid_confirmed_at := COALESCE(NEW.paid_confirmed_at, timezone('utc', now()));
      NEW.paid_confirmed_by := COALESCE(NEW.paid_confirmed_by, auth.uid());
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_enforce_payment_verification_gate
  BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_payment_verification_gate();

-- 7. Explicit RLS policies on every table (NO using (true), NO with check (true))

-- profiles
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING (auth.uid() = id OR public.is_admin());

CREATE POLICY "profiles_update_admin_only"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- products
CREATE POLICY "products_public_select_published"
  ON public.products FOR SELECT
  TO anon, authenticated
  USING ((visible = true AND status = 'published') OR public.is_admin());

CREATE POLICY "products_admin_insert"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "products_admin_update"
  ON public.products FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "products_admin_delete"
  ON public.products FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- product_variants
CREATE POLICY "variants_public_select_published"
  ON public.product_variants FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.visible = true AND p.status = 'published'
    )
  );

CREATE POLICY "variants_admin_insert"
  ON public.product_variants FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "variants_admin_update"
  ON public.product_variants FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "variants_admin_delete"
  ON public.product_variants FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- price_tiers
CREATE POLICY "price_tiers_public_select_published"
  ON public.price_tiers FOR SELECT
  TO anon, authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.products p
      WHERE p.id = product_id AND p.visible = true AND p.status = 'published'
    )
  );

CREATE POLICY "price_tiers_admin_insert"
  ON public.price_tiers FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "price_tiers_admin_update"
  ON public.price_tiers FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "price_tiers_admin_delete"
  ON public.price_tiers FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- discount_codes (admin only; validated server-side inside order RPC)
CREATE POLICY "discount_codes_admin_select"
  ON public.discount_codes FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "discount_codes_admin_insert"
  ON public.discount_codes FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "discount_codes_admin_update"
  ON public.discount_codes FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "discount_codes_admin_delete"
  ON public.discount_codes FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- orders (owner user_id or admin; anonymous/phone lookups go strictly through server-checked RPCs)
CREATE POLICY "orders_select_owner_or_admin"
  ON public.orders FOR SELECT
  TO authenticated
  USING (public.is_admin() OR (user_id IS NOT NULL AND user_id = auth.uid()));

CREATE POLICY "orders_admin_insert"
  ON public.orders FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "orders_admin_update"
  ON public.orders FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "orders_admin_delete"
  ON public.orders FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- order_items
CREATE POLICY "order_items_select_owner_or_admin"
  ON public.order_items FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id IS NOT NULL AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "order_items_admin_insert"
  ON public.order_items FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "order_items_admin_update"
  ON public.order_items FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "order_items_admin_delete"
  ON public.order_items FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- size_entries
CREATE POLICY "size_entries_select_owner_or_admin"
  ON public.size_entries FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id IS NOT NULL AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "size_entries_admin_insert"
  ON public.size_entries FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "size_entries_admin_update"
  ON public.size_entries FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "size_entries_admin_delete"
  ON public.size_entries FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- proofs
CREATE POLICY "proofs_select_owner_or_admin"
  ON public.proofs FOR SELECT
  TO authenticated
  USING (
    public.is_admin()
    OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.user_id IS NOT NULL AND o.user_id = auth.uid()
    )
  );

CREATE POLICY "proofs_admin_insert"
  ON public.proofs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "proofs_admin_update"
  ON public.proofs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "proofs_admin_delete"
  ON public.proofs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- messages (admin read/manage; public submission via submit_contact_message RPC)
CREATE POLICY "messages_admin_select"
  ON public.messages FOR SELECT
  TO authenticated
  USING (public.is_admin());

CREATE POLICY "messages_admin_insert"
  ON public.messages FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "messages_admin_update"
  ON public.messages FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "messages_admin_delete"
  ON public.messages FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- faqs
CREATE POLICY "faqs_public_select_visible"
  ON public.faqs FOR SELECT
  TO anon, authenticated
  USING (visible = true OR public.is_admin());

CREATE POLICY "faqs_admin_insert"
  ON public.faqs FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "faqs_admin_update"
  ON public.faqs FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "faqs_admin_delete"
  ON public.faqs FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- gallery_items
CREATE POLICY "gallery_public_select_visible"
  ON public.gallery_items FOR SELECT
  TO anon, authenticated
  USING (visible = true OR public.is_admin());

CREATE POLICY "gallery_admin_insert"
  ON public.gallery_items FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "gallery_admin_update"
  ON public.gallery_items FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "gallery_admin_delete"
  ON public.gallery_items FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- settings
CREATE POLICY "settings_public_select_flag"
  ON public.settings FOR SELECT
  TO anon, authenticated
  USING (is_public = true OR public.is_admin());

CREATE POLICY "settings_admin_insert"
  ON public.settings FOR INSERT
  TO authenticated
  WITH CHECK (public.is_admin());

CREATE POLICY "settings_admin_update"
  ON public.settings FOR UPDATE
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());

CREATE POLICY "settings_admin_delete"
  ON public.settings FOR DELETE
  TO authenticated
  USING (public.is_admin());

-- 8. Server-checked RPCs for bespoke ordering, size collection, tracking, InstaPay receipts, proof decisions & admin transitions

CREATE OR REPLACE FUNCTION public.compute_order_totals(p_order_id uuid)
RETURNS numeric
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_total_qty integer;
  v_subtotal numeric(12, 2);
  v_total numeric(12, 2);
  v_deposit numeric(12, 2);
  v_item record;
  v_tier_price numeric(10, 2);
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE id = p_order_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  SELECT COALESCE(SUM(qty), 0) INTO v_total_qty FROM public.size_entries WHERE order_id = p_order_id;
  IF v_total_qty = 0 THEN
    SELECT COALESCE(SUM(qty), 0) INTO v_total_qty FROM public.order_items WHERE order_id = p_order_id;
  END IF;

  v_subtotal := 0;
  FOR v_item IN
    SELECT oi.id, oi.product_id, oi.variant_id, oi.qty,
           COALESCE(pv.price_egp, p.base_price_egp, oi.unit_price_egp) AS fallback_price
    FROM public.order_items oi
    LEFT JOIN public.product_variants pv ON pv.id = oi.variant_id
    LEFT JOIN public.products p ON p.id = oi.product_id
    WHERE oi.order_id = p_order_id
  LOOP
    v_tier_price := NULL;
    IF v_item.product_id IS NOT NULL AND v_total_qty > 0 THEN
      SELECT pt.price_egp INTO v_tier_price
      FROM public.price_tiers pt
      WHERE pt.product_id = v_item.product_id
        AND pt.min_qty <= v_total_qty
      ORDER BY pt.min_qty DESC
      LIMIT 1;
    END IF;

    UPDATE public.order_items
    SET unit_price_egp = COALESCE(v_tier_price, v_item.fallback_price),
        qty = GREATEST(COALESCE(v_total_qty, v_item.qty), 1)
    WHERE id = v_item.id;

    v_subtotal := v_subtotal + (COALESCE(v_tier_price, v_item.fallback_price) * GREATEST(COALESCE(v_total_qty, v_item.qty), 1));
  END LOOP;

  v_total := round(v_subtotal * (1 - (COALESCE(v_order.discount_percent, 0) / 100.0)), 2);
  v_deposit := round(v_total * (COALESCE(v_order.deposit_percent, 50) / 100.0), 2);

  UPDATE public.orders
  SET total_egp = v_total,
      deposit_due_egp = v_deposit
  WHERE id = p_order_id;

  RETURN v_total;
END;
$$;

REVOKE ALL ON FUNCTION public.compute_order_totals(uuid) FROM PUBLIC;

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
    v_unit_price := v_variant.price_egp;
  ELSE
    v_unit_price := v_product.base_price_egp;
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

CREATE OR REPLACE FUNCTION public.get_order_by_code_and_phone(p_code text, p_phone text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_phone_norm text;
  v_items jsonb;
  v_sizes jsonb;
  v_proofs jsonb;
BEGIN
  v_phone_norm := public.normalize_egypt_phone(p_phone);
  SELECT * INTO v_order
  FROM public.orders
  WHERE upper(code) = upper(trim(COALESCE(p_code, '')))
    AND customer_phone_normalized = v_phone_norm;

  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT COALESCE(jsonb_agg(to_jsonb(oi)), '[]'::jsonb) INTO v_items
  FROM public.order_items oi WHERE oi.order_id = v_order.id;

  SELECT COALESCE(jsonb_agg(to_jsonb(se) ORDER BY se.created_at ASC), '[]'::jsonb) INTO v_sizes
  FROM public.size_entries se WHERE se.order_id = v_order.id;

  SELECT COALESCE(jsonb_agg(to_jsonb(pr) ORDER BY pr.created_at DESC), '[]'::jsonb) INTO v_proofs
  FROM public.proofs pr WHERE pr.order_id = v_order.id;

  RETURN jsonb_build_object(
    'order', to_jsonb(v_order),
    'items', v_items,
    'size_entries', v_sizes,
    'proofs', v_proofs
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_order_by_code_and_phone(text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_order_by_code_and_phone(text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_order_size_sheet(p_code text)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_sizes jsonb;
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE upper(code) = upper(trim(COALESCE(p_code, '')));
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;

  SELECT COALESCE(jsonb_agg(jsonb_build_object(
    'id', se.id,
    'name', se.name,
    'size', se.size,
    'qty', se.qty,
    'created_at', se.created_at
  ) ORDER BY se.created_at ASC), '[]'::jsonb)
  INTO v_sizes
  FROM public.size_entries se
  WHERE se.order_id = v_order.id;

  RETURN jsonb_build_object(
    'code', v_order.code,
    'university', v_order.university,
    'faculty', v_order.faculty,
    'batch_year', v_order.batch_year,
    'total_egp', v_order.total_egp,
    'size_entries', v_sizes
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_order_size_sheet(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_order_size_sheet(text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.add_size_entry_by_code(
  p_code text,
  p_name text,
  p_size text,
  p_qty integer
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_entry_id uuid;
  v_total numeric(12, 2);
BEGIN
  SELECT * INTO v_order FROM public.orders WHERE upper(code) = upper(trim(COALESCE(p_code, '')));
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;
  IF v_order.status IN ('in_production', 'ready', 'delivered', 'cancelled') THEN
    RAISE EXCEPTION 'Order is locked for size changes';
  END IF;
  IF length(trim(COALESCE(p_name, ''))) < 1 OR length(trim(COALESCE(p_size, ''))) < 1 OR COALESCE(p_qty, 0) < 1 THEN
    RAISE EXCEPTION 'Valid name, size, and quantity are required';
  END IF;

  INSERT INTO public.size_entries (order_id, name, size, qty)
  VALUES (v_order.id, trim(p_name), upper(trim(p_size)), p_qty)
  RETURNING id INTO v_entry_id;

  v_total := public.compute_order_totals(v_order.id);

  RETURN jsonb_build_object(
    'entry_id', v_entry_id,
    'total_egp', v_total
  );
END;
$$;

REVOKE ALL ON FUNCTION public.add_size_entry_by_code(text, text, text, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.add_size_entry_by_code(text, text, text, integer) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.attach_payment_receipt(
  p_code text,
  p_phone text,
  p_receipt_path text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_phone_norm text;
BEGIN
  v_phone_norm := public.normalize_egypt_phone(p_phone);
  SELECT * INTO v_order
  FROM public.orders
  WHERE upper(code) = upper(trim(COALESCE(p_code, '')))
    AND customer_phone_normalized = v_phone_norm
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found or phone mismatch' USING ERRCODE = '42501';
  END IF;
  IF length(trim(COALESCE(p_receipt_path, ''))) < 3 THEN
    RAISE EXCEPTION 'Valid receipt path required';
  END IF;

  -- Receipt upload NEVER marks paid; it stays awaiting_verification until admin confirms.
  UPDATE public.orders
  SET receipt_file_path = trim(p_receipt_path),
      paid_status = CASE WHEN paid_status = 'paid' THEN 'paid' ELSE 'awaiting_verification' END
  WHERE id = v_order.id
  RETURNING * INTO v_order;

  RETURN jsonb_build_object(
    'code', v_order.code,
    'paid_status', v_order.paid_status,
    'receipt_file_path', v_order.receipt_file_path
  );
END;
$$;

REVOKE ALL ON FUNCTION public.attach_payment_receipt(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.attach_payment_receipt(text, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.submit_proof_decision(
  p_code text,
  p_phone text,
  p_proof_id uuid,
  p_decision text,
  p_comment text DEFAULT ''
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
  v_phone_norm text;
  v_proof public.proofs%ROWTYPE;
  v_next_order_status text;
BEGIN
  IF p_decision NOT IN ('approved', 'changes_requested') THEN
    RAISE EXCEPTION 'Invalid proof decision';
  END IF;

  v_phone_norm := public.normalize_egypt_phone(p_phone);
  SELECT * INTO v_order
  FROM public.orders
  WHERE upper(code) = upper(trim(COALESCE(p_code, '')))
    AND customer_phone_normalized = v_phone_norm
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Forbidden: order code and phone do not match' USING ERRCODE = '42501';
  END IF;

  SELECT * INTO v_proof
  FROM public.proofs
  WHERE id = p_proof_id AND order_id = v_order.id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Proof not found for this order' USING ERRCODE = '42501';
  END IF;

  UPDATE public.proofs
  SET status = p_decision,
      customer_comment = trim(COALESCE(p_comment, '')),
      decided_at = timezone('utc', now())
  WHERE id = v_proof.id;

  v_next_order_status := CASE WHEN p_decision = 'approved' THEN 'approved' ELSE 'new' END;

  UPDATE public.orders
  SET status = v_next_order_status
  WHERE id = v_order.id;

  RETURN jsonb_build_object(
    'order_id', v_order.id,
    'proof_status', p_decision,
    'order_status', v_next_order_status
  );
END;
$$;

REVOKE ALL ON FUNCTION public.submit_proof_decision(text, text, uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_proof_decision(text, text, uuid, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.submit_contact_message(
  p_name text,
  p_phone text,
  p_text text
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_id uuid;
BEGIN
  IF length(trim(COALESCE(p_name, ''))) < 1 OR length(trim(COALESCE(p_phone, ''))) < 5 OR length(trim(COALESCE(p_text, ''))) < 2 THEN
    RAISE EXCEPTION 'Name, phone, and message are required';
  END IF;

  INSERT INTO public.messages (name, phone, text, status)
  VALUES (trim(p_name), trim(p_phone), trim(p_text), 'new')
  RETURNING id INTO v_id;

  RETURN v_id;
END;
$$;

REVOKE ALL ON FUNCTION public.submit_contact_message(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_contact_message(text, text, text) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_transition_order_status(
  p_order_id uuid,
  p_next_status text
)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.orders
  SET status = p_next_status
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  RETURN v_order;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_transition_order_status(uuid, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_transition_order_status(uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_confirm_payment(p_order_id uuid)
RETURNS public.orders
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_order public.orders%ROWTYPE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required' USING ERRCODE = '42501';
  END IF;

  UPDATE public.orders
  SET paid_status = 'paid',
      paid_confirmed_at = timezone('utc', now()),
      paid_confirmed_by = auth.uid()
  WHERE id = p_order_id
  RETURNING * INTO v_order;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  RETURN v_order;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_confirm_payment(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_confirm_payment(uuid) TO authenticated;
