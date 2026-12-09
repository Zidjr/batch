"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

export function SiteHeader() {
  const { locale, toggleLocale } = useLocale();

  return (
    <header className="w-full bg-cream-white border-b border-carbon/15">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-carbon shrink-0"
        >
          <Image
            src="/brand/batch-symbol.svg"
            alt=""
            width={28}
            height={28}
            className="w-7 h-7"
          />
          <span className="font-display font-black text-xl tracking-[0.02em] uppercase leading-none">
            BATCH
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-6 text-sm uppercase tracking-wide text-press-black"
        >
          <Link href="/shop" className="hover:text-brick-red transition-colors">
            {pickText(COPY.nav.shop, locale)}
          </Link>
          <Link
            href="/size-guide"
            className="hover:text-brick-red transition-colors"
          >
            {pickText(COPY.nav.sizeGuide, locale)}
          </Link>
          <Link
            href="/#how-it-works"
            className="hover:text-brick-red transition-colors"
          >
            {pickText(COPY.nav.howItWorks, locale)}
          </Link>
          <Link href="/#faq" className="hover:text-brick-red transition-colors">
            {pickText(COPY.nav.faq, locale)}
          </Link>
          <Link
            href="/#contact"
            className="hover:text-brick-red transition-colors"
          >
            {pickText(COPY.nav.contact, locale)}
          </Link>
        </nav>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/shop"
            className="md:hidden text-xs uppercase tracking-wide px-3 py-1.5 rounded-[100px] border border-carbon/25 text-carbon"
          >
            {pickText(COPY.nav.shop, locale)}
          </Link>
          <Link
            href="/size-guide"
            className="md:hidden text-xs uppercase tracking-wide px-3 py-1.5 rounded-[100px] border border-carbon/25 text-carbon"
          >
            {pickText(COPY.nav.sizeGuide, locale)}
          </Link>
          <button
            type="button"
            data-testid="lang-toggle"
            onClick={toggleLocale}
            className="px-4 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red text-xs sm:text-sm uppercase tracking-wider cursor-pointer bg-cream-white hover:bg-soft-grey transition-colors"
          >
            {pickText(COPY.nav.toggleLabel, locale)}
          </button>
        </div>
      </div>
    </header>
  );
}
