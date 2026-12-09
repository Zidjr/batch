"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SketchHoodieIcon } from "@/components/SketchIcons";
import {
  PRODUCT_PLACEHOLDER_SLUGS,
  PRODUCT_SLOT_IMAGES,
  resolveProductImage,
} from "@/lib/images/slots";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { fetchPublishedProducts } from "@/lib/supabase/storefront";
import type { Product } from "@/types/database";

export default function ShopPage() {
  const { locale } = useLocale();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchPublishedProducts().then((res) => {
      if (!active) return;
      setProducts(res.data);
      setError(res.error);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <main className="w-full flex-1 bg-cream-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
        <div className="border-b border-carbon/15 pb-8 mb-10 space-y-3">
          <h1 className="font-display font-black text-5xl sm:text-7xl leading-[0.86] tracking-[0.02em] uppercase text-carbon">
            {pickText(COPY.shop.heading, locale)}
          </h1>
          <p className="text-sm sm:text-base text-press-black">
            {pickText(COPY.shop.subtitle, locale)}
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="bg-soft-grey rounded-[6px] border border-carbon/15 h-80"
              />
            ))}
          </div>
        ) : error ? (
          <div className="bg-soft-grey rounded-[6px] border border-brick-red p-6">
            <p className="text-sm text-brick-red">{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="space-y-8">
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 sm:p-10 text-center space-y-3">
              <div className="flex justify-center text-carbon">
                <SketchHoodieIcon className="w-10 h-10" />
              </div>
              <h2 className="text-2xl text-carbon uppercase">
                {pickText(COPY.shop.emptyTitle, locale)}
              </h2>
              <p className="text-sm text-press-black max-w-lg mx-auto">
                {pickText(COPY.shop.emptyBody, locale)}
              </p>
              <p className="text-xs font-mono text-press-black/75 max-w-lg mx-auto">
                {pickText(COPY.shop.slotsPreviewNote, locale)}
              </p>
            </div>

            <div className="space-y-4">
              <h2 className="text-sm uppercase tracking-wider font-mono text-carbon">
                {pickText(COPY.shop.slotsPreviewHeading, locale)}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {Object.entries(PRODUCT_SLOT_IMAGES)
                  .filter(([slug]) => slug !== "default-garment")
                  .map(([slug, src]) => (
                    <article
                      key={slug}
                      data-testid={`product-slot-${slug}`}
                      className="bg-soft-grey rounded-[6px] border border-carbon/15 overflow-hidden flex flex-col justify-between"
                    >
                      <div className="relative w-full aspect-[4/5] bg-cream-white border-b border-carbon/15 overflow-hidden">
                        <Image
                          src={src}
                          alt={slug}
                          fill
                          unoptimized
                          className="object-cover object-top"
                        />
                        {PRODUCT_PLACEHOLDER_SLUGS.has(slug) && (
                          <span
                            data-testid={`placeholder-badge-${slug}`}
                            className="absolute top-3 start-3 px-2.5 py-1 rounded-[100px] border border-carbon/30 bg-cream-white/95 text-[11px] font-mono uppercase text-carbon"
                          >
                            {pickText(COPY.shop.placeholderPhotoTag, locale)}
                          </span>
                        )}
                      </div>
                      <div className="p-4 flex items-center justify-between gap-3">
                        <span className="text-xs font-mono text-press-black truncate">
                          assets/images/products/{slug}.*
                        </span>
                        <span className="shrink-0 text-xs font-mono uppercase px-3 py-1 rounded-[100px] border border-carbon/25 bg-cream-white text-carbon">
                          {pickText(COPY.shop.priceTbc, locale)}
                        </span>
                      </div>
                    </article>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const title =
                locale === "ar" ? product.name_ar : product.name_en;
              const cover = resolveProductImage(
                product.slug,
                product.image_paths
              );

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.slug}`}
                  className="bg-soft-grey rounded-[6px] border border-carbon/15 overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative w-full aspect-[4/5] bg-cream-white border-b border-carbon/15 overflow-hidden">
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

                  <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                    <div className="space-y-2">
                      <h2 className="text-xl text-carbon uppercase leading-tight">
                        {title}
                      </h2>
                      <div className="flex items-baseline gap-2.5">
                        {product.base_price_egp === null ? (
                          <span
                            data-testid={`price-tbc-${product.slug}`}
                            className="inline-flex items-center px-3 py-1 rounded-[100px] border border-brick-red text-brick-red bg-cream-white text-xs font-mono uppercase"
                          >
                            {pickText(COPY.shop.priceTbc, locale)}
                          </span>
                        ) : (
                          <>
                            <span className="text-lg text-carbon">
                              {pickText(COPY.shop.currency, locale)}{" "}
                              {product.base_price_egp}
                            </span>
                            {product.compare_at_price_egp && (
                              <span className="text-xs text-press-black/60 line-through">
                                {pickText(COPY.shop.was, locale)}{" "}
                                {pickText(COPY.shop.currency, locale)}{" "}
                                {product.compare_at_price_egp}
                              </span>
                            )}
                          </>
                        )}
                      </div>
                    </div>

                    <Link
                      href={`/product?slug=${encodeURIComponent(product.slug)}`}
                      className="inline-flex items-center justify-center px-5 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider hover:bg-cream-white/80 transition-colors self-start"
                    >
                      {pickText(COPY.shop.viewProduct, locale)}
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
