"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  SketchBoxIcon,
  SketchGroupIcon,
  SketchHoodieIcon,
  SketchMessageIcon,
  SketchProofStampIcon,
  SketchUploadIcon,
} from "@/components/SketchIcons";
import {
  SwissDividerBand,
  SwissSectionUnderlay,
} from "@/components/SwissPattern";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { GALLERY_SLOT_IMAGES } from "@/lib/images/slots";
import { COPY, pickText } from "@/lib/i18n/copy";
import {
  DEFAULT_OWNER_WHATSAPP,
  fetchStorefrontExtras,
  formatWhatsAppUrl,
  sendContactMessage,
} from "@/lib/supabase/storefront";
import type { FaqItem, GalleryItem } from "@/types/database";

const STEP_ICONS = [
  SketchUploadIcon,
  SketchProofStampIcon,
  SketchGroupIcon,
  SketchBoxIcon,
];

const KEPT_BAZAAR_PHOTOS = [
  "/images/gallery/batch-01.jpg",
  "/images/gallery/batch-02.jpg",
  "/images/gallery/batch-04.jpg",
] as const;

export default function HomePage() {
  const { locale } = useLocale();
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_OWNER_WHATSAPP);
  const [heroSubheadOverride, setHeroSubheadOverride] = useState<{
    en: string;
    ar: string;
  }>({ en: "", ar: "" });
  const [announcement, setAnnouncement] = useState<{
    enabled: boolean;
    textEn: string;
    textAr: string;
  }>({ enabled: false, textEn: "", textAr: "" });
  const [configured, setConfigured] = useState(false);

  const heroVideoRef = useRef<HTMLVideoElement | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [messageText, setMessageText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "ok" | "err";
    text: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    fetchStorefrontExtras().then((res) => {
      if (!active) return;
      setConfigured(res.configured);
      setFaqs(res.faqs);
      setGallery(res.gallery);
      setWhatsappNumber(res.whatsappNumber || DEFAULT_OWNER_WHATSAPP);
      setHeroSubheadOverride({
        en: res.heroSubheadEn,
        ar: res.heroSubheadAr,
      });
      setAnnouncement(res.announcement);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const video = heroVideoRef.current;
    if (!video) return;

    video.defaultMuted = true;
    video.muted = true;
    video.playsInline = true;
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.setAttribute("webkit-playsinline", "");

    const startPlayback = () => {
      void video.play().catch(() => {
        // Browsers may defer until enough media data buffers
      });
    };

    startPlayback();
    video.addEventListener("canplay", startPlayback);
    return () => {
      video.removeEventListener("canplay", startPlayback);
    };
  }, []);

  async function handleContactSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setSubmitting(true);
    const result = await sendContactMessage(name, phone, messageText);
    setSubmitting(false);

    if (result.ok) {
      setName("");
      setPhone("");
      setMessageText("");
      setFeedback({
        type: "ok",
        text: pickText(COPY.contact.sentSuccess, locale),
      });
    } else {
      setFeedback({
        type: "err",
        text: result.error ?? pickText(COPY.contact.notConfigured, locale),
      });
    }
  }

  const waUrl = formatWhatsAppUrl(whatsappNumber || DEFAULT_OWNER_WHATSAPP);
  const resolvedHeroSubhead =
    locale === "ar"
      ? heroSubheadOverride.ar.trim() || pickText(COPY.hero.subhead, locale)
      : heroSubheadOverride.en.trim() || pickText(COPY.hero.subhead, locale);
  const announcementText =
    locale === "ar"
      ? announcement.textAr.trim() || announcement.textEn.trim()
      : announcement.textEn.trim() || announcement.textAr.trim();

  // Group admin-added gallery rows by batch_label so multi-photo batches display together
  const groupedGallery = gallery.reduce<
    Array<{ label: string; items: GalleryItem[] }>
  >((acc, item) => {
    const label = (item.batch_label || "").trim() || "Batch";
    const existing = acc.find((g) => g.label === label);
    if (existing) {
      existing.items.push(item);
    } else {
      acc.push({ label, items: [item] });
    }
    return acc;
  }, []);

  return (
    <main className="w-full bg-cream-white">
      {announcement.enabled && announcementText && (
        <div
          data-testid="site-announcement-bar"
          className="w-full bg-carbon text-cream-white border-b border-carbon/20 px-4 py-2.5 text-center text-xs font-mono uppercase tracking-wider"
        >
          {announcementText}
        </div>
      )}
      {/* Hero — Flying Papers poster style over full-bleed first-drop video */}
      <section className="relative w-full overflow-hidden border-b border-carbon/15 bg-carbon px-4 sm:px-6 py-16 sm:py-24">
        <video
          ref={heroVideoRef}
          data-testid="hero-video"
          src="/videos/first-drop.mp4"
          autoPlay
          muted
          loop
          playsInline
          controls={false}
          disablePictureInPicture
          disableRemotePlayback
          preload="auto"
          poster="/videos/first-drop-poster.jpg"
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 min-w-full min-h-[340%] w-auto h-auto object-cover object-center pointer-events-none"
        />

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-carbon/45 pointer-events-none"
        />

        <div className="relative z-10 max-w-5xl mx-auto flex flex-col items-center text-center gap-6">
          <p className="text-xs tracking-widest uppercase text-press-black px-4 py-1.5 rounded-[100px] border border-carbon/25 bg-cream-white">
            {pickText(COPY.hero.eyebrow, locale)}
          </p>

          <h1 className="font-display font-black text-[clamp(4.5rem,18vw,13rem)] leading-[0.84] tracking-[0.02em] uppercase text-cream-white select-none">
            {pickText(COPY.hero.headline, locale)}
          </h1>

          <div className="flex items-center justify-center text-cream-white">
            <SketchHoodieIcon className="w-16 h-16" />
          </div>

          <p
            data-testid="hero-tagline"
            className="text-base sm:text-lg text-cream-white max-w-xl leading-relaxed"
          >
            {resolvedHeroSubhead}
          </p>

          <Link
            href="/shop"
            className="inline-flex items-center justify-center px-8 py-3.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-base uppercase tracking-wider hover:bg-soft-grey transition-colors"
          >
            {pickText(COPY.hero.cta, locale)}
          </Link>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="relative w-full overflow-hidden border-b border-carbon/15 bg-cream-white"
      >
        <SwissSectionUnderlay testId="how-it-works-swiss-underlay" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-20 sm:py-24">
          <h2 className="inline-block font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase text-carbon bg-cream-white px-4 py-2 -ms-4 mb-10 rounded-[6px]">
            {pickText(COPY.howItWorks.heading, locale)}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COPY.howItWorks.steps.map((step, idx) => {
              const Icon = STEP_ICONS[idx];
              return (
                <div
                  key={step.num}
                  className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 flex flex-col gap-4"
                >
                  <div className="flex items-center justify-between text-carbon">
                    <span className="text-xs px-3 py-1 rounded-[100px] border border-carbon/30 bg-cream-white">
                      {step.num}
                    </span>
                    <Icon className="w-9 h-9 text-carbon" />
                  </div>
                  <h3 className="text-xl text-carbon uppercase leading-tight">
                    {pickText(step.title, locale)}
                  </h3>
                  <p className="text-sm text-press-black leading-relaxed">
                    {pickText(step.body, locale)}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Past Batches Gallery (swap-ready slots until live DB items load; credits Broke Millionaires) */}
      <section
        id="gallery"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-b border-carbon/15"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <h2 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
            {pickText(COPY.gallery.heading, locale)}
          </h2>
          <p className="text-sm text-press-black max-w-md">
            {pickText(COPY.gallery.bazaarCredit, locale)}
          </p>
        </div>

        <div className="space-y-6">
          <article
            data-testid="past-batch-entry"
            className="bg-soft-grey rounded-[6px] border border-carbon/15 overflow-hidden"
          >
            <div className="p-5 sm:p-6 border-b border-carbon/15 space-y-2">
              <span className="inline-block text-xs font-mono uppercase px-3 py-1 rounded-[100px] border border-carbon/30 bg-cream-white text-carbon">
                {pickText(COPY.gallery.featuredBatch.badge, locale)}
              </span>
              <h3 className="font-display font-black text-2xl sm:text-3xl tracking-[0.02em] uppercase text-carbon">
                {pickText(COPY.gallery.featuredBatch.title, locale)}
              </h3>
              <p className="text-sm text-press-black max-w-2xl leading-relaxed">
                {pickText(COPY.gallery.featuredBatch.description, locale)}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 sm:p-6">
              {KEPT_BAZAAR_PHOTOS.map((src, idx) => {
                const photoSrc = GALLERY_SLOT_IMAGES.includes(src)
                  ? src
                  : GALLERY_SLOT_IMAGES[idx] ?? src;
                const altText = pickText(
                  COPY.gallery.featuredBatch.photoAlts[idx],
                  locale
                );
                return (
                  <div
                    key={photoSrc}
                    className="relative w-full aspect-[4/5] bg-cream-white rounded-[6px] border border-carbon/15 overflow-hidden"
                  >
                    <Image
                      src={photoSrc}
                      alt={altText}
                      fill
                      unoptimized
                      className="object-cover object-top"
                    />
                  </div>
                );
              })}
            </div>
          </article>

          {groupedGallery.map((group) => (
            <article
              key={group.label}
              data-testid="admin-past-batch-entry"
              className="bg-soft-grey rounded-[6px] border border-carbon/15 overflow-hidden"
            >
              <div className="p-5 sm:p-6 border-b border-carbon/15 space-y-1.5">
                <h3 className="font-display font-black text-2xl sm:text-3xl tracking-[0.02em] uppercase text-carbon">
                  {group.label}
                </h3>
                {group.items[0] && (
                  <p className="text-sm text-press-black max-w-2xl leading-relaxed">
                    {locale === "ar"
                      ? group.items[0].caption_ar || group.items[0].caption_en
                      : group.items[0].caption_en}
                  </p>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-5 sm:p-6">
                {group.items.map((item, idx) => (
                  <figure
                    key={item.id}
                    className="bg-cream-white rounded-[6px] border border-carbon/15 overflow-hidden"
                  >
                    <div className="relative w-full aspect-[4/5] bg-cream-white">
                      <Image
                        src={
                          item.image_path ||
                          GALLERY_SLOT_IMAGES[idx % GALLERY_SLOT_IMAGES.length]
                        }
                        alt={
                          locale === "ar"
                            ? item.caption_ar || item.caption_en || group.label
                            : item.caption_en || group.label
                        }
                        fill
                        unoptimized
                        className="object-cover object-top"
                      />
                    </div>
                    {(item.caption_en || item.caption_ar) &&
                      group.items.length > 1 && (
                        <figcaption className="p-3 text-xs text-press-black">
                          {locale === "ar"
                            ? item.caption_ar || item.caption_en
                            : item.caption_en}
                        </figcaption>
                      )}
                  </figure>
                ))}
              </div>
            </article>
          ))}

          {gallery.length === 0 && (
            <p className="text-xs font-mono text-press-black/75">
              {pickText(COPY.gallery.empty, locale)}
            </p>
          )}
        </div>
      </section>

      <SwissDividerBand />

      {/* Delivery & Production Policy */}
      <section
        id="delivery-policy"
        className="relative w-full overflow-hidden border-b border-carbon/15 bg-cream-white"
      >
        <SwissSectionUnderlay testId="delivery-policy-swiss-underlay" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16 space-y-8">
          <div className="inline-block bg-cream-white/95 border border-carbon/10 rounded-[6px] p-4 sm:p-5 space-y-4">
            <h2 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
              {pickText(COPY.deliveryPolicy.heading, locale)}
            </h2>
            <p className="text-sm sm:text-base text-carbon border-s-2 border-brick-red ps-4">
              {pickText(COPY.deliveryPolicy.proofNote, locale)}
            </p>
          </div>

          <ol className="grid grid-cols-1 md:grid-cols-2 gap-6 list-none p-0 m-0">
            {COPY.deliveryPolicy.sections.map((section) => (
              <li
                key={section.num}
                className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 sm:p-8 space-y-3"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono px-3 py-1 rounded-[100px] border border-carbon/30 bg-cream-white text-carbon">
                    {section.num}
                  </span>
                  <h3 className="text-xl text-carbon uppercase">
                    {pickText(section.title, locale)}
                  </h3>
                </div>
                <p className="text-sm sm:text-base text-press-black leading-relaxed">
                  {pickText(section.body, locale)}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section
        id="faq"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-b border-carbon/15"
      >
        <h2 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase text-carbon mb-8">
          {pickText(COPY.faq.heading, locale)}
        </h2>

        {faqs.length === 0 ? (
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8">
            <p className="text-sm text-press-black">
              {pickText(COPY.faq.empty, locale)}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {faqs.map((faq) => (
              <div
                key={faq.id}
                className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-2"
              >
                <h3 className="text-lg text-carbon">
                  {locale === "ar" ? faq.question_ar : faq.question_en}
                </h3>
                <p className="text-sm text-press-black leading-relaxed">
                  {locale === "ar" ? faq.answer_ar : faq.answer_en}
                </p>
              </div>
            ))}
          </div>
        )}
      </section>

      <SwissDividerBand />

      {/* Contact / Start Your Batch */}
      <section
        id="contact"
        className="relative w-full overflow-hidden bg-cream-white"
      >
        <SwissSectionUnderlay testId="contact-swiss-underlay" />

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
            <div className="space-y-5 bg-cream-white/95 border border-carbon/10 rounded-[6px] p-5 sm:p-6">
              <div className="flex items-center gap-3 text-carbon">
                <SketchMessageIcon className="w-10 h-10" />
                <h2 className="font-display font-black text-4xl sm:text-5xl leading-[0.88] tracking-[0.02em] uppercase">
                  {pickText(COPY.contact.heading, locale)}
                </h2>
              </div>

              <p className="text-base text-press-black leading-relaxed max-w-md">
                {pickText(COPY.contact.subtitle, locale)}
              </p>

              {waUrl && (
                <div className="space-y-2 pt-1">
                  <a
                    data-testid="whatsapp-direct-cta"
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2.5 px-7 py-3 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-sm uppercase tracking-wider hover:bg-soft-grey transition-colors"
                  >
                    <SketchMessageIcon className="w-4 h-4 shrink-0" />
                    <span>{pickText(COPY.contact.whatsappCta, locale)}</span>
                  </a>
                  <p className="text-xs font-mono text-press-black/80">
                    {pickText(COPY.contact.whatsappDirectNote, locale)}{" "}
                    <span dir="ltr">{whatsappNumber || DEFAULT_OWNER_WHATSAPP}</span>
                  </p>
                </div>
              )}
            </div>

          <form
            onSubmit={handleContactSubmit}
            className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4"
          >
            <div>
              <label
                htmlFor="contact-name"
                className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
              >
                {pickText(COPY.contact.nameLabel, locale)}
              </label>
              <input
                id="contact-name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="contact-phone"
                className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
              >
                {pickText(COPY.contact.phoneLabel, locale)}
              </label>
              <input
                id="contact-phone"
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
              />
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
              >
                {pickText(COPY.contact.messageLabel, locale)}
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
              />
            </div>

            {!configured && (
              <p className="text-xs text-press-black">
                {pickText(COPY.contact.notConfigured, locale)}
              </p>
            )}

            {feedback && (
              <p
                className={`text-xs ${
                  feedback.type === "ok" ? "text-carbon" : "text-brick-red"
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting || !configured}
              className="px-7 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-sm uppercase tracking-wider disabled:opacity-50 cursor-pointer hover:bg-cream-white/70 transition-colors"
            >
              {submitting
                ? pickText(COPY.contact.sending, locale)
                : pickText(COPY.contact.submit, locale)}
            </button>
          </form>
          </div>
        </div>
      </section>
    </main>
  );
}
