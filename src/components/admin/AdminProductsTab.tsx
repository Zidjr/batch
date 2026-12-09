"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  createAdminProduct,
  createDiscountCode,
  createProductVariant,
  deleteAdminProduct,
  deleteDiscountCode,
  deletePriceTier,
  deleteProductVariant,
  fetchAdminProducts,
  fetchAllPriceTiers,
  fetchAllProductVariants,
  fetchDiscountCodes,
  toggleDiscountCode,
  updateAdminProduct,
  updateProductVariant,
  uploadAdminMediaImage,
  upsertPriceTier,
} from "@/lib/supabase/admin-crud";
import type {
  DiscountCode,
  PriceTier,
  Product,
  ProductStatus,
  ProductVariant,
} from "@/types/database";

export function AdminProductsTab() {
  const [products, setProducts] = useState<Product[]>([]);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [tiers, setTiers] = useState<PriceTier[]>([]);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // New product form
  const [slug, setSlug] = useState("");
  const [nameEn, setNameEn] = useState("");
  const [nameAr, setNameAr] = useState("");
  const [descEn, setDescEn] = useState("");
  const [descAr, setDescAr] = useState("");
  const [category, setCategory] = useState("hoodies");
  const [price, setPrice] = useState("750");
  const [imagePath, setImagePath] = useState("");
  const [newProductFiles, setNewProductFiles] = useState<File[]>([]);
  const [status, setStatus] = useState<ProductStatus>("published");
  const [visible, setVisible] = useState(true);
  const [featured, setFeatured] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Inline price edits & two-step delete
  const [priceEdits, setPriceEdits] = useState<Record<string, string>>({});
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Expanded full product editor
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editNameEn, setEditNameEn] = useState("");
  const [editNameAr, setEditNameAr] = useState("");
  const [editDescEn, setEditDescEn] = useState("");
  const [editDescAr, setEditDescAr] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editCompareAt, setEditCompareAt] = useState("");
  const [editStatus, setEditStatus] = useState<ProductStatus>("published");
  const [editFeatured, setEditFeatured] = useState(false);
  const [editSortOrder, setEditSortOrder] = useState("1");
  const [editImagesText, setEditImagesText] = useState("");

  // Variant form inside expanded product editor
  const [varSize, setVarSize] = useState("M");
  const [varColour, setVarColour] = useState("");
  const [varPrice, setVarPrice] = useState("");
  const [varStock, setVarStock] = useState("50");

  // Price tier form
  const [tierProductId, setTierProductId] = useState("");
  const [tierMinQty, setTierMinQty] = useState("12");
  const [tierPrice, setTierPrice] = useState("500");

  // Discount code form
  const [dcCode, setDcCode] = useState("");
  const [dcPercent, setDcPercent] = useState("10");
  const [dcLimit, setDcLimit] = useState("50");

  const loadAll = useCallback(async () => {
    const [pRes, vRes, tRes, dRes] = await Promise.all([
      fetchAdminProducts(),
      fetchAllProductVariants(),
      fetchAllPriceTiers(),
      fetchDiscountCodes(),
    ]);
    if (pRes.error) setError(pRes.error);
    setProducts(pRes.data);
    setVariants(vRes.data);
    setTiers(tRes.data);
    setDiscounts(dRes.data);

    const map: Record<string, string> = {};
    for (const p of pRes.data) {
      map[p.id] = p.base_price_egp !== null ? String(p.base_price_egp) : "";
    }
    setPriceEdits(map);
    if (pRes.data.length > 0) {
      setTierProductId((prev) => prev || pRes.data[0].id);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadAll();
    });
  }, [loadAll]);

  function openFullEditor(p: Product) {
    setError(null);
    setNotice(null);
    setEditingId(p.id);
    setEditNameEn(p.name_en);
    setEditNameAr(p.name_ar);
    setEditDescEn(p.description_en);
    setEditDescAr(p.description_ar);
    setEditCategory(p.category);
    setEditCompareAt(
      p.compare_at_price_egp !== null ? String(p.compare_at_price_egp) : ""
    );
    setEditStatus(p.status);
    setEditFeatured(p.featured);
    setEditSortOrder(String(p.sort_order));
    setEditImagesText((p.image_paths ?? []).join("\n"));
  }

  async function handleCreateProduct(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    const parsedPrice = price.trim() ? Number(price) : null;

    const uploadedUrls: string[] = [];
    if (newProductFiles.length > 0) {
      setUploading(true);
      for (const file of newProductFiles) {
        const up = await uploadAdminMediaImage("products", file);
        if (up.error || !up.publicUrl) {
          setUploading(false);
          setError(up.error ?? "Image upload failed.");
          return;
        }
        uploadedUrls.push(up.publicUrl);
      }
      setUploading(false);
    }

    const manualPaths = imagePath
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await createAdminProduct({
      slug: slug.trim().toLowerCase(),
      name_en: nameEn.trim(),
      name_ar: nameAr.trim(),
      description_en: descEn.trim(),
      description_ar: descAr.trim(),
      category: category.trim(),
      base_price_egp: parsedPrice,
      image_paths: [...uploadedUrls, ...manualPaths],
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
    setNewProductFiles([]);
    setNotice("Product created.");
    await loadAll();
  }

  async function handleSaveProductPrice(product: Product) {
    setError(null);
    setNotice(null);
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
    setNotice(`Saved price for ${product.name_en}.`);
    await loadAll();
  }

  async function handleSaveFullProduct(product: Product) {
    setError(null);
    setNotice(null);
    const rawPrice = (priceEdits[product.id] ?? "").trim();
    const nextPrice = rawPrice === "" ? null : Number(rawPrice);
    if (nextPrice !== null && !(nextPrice > 0)) {
      setError("Price must be positive or left blank (TBC).");
      return;
    }
    const compareAt = editCompareAt.trim() ? Number(editCompareAt) : null;
    const imagePaths = editImagesText
      .split(/\n|,/)
      .map((s) => s.trim())
      .filter(Boolean);

    const res = await updateAdminProduct(product.id, {
      name_en: editNameEn.trim(),
      name_ar: editNameAr.trim(),
      description_en: editDescEn.trim(),
      description_ar: editDescAr.trim(),
      category: editCategory.trim(),
      base_price_egp: nextPrice,
      compare_at_price_egp: compareAt,
      status: editStatus,
      featured: editFeatured,
      sort_order: Number(editSortOrder) || product.sort_order,
      image_paths: imagePaths,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setNotice(`Updated ${editNameEn.trim()}.`);
    setEditingId(null);
    await loadAll();
  }

  async function handleUploadImageToExistingProduct(file: File | null) {
    if (!file) return;
    setError(null);
    setUploading(true);
    const up = await uploadAdminMediaImage("products", file);
    setUploading(false);
    if (up.error || !up.publicUrl) {
      setError(up.error ?? "Image upload failed.");
      return;
    }
    setEditImagesText((prev) =>
      prev.trim() ? `${prev.trim()}\n${up.publicUrl}` : up.publicUrl!
    );
  }

  async function handleAddVariant(productId: string) {
    setError(null);
    const res = await createProductVariant({
      product_id: productId,
      size: varSize,
      colour: varColour,
      price_egp: varPrice.trim() ? Number(varPrice) : null,
      stock: Number(varStock) || 0,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setVarColour("");
    setVarPrice("");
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
      {notice && (
        <p data-testid="products-saved-notice" className="text-xs text-carbon uppercase">
          {notice}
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
            placeholder="Image path / URL (optional)"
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

        <div className="flex flex-wrap items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2">
            <span className="uppercase text-carbon">Upload Photos:</span>
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              onChange={(e) =>
                setNewProductFiles(Array.from(e.target.files ?? []))
              }
              className="text-xs"
            />
          </label>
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
            disabled={uploading}
            className="px-6 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50"
          >
            {uploading ? "Uploading..." : "Create Product"}
          </button>
        </div>
      </form>

      {/* Product List */}
      <div className="space-y-3">
        <h2 className="text-xl text-carbon uppercase">Catalogue Products</h2>
        {products.map((p) => {
          const prodVariants = variants.filter((v) => v.product_id === p.id);
          const isEditing = editingId === p.id;

          return (
            <div
              key={p.id}
              data-testid={`admin-product-${p.slug}`}
              className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4 space-y-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <p className="text-base text-carbon uppercase">
                    {p.name_en} · {p.name_ar}
                  </p>
                  <p className="text-xs text-press-black/75">
                    {p.slug} · {p.status} · {p.visible ? "Visible" : "Hidden"} ·{" "}
                    {p.base_price_egp !== null
                      ? `LE ${p.base_price_egp}`
                      : "Price TBC"}
                    {prodVariants.length > 0
                      ? ` · ${prodVariants.length} variants`
                      : ""}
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
                      setPriceEdits((prev) => ({
                        ...prev,
                        [p.id]: e.target.value,
                      }))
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
                    data-testid={`edit-full-product-${p.slug}`}
                    onClick={() =>
                      isEditing ? setEditingId(null) : openFullEditor(p)
                    }
                    className="px-3.5 py-1.5 rounded-[100px] border border-carbon/25 text-xs uppercase bg-cream-white cursor-pointer"
                  >
                    {isEditing ? "Close Editor" : "Edit Details"}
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

              {isEditing && (
                <div className="border-t border-carbon/15 pt-4 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Name (English)"
                      value={editNameEn}
                      onChange={(e) => setEditNameEn(e.target.value)}
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Name (Arabic)"
                      value={editNameAr}
                      onChange={(e) => setEditNameAr(e.target.value)}
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Category"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Description (English)"
                      value={editDescEn}
                      onChange={(e) => setEditDescEn(e.target.value)}
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <input
                      type="text"
                      placeholder="Description (Arabic)"
                      value={editDescAr}
                      onChange={(e) => setEditDescAr(e.target.value)}
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <input
                      type="number"
                      placeholder="Compare-at Price (optional)"
                      value={editCompareAt}
                      onChange={(e) => setEditCompareAt(e.target.value)}
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <select
                      value={editStatus}
                      onChange={(e) =>
                        setEditStatus(e.target.value as ProductStatus)
                      }
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    >
                      <option value="published">Published</option>
                      <option value="draft">Draft</option>
                      <option value="archived">Archived</option>
                    </select>
                    <input
                      type="number"
                      placeholder="Sort order"
                      value={editSortOrder}
                      onChange={(e) => setEditSortOrder(e.target.value)}
                      className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <label className="inline-flex items-center gap-2 text-xs">
                      <input
                        type="checkbox"
                        checked={editFeatured}
                        onChange={(e) => setEditFeatured(e.target.checked)}
                      />
                      Featured
                    </label>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[11px] uppercase text-carbon">
                      Image URLs / Paths (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={editImagesText}
                      onChange={(e) => setEditImagesText(e.target.value)}
                      className="w-full px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <label className="inline-flex items-center gap-2">
                        <span className="uppercase text-carbon">
                          Upload Photo:
                        </span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          onChange={(e) =>
                            handleUploadImageToExistingProduct(
                              e.target.files?.[0] ?? null
                            )
                          }
                        />
                      </label>
                      <button
                        type="button"
                        disabled={uploading}
                        onClick={() => handleSaveFullProduct(p)}
                        className="px-5 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer"
                      >
                        Save All Product Changes
                      </button>
                    </div>
                  </div>

                  {/* Variants CRUD */}
                  <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-4 space-y-3">
                    <p className="text-xs uppercase text-carbon">
                      Variants (Size / Colour / Price / Stock)
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <input
                        type="text"
                        placeholder="Size (S/M/L/XL)"
                        value={varSize}
                        onChange={(e) => setVarSize(e.target.value)}
                        className="w-24 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Colour"
                        value={varColour}
                        onChange={(e) => setVarColour(e.target.value)}
                        className="w-28 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Price (optional)"
                        value={varPrice}
                        onChange={(e) => setVarPrice(e.target.value)}
                        className="w-28 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                      />
                      <input
                        type="number"
                        placeholder="Stock"
                        value={varStock}
                        onChange={(e) => setVarStock(e.target.value)}
                        className="w-20 px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleAddVariant(p.id)}
                        className="px-4 py-1.5 rounded-[100px] border border-carbon text-carbon text-xs uppercase cursor-pointer"
                      >
                        Add Variant
                      </button>
                    </div>

                    {prodVariants.length > 0 && (
                      <ul className="space-y-1.5 text-xs">
                        {prodVariants.map((v) => (
                          <li
                            key={v.id}
                            className="flex flex-wrap items-center justify-between gap-2 border border-carbon/10 rounded-[6px] px-3 py-1.5"
                          >
                            <span>
                              {v.size}
                              {v.colour ? ` · ${v.colour}` : ""} ·{" "}
                              {v.price_egp !== null
                                ? `LE ${v.price_egp}`
                                : "Uses base price"}{" "}
                              · Stock {v.stock}
                            </span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={async () => {
                                  await updateProductVariant(v.id, {
                                    stock: v.stock + 10,
                                  });
                                  await loadAll();
                                }}
                                className="text-carbon uppercase cursor-pointer"
                              >
                                +10 Stock
                              </button>
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteProductVariant(v.id);
                                  await loadAll();
                                }}
                                className="text-brick-red uppercase cursor-pointer"
                              >
                                Remove
                              </button>
                            </div>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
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
                <div className="flex items-center gap-3">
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
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDiscountCode(d.id);
                      await loadAll();
                    }}
                    className="text-brick-red uppercase cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
