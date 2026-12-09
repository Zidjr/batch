-- Batch: Admin-managed public storefront media bucket (past batches & product photos)
-- and owner WhatsApp number default (+20 122 269 6632).
-- Customer design-proofs and payment-receipts remain strictly private (0003_storage_buckets.sql).

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'batch-media',
  'batch-media',
  true,
  10485760,
  ARRAY['image/png', 'image/jpeg', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Public read-only access for published storefront batch/product showcase photos
DROP POLICY IF EXISTS "batch_media_public_select" ON storage.objects;
CREATE POLICY "batch_media_public_select"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'batch-media');

-- Strict admin-only upload, update, and delete
DROP POLICY IF EXISTS "batch_media_admin_insert" ON storage.objects;
CREATE POLICY "batch_media_admin_insert"
  ON storage.objects FOR INSERT
  TO authenticated
  WITH CHECK (bucket_id = 'batch-media' AND public.is_admin());

DROP POLICY IF EXISTS "batch_media_admin_update" ON storage.objects;
CREATE POLICY "batch_media_admin_update"
  ON storage.objects FOR UPDATE
  TO authenticated
  USING (bucket_id = 'batch-media' AND public.is_admin())
  WITH CHECK (bucket_id = 'batch-media' AND public.is_admin());

DROP POLICY IF EXISTS "batch_media_admin_delete" ON storage.objects;
CREATE POLICY "batch_media_admin_delete"
  ON storage.objects FOR DELETE
  TO authenticated
  USING (bucket_id = 'batch-media' AND public.is_admin());

-- Set business owner's WhatsApp number if currently unset
INSERT INTO public.settings (key, value_json, is_public)
VALUES ('whatsapp_number', '{"number": "+20 122 269 6632"}'::jsonb, true)
ON CONFLICT (key) DO UPDATE
SET value_json = CASE
  WHEN COALESCE(public.settings.value_json->>'number', '') = ''
    THEN '{"number": "+20 122 269 6632"}'::jsonb
  ELSE public.settings.value_json
END;
