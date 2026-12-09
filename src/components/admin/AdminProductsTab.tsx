"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  createAdminProduct,
  createDiscountCode,
  deleteAdminProduct,
  deletePriceTier,
  fetchAdminProducts,
  fetchAllPriceTiers,
  fetchDiscountCodes,
  toggleDiscountCode,
  updateAdminProduct,
  upsertPriceTier,
} from "@/lib/supabase/admin-crud";
import type {
  DiscountCode,
  PriceTier,
  Product,
  ProductStatus,
} from "@/types/database";

export function AdminProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [tiers, setTiers] = useState<PriceTier[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [error, setError] = useState<string | null>(null);

  // New product form
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [category, setCategory] = useState("hoodies");
  const [price, setPrice] = useState("750");
  const [imagePath, setImagePath] = useState("");
  const [status, setStatus] = useState<ProductStatus>("published");
  const [visible, setVisible] = useState(true);
  const [featured, setFeatured] = useState(false);

  // Inline edits & two-step delete
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Price tier form
  const [tierProductId, setTierProductId] = useState("");
  const [tierMinQty, setTierMinQty] = useState("12");
  const [tierPrice, setTierPrice] = useState("500");

  // Discount code form
  const [dcCode, setDcCode] = useState("");
  const [dcPercent, setDcPercent] = useState("10");
  const [dcLimit, setDcLimit] = useState("50");

  const loadAll = useCallback(async () => {
    const [pRes, tRes, dRes] = await Promise.all([
      fetchAdminProducts(),
      fetchAllPriceTiers(),
      fetchDiscountCodes(),
    ]);
    if (pRes.error) setError(pRes.error);
    setProducts(pRes.data);
    setTiers(tRes.data);
    setDiscounts(dRes.data);

    const map: Record<string, string> = {};
    for (const p of pRes.data) {
      map[p.id] = p.base_price_egp !== null ? String(p.base_price_egp) : "";
    }
    setPriceEdits(map);
    if (pRes.data.length > 0 && !tierProductId) {
      setTierProductId(pRes.data[0].id);
    }
  }, [tierProductId]);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadAll();
    });
  }, [loadAll]);

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const parsedPrice = price.trim() ? Number(price) : null;
    const res = await createAdminProduct({
      slug: slug.trim().toLowerCase(),
      name_en: nameEn.trim(),
      name_ar: nameAr.trim(),
      description_en: descEn.trim(),
      description_ar: descAr.trim(),
      category: category.trim(),
      base_price_egp: parsedPrice,
      image_paths: imagePath.trim() ? [imagePath.trim()] : [],
      status,
      visible,
      featured,
      sort_order: products.length + 1,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setSlug("");
    setNameEn("");
    setNameAr("");
    setDescEn("");
    setDescAr("");
    setImagePath("");
    await loadAll();
  }

  async function handleSaveProductPrice(product: Product) {
    setError(null);
    const raw = (priceEdits[product.id] ?? "").trim();
    const nextPrice = raw === "" ? null : Number(raw);
    if (nextPrice !== null && !(nextPrice > 0)) {
      setError("Price must be positive or left blank (TBC).");
      return;
    }
    const res = await updateAdminProduct(product.id, {
      base_price_egp: nextPrice,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  async function handleConfirmDelete(id: string) {
    setError(null);
    const res = await deleteAdminProduct(id);
    setConfirmDeleteId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  async function handleAddTier(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!tierProductId) return;
    const res = await upsertPriceTier(
      tierProductId,
      Number(tierMinQty),
      Number(tierPrice)
    );
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadAll();
  }

  async function handleAddDiscount(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await createDiscountCode({
      code: dcCode,
      percent: Number(dcPercent),
      expires_at: null,
      usage_limit: dcLimit ? Number(dcLimit) : null,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setDcCode("");
    await loadAll();
  }

  return (
    <section className="space-y-10">
      {error && (
        <p role="alert" className="text-xs text-brick-red">
          {error}
        </p>
      )}

      {/* Create Product */}
      <form
        data-testid="new-product-form"
        onSubmit={handleCreateProduct}
        className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4"
      >
        <h2 className="text-xl text-carbon uppercase">Add Product</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            placeholder="Slug (e.g. senior-zip-hoodie)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            required
            placeholder="Name (English)"
            value={nameEn}
            onChange={(e) => setNameEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            required
            placeholder="Name (Arabic)"
            value={nameAr}
            onChange={(e) => setNameAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Description (English)"
            value={descEn}
            onChange={(e) => setDescEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Description (Arabic)"
            value={descAr}
            onChange={(e) => setDescAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="number"
            min={1}
            placeholder="Base Price (EGP)"
            title="Leave blank if price is still TBC"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Category (e.g. hoodies)"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Image path (optional)"
            value={imagePath}
            onChange={(e) => setImagePath(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value as ProductStatus)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
            />
            Visible in Shop
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
            />
            Featured
          </label>
          <button
            type="submit"
            className="px-6 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
          >
            Create Product
          </button>
        </div>
      </form>

      {/* Product List */}
      <div className="space-y-3">
        <h2 className="text-xl text-carbon uppercase">Catalogue Products</h2>
        {products.map((p) => (
          <div
            key={p.id}
            data-testid={`admin-product-${p.slug}`}
            className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          >
            <div>
              <p className="text-base text-carbon uppercase">
                {p.name_en} · {p.name_ar}
              </p>
              <p className="text-xs text-press-black/75">
                {p.slug} · {p.status} · {p.visible ? "Visible" : "Hidden"} ·{" "}
                {p.base_price_egp !== null
                  ? `LE ${p.base_price_egp}`
                  : "Price TBC"}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <input
                type="number"
                data-testid={`edit-price-${p.slug}`}
                placeholder="TBC"
                value={
                  priceEdits[p.id] ??
                  (p.base_price_egp !== null ? String(p.base_price_egp) : "")
                }
                onChange={(e) =>
                  setPriceEdits((prev) => ({ ...prev, [p.id]: e.target.value }))
                }
                className="w-24 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
              />
              <button
                type="button"
                data-testid={`save-product-${p.slug}`}
                onClick={() => handleSaveProductPrice(p)}
                className="px-4 py-1.5 rounded-[100px] border border-carbon text-carbon bg-cream-white text-xs uppercase cursor-pointer"
              >
                Save
              </button>
              <button
                type="button"
                onClick={async () => {
                  await updateAdminProduct(p.id, { visible: !p.visible });
                  await loadAll();
                }}
                className="px-3.5 py-1.5 rounded-[100px] border border-carbon/25 text-xs uppercase bg-cream-white cursor-pointer"
              >
                {p.visible ? "Hide" : "Show"}
              </button>

              {confirmDeleteId === p.id ? (
                <button
                  type="button"
                  data-testid={`confirm-delete-product-${p.slug}`}
                  onClick={() => handleConfirmDelete(p.id)}
                  className="px-4 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer"
                >
                  Confirm Delete
                </button>
              ) : (
                <button
                  type="button"
                  data-testid={`delete-product-${p.slug}`}
                  onClick={() => setConfirmDeleteId(p.id)}
                  className="px-3.5 py-1.5 rounded-[100px] border border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer"
                >
                  Delete
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Tiered Pricing & Discount Codes */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 space-y-4">
          <h3 className="text-lg text-carbon uppercase">
            Tiered Quantity Pricing
          </h3>
          <form onSubmit={handleAddTier} className="flex flex-wrap gap-2">
            <select
              value={tierProductId}
              onChange={(e) => setTierProductId(e.target.value)}
              className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name_en}
                </option>
              ))}
            </select>
            <input
              type="number"
              min={1}
              placeholder="Min Qty"
              value={tierMinQty}
              onChange={(e) => setTierMinQty(e.target.value)}
              className="w-20 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
            <input
              type="number"
              min={1}
              placeholder="EGP"
              value={tierPrice}
              onChange={(e) => setTierPrice(e.target.value)}
              className="w-24 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-[100px] border border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer"
            >
              Save Tier
            </button>
          </form>

          <ul className="space-y-1.5 text-xs">
            {tiers.map((t) => (
              <li
                key={t.id}
                className="flex items-center justify-between bg-cream-white rounded-[6px] border border-carbon/10 px-3 py-2"
              >
                <span>
                  Min {t.min_qty} pcs → LE {t.price_egp}
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await deletePriceTier(t.id);
                    await loadAll();
                  }}
                  className="text-brick-red uppercase cursor-pointer"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 space-y-4">
          <h3 className="text-lg text-carbon uppercase">Discount Codes</h3>
          <form onSubmit={handleAddDiscount} className="flex flex-wrap gap-2">
            <input
              type="text"
              required
              data-testid="new-discount-code"
              placeholder="Code (e.g. GRAD10)"
              value={dcCode}
              onChange={(e) => setDcCode(e.target.value.toUpperCase())}
              className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs uppercase"
            />
            <input
              type="number"
              min={1}
              max={100}
              required
              placeholder="% off"
              value={dcPercent}
              onChange={(e) => setDcPercent(e.target.value)}
              className="w-20 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
            <input
              type="number"
              min={1}
              placeholder="Limit"
              value={dcLimit}
              onChange={(e) => setDcLimit(e.target.value)}
              className="w-20 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
            <button
              type="submit"
              data-testid="create-discount-btn"
              className="px-4 py-1.5 rounded-[100px] border border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer"
            >
              Create Code
            </button>
          </form>

          <ul className="space-y-1.5 text-xs">
            {discounts.map((d) => (
              <li
                key={d.id}
                className="flex items-center justify-between bg-cream-white rounded-[6px] border border-carbon/10 px-3 py-2"
              >
                <span>
                  {d.code} ({d.percent}% off · used {d.used_count}
                  {d.usage_limit ? `/${d.usage_limit}` : ""})
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleDiscountCode(d.id, !d.active);
                    await loadAll();
                  }}
                  className="text-carbon uppercase cursor-pointer"
                >
                  {d.active ? "Active" : "Paused"}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
