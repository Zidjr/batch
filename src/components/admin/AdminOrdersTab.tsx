"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import {
  buildOrdersCsv,
  updateAdminOrderDetails,
} from "@/lib/supabase/admin-crud";
import { formatWhatsAppUrl } from "@/lib/supabase/storefront";
import type { AdminOrderWithReceipt } from "@/lib/supabase/payments";
import type { OrderStatus } from "@/types/database";

const ORDER_PHASES: Array<{ value: OrderStatus; label: string }> = [
  { value: "new", label: "New (Start Request)" },
  { value: "proof_sent", label: "Proof Sent" },
  { value: "approved", label: "Approved" },
  { value: "in_production", label: "In Production" },
  { value: "ready", label: "Ready" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

type QuickBucket = "all" | "requests" | "active" | "delivered" | "cancelled";

interface AdminOrdersTabProps {
  orders: AdminOrderWithReceipt[];
  loading: boolean;
  busyId: string | null;
  onRefresh: () => Promise<void>;
  onConfirmPaid: (orderId: string) => Promise<void>;
  onSendProof: (
    orderId: string,
    orderCode: string,
    file: File | null,
    comment: string
  ) => Promise<void>;
  onTransitionStatus: (
    orderId: string,
    nextStatus: OrderStatus
  ) => Promise<void>;
  onPrintInvoice: (order: AdminOrderWithReceipt) => void;
}

export function AdminOrdersTab({
  orders,
  loading,
  busyId,
  onRefresh,
  onConfirmPaid,
  onSendProof,
  onTransitionStatus,
  onPrintInvoice,
}: AdminOrdersTabProps) {
  const [search, setSearch] = useState("");
  const [quickBucket, setQuickBucket] = useState<QuickBucket>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [proofFiles, setProofFiles] = useState<Record<string, File | null>>({});
  const [proofComments, setProofComments] = useState<Record<string, string>>(
    {}
  );
  const [phaseDrafts, setPhaseDrafts] = useState<Record<string, OrderStatus>>(
    {}
  );
  const [editingOrderId, setEditingOrderId] = useState<string | null>(null);
  const [editAddress, setEditAddress] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [detailError, setDetailError] = useState<string | null>(null);
  const [savingDetails, setSavingDetails] = useState(false);
  const [lastCsv, setLastCsv] = useState<string | null>(null);

  const counts = useMemo(() => {
    const requests = orders.filter((o) => o.status === "new").length;
    const active = orders.filter((o) =>
      ["proof_sent", "approved", "in_production", "ready"].includes(o.status)
    ).length;
    const delivered = orders.filter((o) => o.status === "delivered").length;
    const cancelled = orders.filter((o) => o.status === "cancelled").length;
    return { all: orders.length, requests, active, delivered, cancelled };
  }, [orders]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (quickBucket === "requests" && o.status !== "new") return false;
      if (
        quickBucket === "active" &&
        !["proof_sent", "approved", "in_production", "ready"].includes(o.status)
      ) {
        return false;
      }
      if (quickBucket === "delivered" && o.status !== "delivered") return false;
      if (quickBucket === "cancelled" && o.status !== "cancelled") return false;
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.customer_phone.toLowerCase().includes(q) ||
        o.university.toLowerCase().includes(q) ||
        o.faculty.toLowerCase().includes(q)
      );
    });
  }, [orders, search, quickBucket, statusFilter]);

  function handleExportCsv() {
    const csv = buildOrdersCsv(filtered);
    setLastCsv(csv);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `batch-orders-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function startEditDetails(order: AdminOrderWithReceipt) {
    setDetailError(null);
    setEditingOrderId(order.id);
    setEditAddress(order.address ?? "");
    setEditNotes(order.notes ?? "");
  }

  async function handleSaveDetails(orderId: string) {
    setDetailError(null);
    setSavingDetails(true);
    const res = await updateAdminOrderDetails(orderId, {
      address: editAddress.trim(),
      notes: editNotes.trim(),
    });
    setSavingDetails(false);
    if (res.error) {
      setDetailError(res.error);
      return;
    }
    setEditingOrderId(null);
    await onRefresh();
  }

  return (
    <section className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h2 className="text-2xl text-carbon uppercase">
          Batches, Start Requests &amp; Order Phases
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search code, name, phone, uni..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <select
            aria-label="Filter by exact phase"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          >
            <option value="all">All phases</option>
            {ORDER_PHASES.map((phase) => (
              <option key={phase.value} value={phase.value}>
                {phase.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            data-testid="export-orders-csv"
            onClick={handleExportCsv}
            className="px-4 py-1.5 rounded-[100px] border border-carbon text-xs uppercase tracking-wider text-carbon cursor-pointer bg-cream-white"
          >
            Export CSV
          </button>
          <button
            type="button"
            onClick={onRefresh}
            className="px-4 py-1.5 rounded-[100px] border border-carbon/25 text-xs uppercase tracking-wider text-carbon cursor-pointer"
          >
            Refresh
          </button>
        </div>
      </div>

      {/* Quick View Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["all", `All (${counts.all})`],
            ["requests", `Start Batch Requests (${counts.requests})`],
            ["active", `Working On (${counts.active})`],
            ["delivered", `Delivered (${counts.delivered})`],
            ["cancelled", `Cancelled (${counts.cancelled})`],
          ] as const
        ).map(([bucket, label]) => (
          <button
            key={bucket}
            type="button"
            data-testid={`orders-bucket-${bucket}`}
            onClick={() => setQuickBucket(bucket)}
            className={`px-4 py-1.5 rounded-[100px] text-xs uppercase tracking-wider cursor-pointer transition-colors ${
              quickBucket === bucket
                ? "border-2 border-brick-red text-brick-red bg-soft-grey"
                : "border border-carbon/20 text-carbon bg-cream-white"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {detailError && (
        <p role="alert" className="text-xs text-brick-red">
          {detailError}
        </p>
      )}

      {lastCsv && (
        <pre
          data-testid="exported-csv-preview"
          className="bg-soft-grey rounded-[6px] border border-carbon/15 p-3 text-[11px] overflow-x-auto text-press-black"
        >
          {lastCsv}
        </pre>
      )}

      {loading ? (
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 text-sm text-press-black">
          Loading orders...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 text-sm text-press-black">
          No matching batches or requests.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((order) => {
            const balanceDue = Math.max(
              0,
              Number(order.total_egp) - Number(order.deposit_due_egp)
            );
            const selectedPhase = phaseDrafts[order.id] ?? order.status;
            const customerWa = formatWhatsAppUrl(order.customer_phone);
            const totalPieces =
              order.size_entries.reduce((s, e) => s + Number(e.qty || 0), 0) ||
              order.items.reduce((s, i) => s + Number(i.qty || 0), 0);

            return (
              <div
                key={order.id}
                data-testid={`admin-order-${order.code}`}
                className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xl font-display font-black text-carbon">
                        {order.code}
                      </span>
                      <span
                        data-testid={`admin-order-status-${order.code}`}
                        className="px-3 py-0.5 rounded-[100px] border border-carbon/25 bg-cream-white text-xs uppercase text-carbon"
                      >
                        {order.status}
                      </span>
                      <span
                        data-testid={`admin-paid-status-${order.code}`}
                        className={`px-3 py-0.5 rounded-[100px] border text-xs uppercase ${
                          order.paid_status === "paid"
                            ? "border-carbon bg-cream-white text-carbon"
                            : "border-brick-red bg-cream-white text-brick-red"
                        }`}
                      >
                        {order.paid_status}
                      </span>
                      {order.status === "new" && (
                        <span className="px-3 py-0.5 rounded-[100px] border border-brick-red bg-cream-white text-[11px] uppercase text-brick-red">
                          Start Batch Request
                        </span>
                      )}
                    </div>

                    <p className="text-sm text-press-black">
                      {order.customer_name} · {order.customer_phone}
                      {order.university ? ` · ${order.university}` : ""}
                      {order.faculty ? ` (${order.faculty})` : ""}
                      {order.batch_year ? ` · Class of ${order.batch_year}` : ""}
                    </p>
                    <p className="text-xs text-press-black/80">
                      Total: LE {order.total_egp} · Deposit due (
                      {order.deposit_percent}%): LE {order.deposit_due_egp} ·
                      Balance: LE {balanceDue}
                      {totalPieces > 0 ? ` · ${totalPieces} pcs` : ""}
                    </p>
                    {(order.address || order.notes) && (
                      <p className="text-xs text-press-black/75">
                        {order.address ? `Address: ${order.address}` : ""}
                        {order.address && order.notes ? " · " : ""}
                        {order.notes ? `Notes: ${order.notes}` : ""}
                      </p>
                    )}

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {customerWa && (
                        <a
                          href={customerWa}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 rounded-[100px] border border-carbon/30 bg-cream-white text-[11px] uppercase text-carbon hover:border-brick-red hover:text-brick-red"
                        >
                          WhatsApp Customer
                        </a>
                      )}
                      {order.design_signed_url && (
                        <a
                          href={order.design_signed_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-3 py-1 rounded-[100px] border border-brick-red bg-cream-white text-[11px] uppercase text-brick-red"
                        >
                          View Customer Design
                        </a>
                      )}
                      <button
                        type="button"
                        data-testid={`print-invoice-${order.code}`}
                        onClick={() => onPrintInvoice(order)}
                        className="px-3.5 py-1 rounded-[100px] border-2 border-brick-red bg-cream-white text-[11px] uppercase tracking-wider text-brick-red cursor-pointer hover:bg-soft-grey"
                      >
                        Print Invoice
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          editingOrderId === order.id
                            ? setEditingOrderId(null)
                            : startEditDetails(order)
                        }
                        className="px-3 py-1 rounded-[100px] border border-carbon/25 bg-cream-white text-[11px] uppercase text-carbon cursor-pointer"
                      >
                        {editingOrderId === order.id
                          ? "Close Notes"
                          : "Edit Address / Notes"}
                      </button>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    {order.receipt_signed_url ? (
                      <a
                        href={order.receipt_signed_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-cream-white rounded-[6px] border border-carbon/20 p-1.5"
                      >
                        <Image
                          src={order.receipt_signed_url}
                          alt={`Receipt for ${order.code}`}
                          width={56}
                          height={56}
                          unoptimized
                          className="w-14 h-14 object-cover rounded-[4px]"
                        />
                        <span className="text-xs uppercase text-carbon px-2">
                          View Receipt
                        </span>
                      </a>
                    ) : (
                      <span className="text-xs text-press-black/60">
                        No receipt uploaded
                      </span>
                    )}

                    {order.paid_status !== "paid" && (
                      <button
                        type="button"
                        data-testid={`confirm-paid-${order.code}`}
                        disabled={busyId === order.id}
                        onClick={() => onConfirmPaid(order.id)}
                        className="px-5 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80 disabled:opacity-50"
                      >
                        {busyId === order.id
                          ? "Confirming..."
                          : "Confirm InstaPay Paid"}
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Address / Notes Editor */}
                {editingOrderId === order.id && (
                  <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-4 space-y-3">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Delivery address / campus pickup"
                        value={editAddress}
                        onChange={(e) => setEditAddress(e.target.value)}
                        className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                      />
                      <input
                        type="text"
                        placeholder="Order notes"
                        value={editNotes}
                        onChange={(e) => setEditNotes(e.target.value)}
                        className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={savingDetails}
                      onClick={() => handleSaveDetails(order.id)}
                      className="px-5 py-1.5 rounded-[100px] border border-carbon text-carbon bg-cream-white text-xs uppercase cursor-pointer"
                    >
                      {savingDetails ? "Saving..." : "Save Order Details"}
                    </button>
                  </div>
                )}

                {/* Collected Sizes & Proofs Summary */}
                {(order.size_entries.length > 0 || order.proofs.length > 0) && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    {order.size_entries.length > 0 && (
                      <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3 space-y-1">
                        <p className="uppercase text-carbon font-mono text-[11px]">
                          Collected Sizes ({order.size_entries.length} entries)
                        </p>
                        <ul className="space-y-0.5 text-press-black">
                          {order.size_entries.map((entry) => (
                            <li key={entry.id}>
                              {entry.name} — {entry.size} × {entry.qty}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {order.proofs.length > 0 && (
                      <div className="bg-cream-white rounded-[6px] border border-carbon/15 p-3 space-y-1">
                        <p className="uppercase text-carbon font-mono text-[11px]">
                          Design Proofs ({order.proofs.length})
                        </p>
                        <ul className="space-y-0.5 text-press-black">
                          {order.proofs.map((pr) => (
                            <li key={pr.id}>
                              <span className="uppercase">{pr.status}</span>
                              {pr.comment ? ` — ${pr.comment}` : ""}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {/* Proof Upload + Full Phase Controls */}
                <div className="border-t border-carbon/15 pt-4 grid grid-cols-1 lg:grid-cols-2 gap-4 items-end">
                  <div className="flex flex-col sm:flex-row gap-2 sm:items-end">
                    <div className="flex-1">
                      <label
                        htmlFor={`proof-file-${order.code}`}
                        className="block text-[11px] uppercase text-carbon mb-1"
                      >
                        Upload Mockup / Proof
                      </label>
                      <input
                        id={`proof-file-${order.code}`}
                        data-testid={`proof-file-${order.code}`}
                        type="file"
                        accept=".png,.jpg,.jpeg,.webp,.svg,.pdf"
                        onChange={(e) =>
                          setProofFiles((prev) => ({
                            ...prev,
                            [order.id]: e.target.files?.[0] ?? null,
                          }))
                        }
                        className="w-full px-2.5 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                      />
                    </div>
                    <input
                      type="text"
                      data-testid={`proof-comment-${order.code}`}
                      placeholder="Proof note"
                      value={proofComments[order.id] ?? ""}
                      onChange={(e) =>
                        setProofComments((prev) => ({
                          ...prev,
                          [order.id]: e.target.value,
                        }))
                      }
                      className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                    />
                    <button
                      type="button"
                      data-testid={`send-proof-${order.code}`}
                      disabled={busyId === order.id}
                      onClick={async () => {
                        await onSendProof(
                          order.id,
                          order.code,
                          proofFiles[order.id] ?? null,
                          proofComments[order.id] ?? ""
                        );
                        setProofFiles((prev) => ({ ...prev, [order.id]: null }));
                        setProofComments((prev) => ({ ...prev, [order.id]: "" }));
                      }}
                      className="px-4 py-2 rounded-[100px] border border-carbon text-carbon bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Send Proof
                    </button>
                  </div>

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2 lg:justify-end">
                      <select
                        aria-label={`Phase for ${order.code}`}
                        data-testid={`phase-select-${order.code}`}
                        value={selectedPhase}
                        onChange={(e) =>
                          setPhaseDrafts((prev) => ({
                            ...prev,
                            [order.id]: e.target.value as OrderStatus,
                          }))
                        }
                        className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
                      >
                        {ORDER_PHASES.map((phase) => (
                          <option key={phase.value} value={phase.value}>
                            {phase.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        data-testid={`apply-phase-${order.code}`}
                        disabled={busyId === order.id}
                        onClick={() =>
                          onTransitionStatus(order.id, selectedPhase)
                        }
                        className="px-4 py-2 rounded-[100px] border border-carbon text-carbon bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                      >
                        Update Phase
                      </button>
                    </div>

                    <div className="flex flex-wrap gap-2 lg:justify-end">
                      <button
                        type="button"
                        data-testid={`move-in-production-${order.code}`}
                        disabled={busyId === order.id}
                        onClick={() =>
                          onTransitionStatus(order.id, "in_production")
                        }
                        className="px-4 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                      >
                        Move to In Production
                      </button>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() => onTransitionStatus(order.id, "ready")}
                        className="px-4 py-2 rounded-[100px] border border-carbon/30 text-carbon bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                      >
                        Ready
                      </button>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() =>
                          onTransitionStatus(order.id, "delivered")
                        }
                        className="px-4 py-2 rounded-[100px] border border-carbon/30 text-carbon bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                      >
                        Delivered
                      </button>
                      <button
                        type="button"
                        disabled={busyId === order.id}
                        onClick={() =>
                          onTransitionStatus(order.id, "cancelled")
                        }
                        className="px-4 py-2 rounded-[100px] border border-carbon/20 text-press-black bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
