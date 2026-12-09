-- Batch Stage 2: Core relational schema
-- Enforces EGP numeric pricing, InstaPay-only payment method, and order history preservation.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = timezone('utc', now());
  RETURN NEW;
END;
$$;

-- 1. profiles (server-controlled role; never editable by end users)
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL DEFAULT '',
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER set_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 2. products
CREATE TABLE public.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name_en text NOT NULL,
  name_ar text NOT NULL,
  description_en text NOT NULL DEFAULT '',
  description_ar text NOT NULL DEFAULT '',
  category text NOT NULL DEFAULT 'apparel',
  base_price_egp numeric(10, 2) NOT NULL CHECK (base_price_egp > 0),
  compare_at_price_egp numeric(10, 2) CHECK (compare_at_price_egp IS NULL OR compare_at_price_egp > 0),
  image_paths text[] NOT NULL DEFAULT '{}'::text[],
  status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published', 'archived')),
  visible boolean NOT NULL DEFAULT false,
  featured boolean NOT NULL DEFAULT false,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER set_products_updated_at
  BEFORE UPDATE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 3. product_variants
CREATE TABLE public.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  size text NOT NULL,
  colour text NOT NULL,
  blank_type text NOT NULL DEFAULT 'standard',
  price_egp numeric(10, 2) NOT NULL CHECK (price_egp > 0),
  stock integer NOT NULL DEFAULT 0 CHECK (stock >= 0),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  UNIQUE (product_id, size, colour, blank_type)
);

CREATE INDEX idx_product_variants_product_id ON public.product_variants(product_id);

CREATE TRIGGER set_product_variants_updated_at
  BEFORE UPDATE ON public.product_variants
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 4. price_tiers (tiered quantity pricing computed server-side)
CREATE TABLE public.price_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  min_qty integer NOT NULL CHECK (min_qty >= 1),
  price_egp numeric(10, 2) NOT NULL CHECK (price_egp > 0),
  UNIQUE (product_id, min_qty)
);

CREATE INDEX idx_price_tiers_product_id ON public.price_tiers(product_id);

-- 5. discount_codes
CREATE TABLE public.discount_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  percent numeric(5, 2) NOT NULL CHECK (percent > 0 AND percent <= 100),
  expires_at timestamptz,
  usage_limit integer CHECK (usage_limit IS NULL OR usage_limit >= 1),
  used_count integer NOT NULL DEFAULT 0 CHECK (used_count >= 0),
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 6. orders
CREATE TABLE public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  customer_phone text NOT NULL,
  customer_phone_normalized text NOT NULL,
  university text NOT NULL DEFAULT '',
  faculty text NOT NULL DEFAULT '',
  batch_year text NOT NULL DEFAULT '',
  design_file_path text NOT NULL DEFAULT '',
  receipt_file_path text NOT NULL DEFAULT '',
  address text NOT NULL DEFAULT '',
  notes text NOT NULL DEFAULT '',
  discount_code text REFERENCES public.discount_codes(code) ON DELETE SET NULL,
  discount_percent numeric(5, 2) NOT NULL DEFAULT 0 CHECK (discount_percent >= 0 AND discount_percent <= 100),
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'proof_sent', 'approved', 'in_production', 'ready', 'delivered', 'cancelled')),
  deposit_percent numeric(5, 2) NOT NULL DEFAULT 50 CHECK (deposit_percent >= 0 AND deposit_percent <= 100),
  total_egp numeric(12, 2) NOT NULL DEFAULT 0 CHECK (total_egp >= 0),
  deposit_due_egp numeric(12, 2) NOT NULL DEFAULT 0 CHECK (deposit_due_egp >= 0),
  paid_status text NOT NULL DEFAULT 'unpaid' CHECK (paid_status IN ('unpaid', 'awaiting_verification', 'paid')),
  payment_method text NOT NULL DEFAULT 'instapay' CHECK (payment_method = 'instapay'),
  paid_confirmed_at timestamptz,
  paid_confirmed_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_orders_code ON public.orders(code);
CREATE INDEX idx_orders_status ON public.orders(status);

CREATE TRIGGER set_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 7. order_items (ON DELETE SET NULL keeps order history when a product is deleted)
CREATE TABLE public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id uuid REFERENCES public.products(id) ON DELETE SET NULL,
  variant_id uuid REFERENCES public.product_variants(id) ON DELETE SET NULL,
  product_name_snapshot_en text NOT NULL DEFAULT '',
  product_name_snapshot_ar text NOT NULL DEFAULT '',
  qty integer NOT NULL CHECK (qty >= 1),
  size text NOT NULL,
  unit_price_egp numeric(10, 2) NOT NULL CHECK (unit_price_egp >= 0)
);

CREATE INDEX idx_order_items_order_id ON public.order_items(order_id);

-- 8. size_entries (classmates add sizes by order code)
CREATE TABLE public.size_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  name text NOT NULL,
  size text NOT NULL,
  qty integer NOT NULL DEFAULT 1 CHECK (qty >= 1),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE INDEX idx_size_entries_order_id ON public.size_entries(order_id);

-- 9. proofs (design proof approval gate)
CREATE TABLE public.proofs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  status text NOT NULL DEFAULT 'sent' CHECK (status IN ('sent', 'approved', 'changes_requested')),
  comment text NOT NULL DEFAULT '',
  customer_comment text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  decided_at timestamptz
);

CREATE INDEX idx_proofs_order_id ON public.proofs(order_id);

-- 10. messages (contact / start-your-batch inbox)
CREATE TABLE public.messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  text text NOT NULL,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'read', 'replied', 'archived')),
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 11. faqs (bilingual EN/AR)
CREATE TABLE public.faqs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question_en text NOT NULL,
  question_ar text NOT NULL,
  answer_en text NOT NULL,
  answer_ar text NOT NULL,
  visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now()),
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER set_faqs_updated_at
  BEFORE UPDATE ON public.faqs
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- 12. gallery_items (bilingual EN/AR, starts empty)
CREATE TABLE public.gallery_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_path text NOT NULL,
  caption_en text NOT NULL DEFAULT '',
  caption_ar text NOT NULL DEFAULT '',
  batch_label text NOT NULL DEFAULT '',
  visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

-- 13. settings (WhatsApp, InstaPay number/QR, deposit %, production days, store open/closed, announcement)
CREATE TABLE public.settings (
  key text PRIMARY KEY,
  value_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  is_public boolean NOT NULL DEFAULT false,
  updated_at timestamptz NOT NULL DEFAULT timezone('utc', now())
);

CREATE TRIGGER set_settings_updated_at
  BEFORE UPDATE ON public.settings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();
