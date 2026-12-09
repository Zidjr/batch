"use client";

import React, { useRef, useState } from "react";
import Image from "next/image";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

interface ProductPhotoCarouselProps {
  images: string[];
  alt: string;
  testIdPrefix?: string;
  showThumbnails?: boolean;
}

function isPlaceholderImage(src: string): boolean {
  return src.includes("/placeholders/") || src.includes("placeholder");
}

export function ProductPhotoCarousel({
  images,
  alt,
  testIdPrefix,
  showThumbnails = false,
}: ProductPhotoCarouselProps) {
  const { locale } = useLocale();
  const safeImages =
    images.length > 0 ? images : ["/images/products/default-garment.svg"];
  const [activeIndex, setActiveIndex] = useState(0);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const skipScrollSyncUntilRef = useRef(0);

  const currentIdx = activeIndex < safeImages.length ? activeIndex : 0;
  const hasMultiple = safeImages.length > 1;

  function goTo(nextIdx: number) {
    if (!hasMultiple) return;
    const wrapped = (nextIdx + safeImages.length) % safeImages.length;
    setActiveIndex(wrapped);
    skipScrollSyncUntilRef.current = Date.now() + 450;

    const el = trackRef.current;
    if (el && el.clientWidth > 0) {
      el.scrollTo({
        left: wrapped * el.clientWidth,
        behavior: "smooth",
      });
    }
  }

  function handleTrackScroll() {
    if (Date.now() < skipScrollSyncUntilRef.current) return;
    const el = trackRef.current;
    if (!el || el.clientWidth === 0) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    const clamped = Math.max(0, Math.min(idx, safeImages.length - 1));
    if (clamped !== currentIdx) {
      setActiveIndex(clamped);
    }
  }

  return (
    <div className="space-y-3 w-full">
      <div className="relative w-full aspect-[4/5] bg-cream-white overflow-hidden">
        <div
          ref={trackRef}
          dir="ltr"
          onScroll={handleTrackScroll}
          data-testid={testIdPrefix ? `${testIdPrefix}-track` : undefined}
          className="flex w-full h-full overflow-x-auto snap-x snap-mandatory scroll-smooth touch-pan-x [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {safeImages.map((src, idx) => {
            const placeholder = isPlaceholderImage(src);
            return (
              <div
                key={`${src}-${idx}`}
                className="relative w-full h-full shrink-0 snap-center snap-always"
              >
                <Image
                  src={src}
                  alt={`${alt} (${idx + 1}/${safeImages.length})`}
                  fill
                  unoptimized
                  loading="eager"
                  draggable={false}
                  className={
                    placeholder
                      ? "object-contain p-3 bg-cream-white select-none"
                      : "object-cover object-top select-none"
                  }
                />
                {placeholder && (
                  <span
                    data-testid={
                      testIdPrefix
                        ? `${testIdPrefix}-placeholder-${idx}`
                        : `carousel-placeholder-${idx}`
                    }
                    className="absolute top-3 start-3 px-2.5 py-1 rounded-[100px] border border-brick-red bg-cream-white/95 text-[11px] font-mono uppercase text-brick-red pointer-events-none"
                  >
                    {pickText(COPY.shop.placeholderPhotoTag, locale)}
                  </span>
                )}
              </div>
            );
          })}
        </div>

        {hasMultiple && (
          <>
            <span
              data-testid={testIdPrefix ? `${testIdPrefix}-counter` : undefined}
              className="absolute top-3 end-3 px-2.5 py-1 rounded-[100px] border border-carbon/30 bg-cream-white/95 text-[11px] font-mono uppercase text-carbon pointer-events-none"
            >
              {currentIdx + 1} / {safeImages.length}
            </span>

            <button
              type="button"
              aria-label="Previous photo"
              data-testid={testIdPrefix ? `${testIdPrefix}-prev` : undefined}
              onClick={() => goTo(currentIdx - 1)}
              className="hidden sm:inline-flex items-center justify-center absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[100px] border border-carbon bg-cream-white/95 text-carbon hover:border-brick-red hover:text-brick-red transition-colors cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="15 18 9 12 15 6" />
              </svg>
            </button>

            <button
              type="button"
              aria-label="Next photo"
              data-testid={testIdPrefix ? `${testIdPrefix}-next` : undefined}
              onClick={() => goTo(currentIdx + 1)}
              className="hidden sm:inline-flex items-center justify-center absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-[100px] border border-carbon bg-cream-white/95 text-carbon hover:border-brick-red hover:text-brick-red transition-colors cursor-pointer"
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <polyline points="9 18 15 12 9 6" />
              </svg>
            </button>

            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1.5 rounded-[100px] border border-carbon/20 bg-cream-white/90">
              {safeImages.map((src, idx) => (
                <button
                  key={`${src}-dot-${idx}`}
                  type="button"
                  aria-label={`Photo ${idx + 1}`}
                  aria-pressed={idx === currentIdx}
                  data-testid={
                    testIdPrefix ? `${testIdPrefix}-dot-${idx}` : undefined
                  }
                  onClick={() => goTo(idx)}
                  className={`w-2.5 h-2.5 rounded-[100px] cursor-pointer transition-colors ${
                    idx === currentIdx
                      ? "bg-brick-red"
                      : "bg-carbon/30 hover:bg-carbon/60"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {showThumbnails && hasMultiple && (
        <div
          data-testid="product-thumbnail-strip"
          className="flex flex-wrap gap-2"
        >
          {safeImages.map((imgSrc, idx) => (
            <button
              key={`${imgSrc}-thumb-${idx}`}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`${alt} ${idx + 1}`}
              className={`relative w-16 h-20 rounded-[6px] overflow-hidden cursor-pointer border-2 transition-colors ${
                idx === currentIdx
                  ? "border-brick-red"
                  : "border-carbon/20 hover:border-carbon"
              }`}
            >
              <Image
                src={imgSrc}
                alt={`${alt} thumbnail ${idx + 1}`}
                fill
                unoptimized
                className={
                  isPlaceholderImage(imgSrc)
                    ? "object-contain p-1 bg-cream-white"
                    : "object-cover object-top"
                }
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
