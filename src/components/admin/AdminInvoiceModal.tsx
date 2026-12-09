"use client";

import React, { useEffect, useMemo } from "react";
import Image from "next/image";
import type {
  AdminOrderWithReceipt,
  InstaPaySettings,
} from "@/lib/supabase/payments";

interface AdminInvoiceModalProps {
  order: AdminOrderWithReceipt;
  productNames: Record<string, string>;
  instapay: InstaPaySettings | null;
  onClose: () => void;
}

const PAID_STATUS_LABELS: Record<string, string> = {
  unpaid: "Unpaid",
  awaiting_verification: "Awaiting InstaPay Verification",
  paid: "Paid (Confirmed)",
};

const PHASE_LABELS: Record<string, string> = {
  new: "New",
  proof_sent: "Proof Sent",
  approved: "Approved",
  in_production: "In Production",
  ready: "Ready",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function AdminInvoiceModal({
  order,
  productNames,
  instapay,
  onClose,
}: AdminInvoiceModalProps) {
  useEffect(() => {
    document.body.dataset.printingInvoice = "true";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      delete document.body.dataset.printingInvoice;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  const totalEgp = Number(order.total_egp || 0);
  const depositDueEgp = Number(order.deposit_due_egp || 0);
  const balanceDueEgp = Math.max(0, totalEgp - depositDueEgp);

  const sizeTotals = useMemo(() => {
    const counts = new Map<string, number>();
    if (order.size_entries.length > 0) {
      for (const entry of order.size_entries) {
        const key = (entry.size || "Unspecified").toUpperCase();
        counts.set(key, (counts.get(key) ?? 0) + Number(entry.qty || 0));
      }
    } else {
      for (const item of order.items) {
        const key = (item.size || "Unspecified").toUpperCase();
        counts.set(key, (counts.get(key) ?? 0) + Number(item.qty || 0));
      }
    }
    return Array.from(counts.entries());
  }, [order.items, order.size_entries]);

  const totalPieces = sizeTotals.reduce((sum, [, qty]) => sum + qty, 0);

  const issuedDate = order.created_at
    ? new Date(order.created_at).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : new Date().toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      });

  const paidConfirmedDate = order.paid_confirmed_at
    ? new Date(order.paid_confirmed_at).toLocaleDateString("en-GB", {
        year: "numeric",
        month: "short",
        day: "numeric",
      })
    : null;

  return (
    <div
      data-testid="invoice-preview-modal"
      data-invoice-overlay="true"
      role="dialog"
      aria-modal="true"
      aria-label={`Invoice for order ${order.code}`}
      className="fixed inset-0 z-50 bg-carbon/60 flex items-start justify-center overflow-y-auto p-4 sm:p-8"
    >
      <div
        data-invoice-sheet="true"
        className="w-full max-w-3xl bg-cream-white text-press-black rounded-[6px] border-2 border-carbon p-6 sm:p-10 space-y-8 my-auto"
      >
        {/* Top Action Bar (screen only) */}
        <div
          data-invoice-hide-print="true"
          className="flex flex-wrap items-center justify-between gap-3 border-b border-carbon/15 pb-4"
        >
          <p className="text-xs uppercase tracking-widest text-press-black">
            Invoice Print Preview · Save as PDF or Print
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-testid="invoice-trigger-print"
              onClick={() => window.print()}
              className="px-5 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-soft-grey"
            >
              Print / Save PDF
            </button>
            <button
              type="button"
              data-testid="invoice-close-btn"
              onClick={onClose}
              className="px-4 py-2 rounded-[100px] border border-carbon/25 text-carbon bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-soft-grey"
            >
              Close
            </button>
          </div>
        </div>

        {/* Invoice Brand Header */}
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b-2 border-carbon pb-6">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2.5 text-carbon">
              <Image
                src="/brand/batch-symbol.svg"
                alt=""
                width={32}
                height={32}
                unoptimized
                className="w-8 h-8"
              />
              <span className="font-display font-black text-4xl leading-none tracking-[0.02em] uppercase">
                BATCH
              </span>
            </div>
            <p className="text-xs uppercase tracking-widest text-press-black">
              Cairo Senior Drops · Bespoke Group Merch
            </p>
            <p className="text-xs text-press-black/80">
              batch.abdullahzidan.me · WhatsApp +20 122 269 6632
            </p>
          </div>

          <div className="sm:text-end space-y-1">
            <p className="font-display font-black text-2xl uppercase tracking-[0.02em] text-brick-red">
              INVOICE
            </p>
            <p
              data-testid="invoice-order-code"
              className="text-base uppercase text-carbon"
            >
              {order.code}
            </p>
            <p className="text-xs text-press-black/80">Issued: {issuedDate}</p>
            <span className="inline-block px-3 py-0.5 rounded-[100px] border border-carbon/30 bg-soft-grey text-[11px] uppercase text-carbon">
              Phase: {PHASE_LABELS[order.status] ?? order.status}
            </span>
          </div>
        </div>

        {/* Customer & University Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4 space-y-1">
            <p className="text-[11px] uppercase tracking-widest text-press-black/75">
              Billed To (Batch Rep)
            </p>
            <p className="text-base text-carbon uppercase">
              {order.customer_name}
            </p>
            <p className="text-xs text-press-black" dir="ltr">
              {order.customer_phone}
            </p>
            {order.address && (
              <p className="text-xs text-press-black/80 pt-1">
                Address: {order.address}
              </p>
            )}
          </div>

          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4 space-y-1">
            <p className="text-[11px] uppercase tracking-widest text-press-black/75">
              University &amp; Batch
            </p>
            <p className="text-base text-carbon uppercase">
              {order.university || "—"}
            </p>
            <p className="text-xs text-press-black">
              {order.faculty ? `Faculty: ${order.faculty}` : "Faculty: —"}
              {order.batch_year ? ` · Class of ${order.batch_year}` : ""}
            </p>
            {order.notes && (
              <p className="text-xs text-press-black/80 pt-1">
                Notes: {order.notes}
              </p>
            )}
          </div>
        </div>

        {/* Line Items Table */}
        <div className="space-y-2">
          <h2 className="text-sm uppercase tracking-widest text-carbon">
            Line Items
          </h2>
          <div className="rounded-[6px] border border-carbon/20 overflow-hidden">
            <table className="w-full text-start border-collapse text-xs">
              <thead>
                <tr className="bg-soft-grey border-b border-carbon/20 text-carbon uppercase">
                  <th className="py-2.5 px-3 text-start">Item</th>
                  <th className="py-2.5 px-3 text-start">Size</th>
                  <th className="py-2.5 px-3 text-end">Qty</th>
                  <th className="py-2.5 px-3 text-end">Unit (EGP)</th>
                  <th className="py-2.5 px-3 text-end">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {order.items.length > 0 ? (
                  order.items.map((item) => {
                    const label =
                      (item.product_id && productNames[item.product_id]) ||
                      "Bespoke Batch Garment";
                    const unit = Number(item.unit_price_egp || 0);
                    const qty = Number(item.qty || 0);
                    return (
                      <tr
                        key={item.id}
                        className="border-b border-carbon/10 last:border-b-0"
                      >
                        <td className="py-2.5 px-3 text-carbon">{label}</td>
                        <td className="py-2.5 px-3 uppercase">
                          {item.size || "—"}
                        </td>
                        <td className="py-2.5 px-3 text-end">{qty}</td>
                        <td className="py-2.5 px-3 text-end">LE {unit}</td>
                        <td className="py-2.5 px-3 text-end text-carbon">
                          LE {unit * qty}
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td className="py-2.5 px-3 text-carbon">
                      Bespoke Senior Batch Order ({order.code})
                    </td>
                    <td className="py-2.5 px-3 uppercase">Mixed</td>
                    <td className="py-2.5 px-3 text-end">
                      {totalPieces || "—"}
                    </td>
                    <td className="py-2.5 px-3 text-end">—</td>
                    <td className="py-2.5 px-3 text-end text-carbon">
                      LE {totalEgp}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Size Breakdown */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm uppercase tracking-widest text-carbon">
              Size Breakdown
            </h2>
            <span className="text-xs uppercase text-press-black">
              Total Pieces: {totalPieces}
            </span>
          </div>

          {sizeTotals.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {sizeTotals.map(([size, qty]) => (
                <span
                  key={size}
                  className="px-3.5 py-1 rounded-[100px] border border-carbon/25 bg-soft-grey text-xs uppercase text-carbon"
                >
                  {size}: {qty}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-press-black/75">
              No individual size entries recorded yet.
            </p>
          )}

          {order.size_entries.length > 0 && (
            <div className="rounded-[6px] border border-carbon/15 overflow-hidden">
              <table className="w-full text-start border-collapse text-xs">
                <thead>
                  <tr className="bg-soft-grey border-b border-carbon/15 text-carbon uppercase">
                    <th className="py-2 px-3 text-start">Classmate Name</th>
                    <th className="py-2 px-3 text-start">Size</th>
                    <th className="py-2 px-3 text-end">Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {order.size_entries.map((entry) => (
                    <tr
                      key={entry.id}
                      className="border-b border-carbon/10 last:border-b-0"
                    >
                      <td className="py-2 px-3 text-carbon">{entry.name}</td>
                      <td className="py-2 px-3 uppercase">{entry.size}</td>
                      <td className="py-2 px-3 text-end">{entry.qty}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Totals & InstaPay Payment Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t-2 border-carbon pt-6">
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4 space-y-2">
            <p className="text-[11px] uppercase tracking-widest text-press-black/75">
              Payment Method &amp; Status
            </p>
            <p className="text-xs uppercase text-carbon">
              InstaPay Only (No COD / No Card)
            </p>
            <div>
              <span
                data-testid="invoice-paid-status"
                className={`inline-block px-3.5 py-1 rounded-[100px] border text-xs uppercase ${
                  order.paid_status === "paid"
                    ? "border-carbon bg-cream-white text-carbon"
                    : "border-brick-red bg-cream-white text-brick-red"
                }`}
              >
                {PAID_STATUS_LABELS[order.paid_status] ?? order.paid_status}
              </span>
            </div>
            {paidConfirmedDate && (
              <p className="text-[11px] text-press-black/80">
                Confirmed on {paidConfirmedDate}
              </p>
            )}
            {instapay && (instapay.handle || instapay.number) && (
              <p className="text-[11px] text-press-black/80 pt-1">
                InstaPay:{" "}
                {[instapay.handle, instapay.number].filter(Boolean).join(" · ")}
              </p>
            )}
          </div>

          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="uppercase text-press-black/80">Order Total</span>
              <span data-testid="invoice-total" className="text-base text-carbon">
                LE {totalEgp}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="uppercase text-press-black/80">
                Deposit Due ({order.deposit_percent}%)
              </span>
              <span data-testid="invoice-deposit" className="text-carbon">
                LE {depositDueEgp}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-carbon/20 pt-2">
              <span className="uppercase text-carbon">Balance Due</span>
              <span
                data-testid="invoice-balance"
                className="text-base text-brick-red"
              >
                LE {balanceDueEgp}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Note */}
        <p className="text-[11px] text-press-black/75 border-t border-carbon/15 pt-4">
          Production starts only after the customer approves the design proof.
          Receipt upload is evidence of transfer; payment is confirmed by Batch
          upon bank verification.
        </p>
      </div>
    </div>
  );
}
