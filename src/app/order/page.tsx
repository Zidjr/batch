"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SketchUploadIcon } from "@/components/SketchIcons";
import { SwissPageHeader } from "@/components/SwissPattern";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import {
  createBespokeOrder,
  uploadDesignFile,
  type CreatedOrderSummary,
} from "@/lib/supabase/orders";
import {
  fetchProductBySlug,
  fetchPublishedProducts,
} from "@/lib/supabase/storefront";
import type { Product, ProductVariant } from "@/types/database";

function OrderFormContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const preselectSlug = searchParams.get("product") ?? "";
  const configured = isSupabaseConfigured();

  const [products, setProducts] = useState<Product[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState("");

  const [designFile, setDesignFile] = useState<File | null>(null);
  const [university, setUniversity] = useState("");
  const [faculty, setFaculty] = useState("");
  const [batchYear, setBatchYear] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [initialSize, setInitialSize] = useState("M");
  const [initialQty, setInitialQty] = useState(1);
  const [address, setAddress] = useState("");
  const [notes, setNotes] = useState("");
  const [discountCode, setDiscountCode] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderSummary | null>(
    null
  );

  useEffect(() => {
    let active = true;
    fetchPublishedProducts().then((res) => {
      if (!active) return;
      setProducts(res.data);
      if (res.data.length > 0) {
        const match = res.data.find((p) => p.slug === preselectSlug);
        const firstPriced = res.data.find((p) => p.base_price_egp !== null);
        setSelectedProductId(
          match ? match.id : (firstPriced?.id ?? res.data[0].id)
        );
      }
    });
    return () => {
      active = false;
    };
  }, [preselectSlug]);

  useEffect(() => {
    let active = true;
    const prod = products.find((p) => p.id === selectedProductId);
    if (!prod) return;
    fetchProductBySlug(prod.slug).then((res) => {
      if (!active) return;
      setVariants(res.data.variants);
      if (res.data.variants.length > 0) {
        setSelectedVariantId(res.data.variants[0].id);
        setInitialSize(res.data.variants[0].size);
      } else {
        setSelectedVariantId("");
      }
    });
    return () => {
      active = false;
    };
  }, [selectedProductId, products]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!selectedProductId) {
      setError("Please select a product.");
      return;
    }

    setSubmitting(true);
    let designFilePath = "";
    if (designFile) {
      const uploadRes = await uploadDesignFile(designFile);
      if (uploadRes.error || !uploadRes.path) {
        setSubmitting(false);
        setError(uploadRes.error ?? "Design upload failed.");
        return;
      }
      designFilePath = uploadRes.path;
    }

    const orderRes = await createBespokeOrder({
      productId: selectedProductId,
      variantId: selectedVariantId || null,
      customerName,
      customerPhone,
      university,
      faculty,
      batchYear,
      designFilePath,
      initialSize,
      initialQty,
      address,
      notes,
      discountCode,
    });
    setSubmitting(false);

    if (orderRes.error || !orderRes.data) {
      setError(orderRes.error ?? "Failed to create order.");
      return;
    }

    setCreatedOrder(orderRes.data);
  }

  if (createdOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-6">
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 space-y-5">
          <h1 className="font-display font-black text-4xl sm:text-5xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
            {pickText(COPY.order.createdTitle, locale)}
          </h1>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-cream-white rounded-[6px] border border-carbon/15 p-5">
            <div>
              <p className="text-xs uppercase text-press-black/70">
                {pickText(COPY.order.codeLabel, locale)}
              </p>
              <p
                data-testid="created-order-code"
                className="text-2xl text-carbon font-display font-black"
              >
                {createdOrder.code}
              </p>
            </div>
            <div>
              <p className="text-xs uppercase text-press-black/70">
                {pickText(COPY.order.serverTotalLabel, locale)}
              </p>
              <p
                data-testid="created-order-total"
                className="text-2xl text-carbon"
              >
                {pickText(COPY.shop.currency, locale)} {createdOrder.total_egp}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/sizes?code=${encodeURIComponent(createdOrder.code)}`}
              className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider hover:bg-cream-white/80"
            >
              {pickText(COPY.order.collectSizesLink, locale)}
            </Link>
            <Link
              href={`/checkout?code=${encodeURIComponent(createdOrder.code)}`}
              className="px-6 py-2.5 rounded-[100px] border border-carbon/25 text-carbon bg-cream-white text-xs uppercase tracking-wider"
            >
              {pickText(COPY.track.payInstaPayCta, locale)}
            </Link>
            <Link
              href={`/track?code=${encodeURIComponent(createdOrder.code)}`}
              className="px-6 py-2.5 rounded-[100px] border border-carbon/25 text-carbon bg-cream-white text-xs uppercase tracking-wider"
            >
              {pickText(COPY.order.trackOrderLink, locale)}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <SwissPageHeader maxWidthClass="max-w-4xl">
        <div className="flex items-center gap-3 text-carbon">
          <SketchUploadIcon className="w-8 h-8" />
          <h1 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase">
            {pickText(COPY.order.heading, locale)}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-press-black max-w-2xl">
          {pickText(COPY.order.subtitle, locale)}
        </p>
      </SwissPageHeader>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">

      {!configured && (
        <div className="bg-soft-grey rounded-[6px] border border-carbon/20 p-4 text-xs text-press-black">
          {pickText(COPY.order.notConfigured, locale)}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="order-product"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.productLabel, locale)}
            </label>
            <select
              id="order-product"
              value={selectedProductId}
              onChange={(e) => setSelectedProductId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {locale === "ar" ? p.name_ar : p.name_en} (
                  {p.base_price_egp === null
                    ? pickText(COPY.shop.priceTbc, locale)
                    : `${pickText(COPY.shop.currency, locale)} ${p.base_price_egp}`}
                  )
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="order-variant"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.variantLabel, locale)}
            </label>
            <select
              id="order-variant"
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            >
              {variants.length === 0 ? (
                <option value="">Default</option>
              ) : (
                variants.map((v) => {
                  const vPrice =
                    v.price_egp ??
                    products.find((p) => p.id === selectedProductId)
                      ?.base_price_egp ??
                    null;
                  return (
                    <option key={v.id} value={v.id}>
                      {v.size} · {v.colour} (
                      {vPrice === null
                        ? pickText(COPY.shop.priceTbc, locale)
                        : `${pickText(COPY.shop.currency, locale)} ${vPrice}`}
                      )
                    </option>
                  );
                })
              )}
            </select>
          </div>
        </div>

        {(() => {
          const selProd =
            products.find((p) => p.id === selectedProductId) ?? null;
          const selVar =
            variants.find((v) => v.id === selectedVariantId) ?? null;
          const effectivePrice = selVar
            ? (selVar.price_egp ?? selProd?.base_price_egp ?? null)
            : (selProd?.base_price_egp ?? null);
          if (!selProd || effectivePrice !== null) return null;
          return (
            <div
              data-testid="order-price-tbc-notice"
              className="bg-cream-white rounded-[6px] border border-brick-red p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <p className="text-xs text-press-black">
                {pickText(COPY.product.priceTbcBanner, locale)}
              </p>
              <Link
                href="/#contact"
                className="shrink-0 inline-flex items-center px-4 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red text-xs uppercase tracking-wider"
              >
                {pickText(COPY.product.requestQuoteCta, locale)}
              </Link>
            </div>
          );
        })()}

        <div>
          <label
            htmlFor="order-design"
            className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
          >
            {pickText(COPY.order.designLabel, locale)}
          </label>
          <input
            id="order-design"
            type="file"
            accept=".png,.jpg,.jpeg,.webp,.svg,.pdf"
            onChange={(e) => setDesignFile(e.target.files?.[0] ?? null)}
            className="w-full px-3.5 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-xs"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="order-university"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.universityLabel, locale)}
            </label>
            <input
              id="order-university"
              type="text"
              required
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="order-faculty"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.facultyLabel, locale)}
            </label>
            <input
              id="order-faculty"
              type="text"
              required
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="order-batch-year"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.batchYearLabel, locale)}
            </label>
            <input
              id="order-batch-year"
              type="text"
              required
              value={batchYear}
              onChange={(e) => setBatchYear(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="order-name"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.nameLabel, locale)}
            </label>
            <input
              id="order-name"
              type="text"
              required
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="order-phone"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.phoneLabel, locale)}
            </label>
            <input
              id="order-phone"
              type="tel"
              required
              value={customerPhone}
              onChange={(e) => setCustomerPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="order-size"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.sizeLabel, locale)}
            </label>
            <select
              id="order-size"
              value={initialSize}
              onChange={(e) => setInitialSize(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            >
              <option value="S">S</option>
              <option value="M">M</option>
              <option value="L">L</option>
              <option value="XL">XL</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="order-qty"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.qtyLabel, locale)}
            </label>
            <input
              id="order-qty"
              type="number"
              min={1}
              required
              value={initialQty}
              onChange={(e) => setInitialQty(Number(e.target.value) || 1)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="order-discount"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.discountLabel, locale)}
            </label>
            <input
              id="order-discount"
              type="text"
              value={discountCode}
              onChange={(e) => setDiscountCode(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="order-address"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.addressLabel, locale)}
            </label>
            <input
              id="order-address"
              type="text"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
          <div>
            <label
              htmlFor="order-notes"
              className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
            >
              {pickText(COPY.order.notesLabel, locale)}
            </label>
            <input
              id="order-notes"
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
            />
          </div>
        </div>

        {error && (
          <p role="alert" className="text-xs text-brick-red">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={
            submitting ||
            !configured ||
            products.length === 0 ||
            (() => {
              const selProd = products.find((p) => p.id === selectedProductId);
              const selVar = variants.find((v) => v.id === selectedVariantId);
              const effectivePrice = selVar
                ? (selVar.price_egp ?? selProd?.base_price_egp ?? null)
                : (selProd?.base_price_egp ?? null);
              return effectivePrice === null;
            })()
          }
          className="px-8 py-3 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-sm uppercase tracking-wider disabled:opacity-50 cursor-pointer hover:bg-cream-white/80 transition-colors"
        >
          {submitting
            ? pickText(COPY.order.submitting, locale)
            : pickText(COPY.order.submit, locale)}
        </button>
      </form>
      </div>
    </>
  );
}

export default function OrderPage() {
  return (
    <main className="w-full flex-1 bg-cream-white">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 h-96" />
          </div>
        }
      >
        <OrderFormContent />
      </Suspense>
    </main>
  );
}
