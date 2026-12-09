"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SketchUploadIcon } from "@/components/SketchIcons";
import { SwissPageHeader } from "@/components/SwissPattern";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import { trackOrderByCodeAndPhone, type TrackedOrderBundle } from "@/lib/supabase/orders";
import {
  attachPaymentReceipt,
  fetchInstaPaySettings,
  uploadPaymentReceipt,
  type InstaPaySettings,
} from "@/lib/supabase/payments";

function CheckoutContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();

  const [settings, setSettings] = useState<InstaPaySettings>({
    handle: "",
    number: "",
    qr_path: "",
    deposit_percent: 50,
  });

  const [code, setCode] = useState(searchParams.get("code") ?? "");
  const [phone, setPhone] = useState("");
  const [bundle, setBundle] = useState<TrackedOrderBundle | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchInstaPaySettings().then((res) => {
      if (!active) return;
      setSettings(res.data);
    });
    return () => {
      active = false;
    };
  }, []);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLookupError(null);
    setUploadError(null);
    const res = await trackOrderByCodeAndPhone(code, phone);
    if (res.error || !res.data) {
      setBundle(null);
      setLookupError(pickText(COPY.track.notFound, locale));
      return;
    }
    setBundle(res.data);
  }

  async function handleUploadReceipt(e: React.FormEvent) {
    e.preventDefault();
    if (!bundle?.order) return;
    setUploadError(null);

    if (!receiptFile) {
      setUploadError("Please select a receipt image file.");
      return;
    }

    setUploading(true);
    const uploadRes = await uploadPaymentReceipt(bundle.order.code, receiptFile);
    if (uploadRes.error || !uploadRes.path) {
      setUploading(false);
      setUploadError(uploadRes.error ?? "Receipt upload failed.");
      return;
    }

    const attachRes = await attachPaymentReceipt(
      bundle.order.code,
      phone,
      uploadRes.path
    );
    setUploading(false);

    if (attachRes.error || !attachRes.data) {
      setUploadError(attachRes.error ?? "Failed to attach receipt.");
      return;
    }

    const refreshed = await trackOrderByCodeAndPhone(bundle.order.code, phone);
    if (refreshed.data) {
      setBundle(refreshed.data);
    }
    setReceiptFile(null);
  }

  const order = bundle?.order;
  const balanceDue = order
    ? Math.max(0, Number(order.total_egp) - Number(order.deposit_due_egp))
    : 0;
  const hasInstaPayConfigured = Boolean(settings.handle || settings.number);

  return (
    <>
      <SwissPageHeader maxWidthClass="max-w-4xl">
        <span className="inline-block px-4 py-1 rounded-[100px] border border-carbon/30 bg-soft-grey text-xs uppercase tracking-wider text-carbon">
          {pickText(COPY.checkout.onlyMethodBadge, locale)}
        </span>
        <div className="flex items-center gap-3 text-carbon">
          <SketchUploadIcon className="w-8 h-8" />
          <h1 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase">
            {pickText(COPY.checkout.heading, locale)}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-press-black max-w-2xl">
          {pickText(COPY.checkout.subtitle, locale)}
        </p>
      </SwissPageHeader>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">

      {/* Admin-editable InstaPay details from settings */}
      <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-3">
        <h2 className="text-lg text-carbon uppercase">
          {pickText(COPY.checkout.instapayDetailsTitle, locale)}
        </h2>
        {hasInstaPayConfigured ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            {settings.handle && (
              <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3">
                <p className="text-xs uppercase text-press-black/70">
                  {pickText(COPY.checkout.handleLabel, locale)}
                </p>
                <p className="text-carbon">{settings.handle}</p>
              </div>
            )}
            {settings.number && (
              <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3">
                <p className="text-xs uppercase text-press-black/70">
                  {pickText(COPY.checkout.numberLabel, locale)}
                </p>
                <p className="text-carbon">{settings.number}</p>
              </div>
            )}
          </div>
        ) : (
          <p className="text-xs text-press-black">
            {pickText(COPY.checkout.instapayPending, locale)}
          </p>
        )}
      </div>

      <form
        onSubmit={handleLookup}
        className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:items-end"
      >
        <div>
          <label
            htmlFor="checkout-code"
            className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
          >
            {pickText(COPY.track.codeLabel, locale)}
          </label>
          <input
            id="checkout-code"
            type="text"
            required
            placeholder="BCH-XXXXXX"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm uppercase"
          />
        </div>
        <div>
          <label
            htmlFor="checkout-phone"
            className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
          >
            {pickText(COPY.track.phoneLabel, locale)}
          </label>
          <input
            id="checkout-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
          />
        </div>
        <button
          type="submit"
          className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80"
        >
          {pickText(COPY.checkout.findOrderBtn, locale)}
        </button>
      </form>

      {lookupError && (
        <p role="alert" className="text-xs text-brick-red">
          {lookupError}
        </p>
      )}

      {order && (
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3">
              <p className="text-[11px] uppercase text-press-black/70">
                {pickText(COPY.track.totalLabel, locale)}
              </p>
              <p className="text-lg text-carbon">
                {pickText(COPY.shop.currency, locale)} {order.total_egp}
              </p>
            </div>
            <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3">
              <p className="text-[11px] uppercase text-press-black/70">
                {pickText(COPY.track.depositDueLabel, locale)} (
                {order.deposit_percent}%)
              </p>
              <p className="text-lg text-carbon">
                {pickText(COPY.shop.currency, locale)} {order.deposit_due_egp}
              </p>
            </div>
            <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3">
              <p className="text-[11px] uppercase text-press-black/70">
                {pickText(COPY.track.balanceDueLabel, locale)}
              </p>
              <p className="text-lg text-carbon">
                {pickText(COPY.shop.currency, locale)} {balanceDue}
              </p>
            </div>
            <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3">
              <p className="text-[11px] uppercase text-press-black/70">
                {pickText(COPY.track.paidStatusLabel, locale)}
              </p>
              <p
                data-testid="checkout-paid-status"
                className="text-sm text-carbon uppercase"
              >
                {pickText(COPY.track.paidStatuses[order.paid_status], locale)}
              </p>
            </div>
          </div>

          <form onSubmit={handleUploadReceipt} className="space-y-4">
            <div>
              <label
                htmlFor="receipt-file"
                className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
              >
                {pickText(COPY.checkout.receiptLabel, locale)}
              </label>
              <input
                id="receipt-file"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
                className="w-full px-3.5 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-xs"
              />
            </div>

            {uploadError && (
              <p data-testid="receipt-error" role="alert" className="text-xs text-brick-red">
                {uploadError}
              </p>
            )}

            <p className="text-xs text-press-black">
              {pickText(COPY.checkout.awaitingNote, locale)}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={uploading}
                className="px-7 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80 disabled:opacity-50"
              >
                {uploading
                  ? pickText(COPY.checkout.uploadingBtn, locale)
                  : pickText(COPY.checkout.uploadBtn, locale)}
              </button>
              <Link
                href={`/track?code=${encodeURIComponent(order.code)}`}
                className="px-6 py-2.5 rounded-[100px] border border-carbon/25 text-carbon bg-cream-white text-xs uppercase tracking-wider"
              >
                {pickText(COPY.order.trackOrderLink, locale)}
              </Link>
            </div>
          </form>
        </div>
      )}
      </div>
    </>
  );
}

export default function CheckoutPage() {
  return (
    <main className="w-full flex-1 bg-cream-white">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 h-96" />
          </div>
        }
      >
        <CheckoutContent />
      </Suspense>
    </main>
  );
}
