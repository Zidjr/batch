-- Batch Stage 2: Private storage buckets (design-proofs and payment-receipts).
-- Both buckets MUST remain private (public = false). Zero public buckets.

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'design-proofs',
    'design-proofs',
    false,
    15728640,
    ARRAY['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml', 'application/pdf']
  ),
  (
    'payment-receipts',
    'payment-receipts',
    false,
    10485760,
    ARRAY['image/png', 'image/jpeg', 'image/webp']
  )
ON CONFLICT (id) DO UPDATE SET
  public = false,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Admins: full read/write on both private buckets
CREATE POLICY "design_proofs_admin_all"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'design-proofs' AND public.is_admin())
  WITH CHECK (bucket_id = 'design-proofs' AND public.is_admin());

CREATE POLICY "payment_receipts_admin_all"
  ON storage.objects FOR ALL
  TO authenticated
  USING (bucket_id = 'payment-receipts' AND public.is_admin())
  WITH CHECK (bucket_id = 'payment-receipts' AND public.is_admin());

-- Customers: upload ONLY into scoped per-order folder prefixes (never global listing or anon read)
CREATE POLICY "design_proofs_customer_scoped_insert"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'design-proofs'
    AND (
      name ~ '^orders/BCH-[A-Z0-9]{6}/design/'
      OR name ~ '^orders/draft-[a-z0-9-]+/design/'
    )
  );

CREATE POLICY "payment_receipts_customer_scoped_insert"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    bucket_id = 'payment-receipts'
    AND name ~ '^orders/BCH-[A-Z0-9]{6}/receipt/'
  );
