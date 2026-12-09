"use client";

import React, { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SketchRulerIcon } from "@/components/SketchIcons";
import {
  PRODUCT_PLACEHOLDER_SLUGS,
  resolveProductGallery,
} from "@/lib/images/slots";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { fetchProductBySlug } from "@/lib/supabase/storefront";
import type { PriceTier, Product, ProductVariant } from "@/types/database";

function ProductDetailContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const slug = searchParams.get("slug") ?? "";

  const [product, setProduct] = useState<Product | null>(null);
  const [variants, setVariants] = useState<ProductVariant[]>([]);
  const [tiers, setTiers] = useState<PriceTier[]>([]);
  const [selectedVariantId, setSelectedVariantId] = useState<string>("");
  const [activeImageIndex, setActiveImageIndex] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!slug) {
      Promise.resolve().then(() => {
        if (!active) return;
        setLoading(false);
      });
      return () => {
        active = false;
      };
    }

    fetchProductBySlug(slug).then((res) => {
      if (!active) return;
      setProduct(res.data.product);
      setVariants(res.data.variants);
      setTiers(res.data.tiers);
      setActiveImageIndex(0);
      if (res.data.variants.length > 0) {
        setSelectedVariantId(res.data.variants[0].id);
      }
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 h-96" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16 space-y-6">
        <p className="text-xl text-carbon uppercase">
          {pickText(COPY.product.notFound, locale)}
        </p>
        <Link
          href="/shop"
          className="inline-flex items-center px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red text-xs uppercase tracking-wider"
        >
          {pickText(COPY.product.backToShop, locale)}
        </Link>
      </div>
    );
  }

  const selectedVariant =
    variants.find((v) => v.id === selectedVariantId) ?? null;
  const activePrice = selectedVariant
    ? (selectedVariant.price_egp ?? product.base_price_egp)
    : product.base_price_egp;
  const title = locale === "ar" ? product.name_ar : product.name_en;
  const description =
    locale === "ar" ? product.description_ar : product.description_en;
  const gallery = resolveProductGallery(product.slug, product.image_paths);
  const safeIdx = activeImageIndex < gallery.length ? activeImageIndex : 0;
  const cover = gallery[safeIdx];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <Link
        href="/shop"
        className="inline-flex items-center px-5 py-2 rounded-[100px] border border-carbon/25 text-carbon text-xs uppercase tracking-wider hover:border-brick-red hover:text-brick-red transition-colors"
      >
        {pickText(COPY.product.backToShop, locale)}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="space-y-3">
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 aspect-[4/5] relative flex items-center justify-center overflow-hidden">
            <Image
              src={cover}
              alt={title}
              fill
              unoptimized
              className="object-cover object-top"
            />
            {PRODUCT_PLACEHOLDER_SLUGS.has(product.slug) && (
              <span
                data-testid={`placeholder-badge-${product.slug}`}
                className="absolute top-3 start-3 px-2.5 py-1 rounded-[100px] border border-carbon/30 bg-cream-white/95 text-[11px] font-mono uppercase text-carbon"
              >
                {pickText(COPY.shop.placeholderPhotoTag, locale)}
              </span>
            )}
          </div>

          {gallery.length > 1 && (
            <div
              data-testid="product-thumbnail-strip"
              className="flex flex-wrap gap-2"
            >
              {gallery.map((imgSrc, idx) => (
                <button
                  key={imgSrc}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  aria-label={`${title} ${idx + 1}`}
                  className={`relative w-16 h-20 rounded-[6px] overflow-hidden cursor-pointer border-2 transition-colors ${
                    idx === safeIdx
                      ? "border-brick-red"
                      : "border-carbon/20 hover:border-carbon"
                  }`}
                >
                  <Image
                    src={imgSrc}
                    alt={`${title} thumbnail ${idx + 1}`}
                    fill
                    unoptimized
                    className="object-cover object-top"
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="space-y-2 border-b border-carbon/15 pb-5">
            <h1 className="font-display font-black text-4xl sm:text-5xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
              {title}
            </h1>
            {activePrice === null ? (
              <div className="space-y-2 pt-1">
                <span
                  data-testid="product-price-tbc"
                  className="inline-flex items-center px-4 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-soft-grey text-xs font-mono uppercase"
                >
                  {pickText(COPY.shop.priceTbc, locale)}
                </span>
                <p className="text-xs text-press-black leading-relaxed">
                  {pickText(COPY.product.priceTbcBanner, locale)}
                </p>
              </div>
            ) : (
              <p className="text-2xl text-carbon">
                {pickText(COPY.shop.currency, locale)} {activePrice}
              </p>
            )}
            {description && (
              <p className="text-sm text-press-black leading-relaxed pt-2">
                {description}
              </p>
            )}
          </div>

          {variants.length > 0 && (
            <div className="space-y-3">
              <p className="text-xs uppercase tracking-wider text-carbon">
                {pickText(COPY.product.sizeLabel, locale)} /{" "}
                {pickText(COPY.product.variantsLabel, locale)}
              </p>
              <div className="flex flex-wrap gap-2">
                {variants.map((variant) => {
                  const isSelected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`px-4 py-2 rounded-[100px] text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                        isSelected
                          ? "border-2 border-brick-red text-brick-red bg-soft-grey"
                          : "border border-carbon/25 text-carbon bg-cream-white"
                      }`}
                    >
                      {variant.size} · {variant.colour}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 space-y-2">
            <h2 className="text-sm uppercase tracking-wider text-carbon">
              {pickText(COPY.product.tiersHeading, locale)}
            </h2>
            {tiers.length === 0 ? (
              <p className="text-xs text-press-black">
                {pickText(COPY.product.noTiers, locale)}
              </p>
            ) : (
              <ul className="space-y-1 text-sm text-press-black">
                {tiers.map((tier) => (
                  <li key={tier.id} className="flex justify-between">
                    <span>
                      {tier.min_qty} {pickText(COPY.product.minQtyPrefix, locale)}
                    </span>
                    <span>
                      {pickText(COPY.shop.currency, locale)} {tier.price_egp}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activePrice === null ? (
              <Link
                href="/#contact"
                data-testid="request-quote-cta"
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider hover:bg-soft-grey transition-colors"
              >
                {pickText(COPY.product.requestQuoteCta, locale)}
              </Link>
            ) : (
              <Link
                href={`/order?product=${encodeURIComponent(product.slug)}`}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider hover:bg-soft-grey transition-colors"
              >
                {pickText(COPY.product.startBatchCta, locale)}
              </Link>
            )}
            <Link
              href="/size-guide"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-[100px] border border-carbon/25 text-carbon text-xs uppercase tracking-wider hover:border-brick-red hover:text-brick-red transition-colors"
            >
              <SketchRulerIcon className="w-4 h-4" />
              {pickText(COPY.product.sizeGuideLink, locale)}
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProductPage() {
  return (
    <main className="w-full flex-1 bg-cream-white">
      <Suspense
        fallback={
          <div className="max-w-5xl mx-auto px-4 sm:px-6 py-16">
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 h-96" />
          </div>
        }
      >
        <ProductDetailContent />
      </Suspense>
    </main>
  );
}
