-- Batch Stage 7: Server-side proof publishing & double-layer approval gate RPCs.
-- Works alongside trg_enforce_proof_approval_gate on public.orders.

CREATE OR REPLACE FUNCTION public.admin_publish_proof(
  p_order_id uuid,
  p_file_path text,
  p_comment text DEFAULT ''
)
RETURNS public.proofs
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, auth
AS $$
DECLARE
  v_proof public.proofs%ROWTYPE;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Forbidden: admin role required' USING ERRCODE = '42501';
  END IF;

  IF length(trim(COALESCE(p_file_path, ''))) < 3 THEN
    RAISE EXCEPTION 'Valid proof file path is required';
  END IF;

  INSERT INTO public.proofs (order_id, file_path, status, comment)
  VALUES (p_order_id, trim(p_file_path), 'sent', trim(COALESCE(p_comment, '')))
  RETURNING * INTO v_proof;

  UPDATE public.orders
  SET status = 'proof_sent'
  WHERE id = p_order_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Order not found';
  END IF;

  RETURN v_proof;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_publish_proof(uuid, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_publish_proof(uuid, text, text) TO authenticated;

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

  IF p_next_status IN ('in_production', 'ready', 'delivered') THEN
    IF NOT EXISTS (
      SELECT 1
      FROM public.proofs pr
      WHERE pr.order_id = p_order_id
        AND pr.status = 'approved'
    ) THEN
      RAISE EXCEPTION 'Approval gate: order cannot enter production or delivery without an approved design proof'
        USING ERRCODE = '42501';
    END IF;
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
