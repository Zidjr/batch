"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { ProductPhotoCarousel } from "@/components/ProductPhotoCarousel";
import { SketchRulerIcon } from "@/components/SketchIcons";
import { SwissDividerBand } from "@/components/SwissPattern";
import { resolveProductGallery } from "@/lib/images/slots";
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-10">
      <Link
        href="/shop"
        className="inline-flex items-center px-5 py-2 rounded-[100px] border border-carbon/25 text-carbon text-xs uppercase tracking-wider hover:border-brick-red hover:text-brick-red transition-colors"
      >
        {pickText(COPY.product.backToShop, locale)}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-3">
          <ProductPhotoCarousel
            images={gallery}
            alt={title}
            testIdPrefix="product-carousel"
            showThumbnails
          />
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
      <SwissDividerBand />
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
