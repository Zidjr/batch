"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { SketchBoxIcon, SketchProofStampIcon } from "@/components/SketchIcons";
import { SwissPageHeader } from "@/components/SwissPattern";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import {
  trackOrderByCodeAndPhone,
  type TrackedOrderBundle,
} from "@/lib/supabase/orders";
import { submitCustomerProofDecision } from "@/lib/supabase/proofs";

const PIPELINE_STEPS = [
  "new",
  "proof_sent",
  "approved",
  "in_production",
  "ready",
  "delivered",
] as const;

function TrackOrderContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();

  const [code, setCode] = useState(searchParams.get("code") ?? "");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [bundle, setBundle] = useState<TrackedOrderBundle | null>(null);
  const [notFound, setNotFound] = useState(false);

  const [proofComment, setProofComment] = useState("");
  const [proofBusy, setProofBusy] = useState(false);
  const [proofError, setProofError] = useState<string | null>(null);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setNotFound(false);
    setProofError(null);
    const res = await trackOrderByCodeAndPhone(code, phone);
    setLoading(false);

    if (res.error || !res.data) {
      setBundle(null);
      setNotFound(true);
      return;
    }

    setBundle(res.data);
  }

  async function handleProofDecision(
    proofId: string,
    decision: "approved" | "changes_requested"
  ) {
    if (!bundle?.order) return;
    setProofError(null);
    if (decision === "changes_requested" && !proofComment.trim()) {
      setProofError("Please enter a comment describing the requested changes.");
      return;
    }

    setProofBusy(true);
    const res = await submitCustomerProofDecision(
      bundle.order.code,
      phone,
      proofId,
      decision,
      proofComment
    );
    setProofBusy(false);

    if (res.error) {
      setProofError(res.error);
      return;
    }

    setProofComment("");
    const refreshed = await trackOrderByCodeAndPhone(bundle.order.code, phone);
    if (refreshed.data) {
      setBundle(refreshed.data);
    }
  }

  const order = bundle?.order;
  const activeStepIdx = order
    ? PIPELINE_STEPS.indexOf(order.status as (typeof PIPELINE_STEPS)[number])
    : -1;
  const balanceDue = order
    ? Math.max(0, Number(order.total_egp) - Number(order.deposit_due_egp))
    : 0;
  const latestProof = bundle?.proofs?.[0] ?? null;

  const proofProgress = [
    {
      label: COPY.track.proofSteps.uploaded,
      done: Boolean(order?.design_file_path || latestProof),
    },
    {
      label: COPY.track.proofSteps.proofReady,
      done: Boolean(latestProof),
    },
    {
      label: COPY.track.proofSteps.approved,
      done:
        latestProof?.status === "approved" ||
        ["approved", "in_production", "ready", "delivered"].includes(
          order?.status ?? ""
        ),
    },
    {
      label: COPY.track.proofSteps.inProduction,
      done: ["in_production", "ready", "delivered"].includes(
        order?.status ?? ""
      ),
    },
  ];

  return (
    <>
      <SwissPageHeader maxWidthClass="max-w-4xl">
        <div className="flex items-center gap-3 text-carbon">
          <SketchBoxIcon className="w-8 h-8" />
          <h1 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase">
            {pickText(COPY.track.heading, locale)}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-press-black max-w-2xl">
          {pickText(COPY.track.subtitle, locale)}
        </p>
      </SwissPageHeader>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">

      <form
        onSubmit={handleLookup}
        className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:items-end"
      >
        <div>
          <label
            htmlFor="track-code"
            className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
          >
            {pickText(COPY.track.codeLabel, locale)}
          </label>
          <input
            id="track-code"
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
            htmlFor="track-phone"
            className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
          >
            {pickText(COPY.track.phoneLabel, locale)}
          </label>
          <input
            id="track-phone"
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80"
        >
          {pickText(COPY.track.lookupBtn, locale)}
        </button>
      </form>

      {notFound && (
        <div
          data-testid="track-not-found"
          role="alert"
          className="bg-soft-grey rounded-[6px] border border-brick-red p-5 text-sm text-brick-red"
        >
          {pickText(COPY.track.notFound, locale)}
        </div>
      )}

      {bundle && order && (
        <div data-testid="tracked-order-panel" className="space-y-6">
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-carbon/15 pb-4">
              <div>
                <p className="text-2xl font-display font-black text-carbon">
                  {order.code}
                </p>
                <p className="text-xs text-press-black">
                  {[order.university, order.faculty, order.batch_year]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Link
                  href={`/sizes?code=${encodeURIComponent(order.code)}`}
                  className="px-5 py-2 rounded-[100px] border border-carbon/25 bg-cream-white text-xs uppercase tracking-wider text-carbon hover:border-brick-red hover:text-brick-red"
                >
                  {pickText(COPY.order.collectSizesLink, locale)}
                </Link>
                {order.paid_status !== "paid" && (
                  <Link
                    href={`/checkout?code=${encodeURIComponent(order.code)}`}
                    className="px-5 py-2 rounded-[100px] border-2 border-brick-red bg-cream-white text-xs uppercase tracking-wider text-brick-red hover:bg-soft-grey"
                  >
                    {pickText(COPY.track.payInstaPayCta, locale)}
                  </Link>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs uppercase tracking-wider text-carbon">
                {pickText(COPY.track.statusPipeline, locale)}
              </p>
              <div
                data-testid="order-status-stepper"
                className="flex flex-wrap gap-2"
              >
                {PIPELINE_STEPS.map((step, idx) => {
                  const active = idx <= activeStepIdx;
                  const current = step === order.status;
                  return (
                    <span
                      key={step}
                      className={`px-3.5 py-1.5 rounded-[100px] text-xs uppercase tracking-wider ${
                        current
                          ? "border-2 border-brick-red text-brick-red bg-cream-white"
                          : active
                          ? "border border-carbon text-carbon bg-cream-white"
                          : "border border-carbon/20 text-press-black/50 bg-cream-white/50"
                      }`}
                    >
                      {pickText(COPY.track.statuses[step], locale)}
                    </span>
                  );
                })}
                {order.status === "cancelled" && (
                  <span className="px-3.5 py-1.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase">
                    {pickText(COPY.track.statuses.cancelled, locale)}
                  </span>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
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
                <p className="text-sm text-carbon">
                  {pickText(
                    COPY.track.paidStatuses[order.paid_status],
                    locale
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Design Proof Review & Approval Gate */}
          <div
            data-testid="proof-review-panel"
            className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4"
          >
            <div className="flex items-center gap-2.5 text-carbon">
              <SketchProofStampIcon className="w-6 h-6" />
              <h2 className="text-xl uppercase">
                {pickText(COPY.track.proofTitle, locale)}
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {proofProgress.map((p) => (
                <span
                  key={p.label.en}
                  className={`px-3.5 py-1 rounded-[100px] text-xs uppercase ${
                    p.done
                      ? "border border-carbon bg-cream-white text-carbon"
                      : "border border-carbon/20 bg-cream-white/50 text-press-black/50"
                  }`}
                >
                  {pickText(p.label, locale)}
                </span>
              ))}
            </div>

            {!latestProof ? (
              <p className="text-xs text-press-black">
                {pickText(COPY.track.noProofYet, locale)}
              </p>
            ) : (
              <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    data-testid="customer-proof-status"
                    className="text-xs uppercase px-3 py-1 rounded-[100px] border border-brick-red text-brick-red"
                  >
                    {pickText(
                      COPY.track.proofStatusLabels[latestProof.status],
                      locale
                    )}
                  </span>
                  <span className="text-xs text-press-black/70">
                    {latestProof.file_path}
                  </span>
                </div>

                {latestProof.comment && (
                  <p className="text-sm text-press-black">
                    {latestProof.comment}
                  </p>
                )}

                {latestProof.status === "sent" && (
                  <div className="space-y-3 pt-2 border-t border-carbon/10">
                    <div>
                      <label
                        htmlFor="proof-change-comment"
                        className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
                      >
                        {pickText(COPY.track.changeCommentLabel, locale)}
                      </label>
                      <input
                        id="proof-change-comment"
                        type="text"
                        value={proofComment}
                        onChange={(e) => setProofComment(e.target.value)}
                        className="w-full px-3.5 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
                      />
                    </div>

                    {proofError && (
                      <p role="alert" className="text-xs text-brick-red">
                        {proofError}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-3">
                      <button
                        type="button"
                        data-testid="approve-proof-btn"
                        disabled={proofBusy}
                        onClick={() =>
                          handleProofDecision(latestProof.id, "approved")
                        }
                        className="px-6 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-soft-grey"
                      >
                        {pickText(COPY.track.approveProofBtn, locale)}
                      </button>
                      <button
                        type="button"
                        data-testid="request-changes-btn"
                        disabled={proofBusy}
                        onClick={() =>
                          handleProofDecision(
                            latestProof.id,
                            "changes_requested"
                          )
                        }
                        className="px-5 py-2 rounded-[100px] border border-carbon/30 text-carbon bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-soft-grey"
                      >
                        {pickText(COPY.track.requestChangesBtn, locale)}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-3">
            <h2 className="text-lg text-carbon uppercase">
              {pickText(COPY.sizes.entriesTitle, locale)}
            </h2>
            <ul className="divide-y divide-carbon/10 text-sm">
              {bundle.size_entries.map((entry) => (
                <li
                  key={entry.id}
                  className="py-2 flex items-center justify-between"
                >
                  <span className="text-carbon">{entry.name}</span>
                  <span className="text-xs text-press-black">
                    {entry.size} × {entry.qty}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
      </div>
    </>
  );
}

export default function TrackPage() {
  return (
    <main className="w-full flex-1 bg-cream-white">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 h-96" />
          </div>
        }
      >
        <TrackOrderContent />
      </Suspense>
    </main>
  );
}
