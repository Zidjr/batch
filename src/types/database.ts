export type UserRole = "customer" | "admin";

export type ProductStatus = "draft" | "published" | "archived";

export type OrderStatus =
  | "new"
  | "proof_sent"
  | "approved"
  | "in_production"
  | "ready"
  | "delivered"
  | "cancelled";

export type PaidStatus = "unpaid" | "awaiting_verification" | "paid";

export type ProofStatus = "sent" | "approved" | "changes_requested";

export type MessageStatus = "new" | "read" | "replied" | "archived";

export interface Profile {
  id: string;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  slug: string;
  name_en: string;
  name_ar: string;
  description_en: string;
  description_ar: string;
  category: string;
  base_price_egp: number | null;
  compare_at_price_egp: number | null;
  image_paths: string[];
  status: ProductStatus;
  visible: boolean;
  featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariant {
  id: string;
  product_id: string;
  size: string;
  colour: string;
  blank_type: string;
  price_egp: number | null;
  stock: number;
  created_at: string;
  updated_at: string;
}

export interface PriceTier {
  id: string;
  product_id: string;
  min_qty: number;
  price_egp: number;
}

export interface DiscountCode {
  id: string;
  code: string;
  percent: number;
  expires_at: string | null;
  usage_limit: number | null;
  used_count: number;
  active: boolean;
  created_at: string;
}

export interface Order {
  id: string;
  code: string;
  user_id: string | null;
  customer_name: string;
  customer_phone: string;
  customer_phone_normalized: string;
  university: string;
  faculty: string;
  batch_year: string;
  design_file_path: string;
  receipt_file_path: string;
  address: string;
  notes: string;
  discount_code: string | null;
  discount_percent: number;
  status: OrderStatus;
  deposit_percent: number;
  total_egp: number;
  deposit_due_egp: number;
  paid_status: PaidStatus;
  payment_method: "instapay";
  paid_confirmed_at: string | null;
  paid_confirmed_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  variant_id: string | null;
  product_name_snapshot_en: string;
  product_name_snapshot_ar: string;
  qty: number;
  size: string;
  unit_price_egp: number;
}

export interface SizeEntry {
  id: string;
  order_id: string;
  name: string;
  size: string;
  qty: number;
  created_at: string;
}

export interface Proof {
  id: string;
  order_id: string;
  file_path: string;
  status: ProofStatus;
  comment: string;
  customer_comment: string;
  created_at: string;
  decided_at: string | null;
}

export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  text: string;
  status: MessageStatus;
  created_at: string;
}

export interface FaqItem {
  id: string;
  question_en: string;
  question_ar: string;
  answer_en: string;
  answer_ar: string;
  visible: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface GalleryItem {
  id: string;
  image_path: string;
  caption_en: string;
  caption_ar: string;
  batch_label: string;
  visible: boolean;
  sort_order: number;
  created_at: string;
}

export interface SiteSetting<T = Record<string, unknown>> {
  key: string;
  value_json: T;
  is_public: boolean;
  updated_at: string;
}
