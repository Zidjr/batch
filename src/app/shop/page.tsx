"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { SketchHoodieIcon } from "@/components/SketchIcons";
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
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-10 text-center space-y-3">
            <div className="flex justify-center text-carbon">
              <SketchHoodieIcon className="w-12 h-12" />
            </div>
            <h2 className="text-2xl text-carbon uppercase">
              {pickText(COPY.shop.emptyTitle, locale)}
            </h2>
            <p className="text-sm text-press-black max-w-md mx-auto">
              {pickText(COPY.shop.emptyBody, locale)}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {products.map((product) => {
              const title =
                locale === "ar" ? product.name_ar : product.name_en;
              const cover = product.image_paths?.[0] ?? null;

              return (
                <article
                  key={product.id}
                  data-testid={`product-card-${product.slug}`}
                  className="bg-soft-grey rounded-[6px] border border-carbon/15 overflow-hidden flex flex-col justify-between"
                >
                  <div className="relative w-full aspect-[4/3] bg-cream-white border-b border-carbon/15 flex items-center justify-center">
                    {cover ? (
                      <Image
                        src={cover}
                        alt={title}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center gap-2 text-press-black/70 px-4 text-center">
                        <SketchHoodieIcon className="w-12 h-12" />
                        <span className="text-xs uppercase">
                          {pickText(COPY.product.photoPlaceholder, locale)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex flex-col gap-4 flex-1 justify-between">
                    <div className="space-y-2">
                      <h2 className="text-xl text-carbon uppercase leading-tight">
                        {title}
                      </h2>
                      <div className="flex items-baseline gap-2.5">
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
