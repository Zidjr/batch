"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import {
  DEFAULT_OWNER_WHATSAPP,
  formatWhatsAppUrl,
} from "@/lib/supabase/storefront";

export function SiteFooter() {
  const { locale } = useLocale();

  return (
    <footer className="w-full bg-carbon text-cream-white border-t border-carbon">
      <div
        data-testid="swiss-pattern-band"
        aria-hidden="true"
        className="w-full h-10 bg-cream-white border-b border-carbon/15"
        style={{
          backgroundImage: "url('/brand/pattern-swiss-grid.svg')",
          backgroundRepeat: "repeat",
          backgroundSize: "96px 96px",
          backgroundPosition: "center",
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2.5">
            <Image
              src="/brand/batch-symbol-reversed.svg"
              alt=""
              width={26}
              height={26}
              loading="eager"
              className="w-6 h-6"
            />
            <span className="font-display font-black text-2xl tracking-[0.02em] uppercase leading-none">
              BATCH
            </span>
          </div>
          <p className="text-sm text-soft-grey/80 max-w-md">
            {pickText(COPY.footer.tagline, locale)}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-sm uppercase tracking-wide">
          <Link href="/shop" className="hover:text-brick-red transition-colors">
            {pickText(COPY.nav.shop, locale)}
          </Link>
          <Link href="/order" className="hover:text-brick-red transition-colors">
            {pickText(COPY.nav.order, locale)}
          </Link>
          <Link href="/sizes" className="hover:text-brick-red transition-colors">
            {pickText(COPY.nav.sizes, locale)}
          </Link>
          <Link href="/track" className="hover:text-brick-red transition-colors">
            {pickText(COPY.nav.track, locale)}
          </Link>
          <Link
            href="/size-guide"
            className="hover:text-brick-red transition-colors"
          >
            {pickText(COPY.nav.sizeGuide, locale)}
          </Link>
          <Link
            href="/#contact"
            className="hover:text-brick-red transition-colors"
          >
            {pickText(COPY.nav.contact, locale)}
          </Link>
          <a
            data-testid="footer-whatsapp-cta"
            href={formatWhatsAppUrl(DEFAULT_OWNER_WHATSAPP)}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-carbon text-xs uppercase tracking-wider hover:bg-cream-white transition-colors"
          >
            {pickText(COPY.contact.whatsappCta, locale)}
          </a>
        </div>
      </div>

      <div
        aria-label="Batch architectural pattern"
        className="w-full h-32 border-t border-carbon/25 bg-cream-white"
        style={{
          backgroundImage: "url('/brand/pattern-swiss-batch.svg')",
          backgroundRepeat: "repeat",
          backgroundSize: "256px 256px",
          backgroundPosition: "center top",
        }}
      />
    </footer>
  );
}
