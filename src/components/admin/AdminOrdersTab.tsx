"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import { buildOrdersCsv } from "@/lib/supabase/admin-crud";
import type { AdminOrderWithReceipt } from "@/lib/supabase/payments";
import type { OrderStatus } from "@/types/database";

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
}

export function AdminOrdersTab({
  orders,
  loading,
  busyId,
  onRefresh,
  onConfirmPaid,
  onSendProof,
  onTransitionStatus,
}: AdminOrdersTabProps) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [proofFiles, setProofFiles] = useState<Record<string, File | null>>({});
  const [proofComments, setProofComments] = useState<Record<string, string>>(
    {}
  );
  const [lastCsv, setLastCsv] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "all" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.customer_name.toLowerCase().includes(q) ||
        o.university.toLowerCase().includes(q) ||
        o.faculty.toLowerCase().includes(q)
      );
    });
  }, [orders, search, statusFilter]);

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

  return (
    <section className="space-y-4">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <h2 className="text-2xl text-carbon uppercase">
          Orders, Proofs &amp; InstaPay Verification
        </h2>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search code, name, university..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          >
            <option value="all">All statuses</option>
            <option value="new">New</option>
            <option value="proof_sent">Proof Sent</option>
            <option value="approved">Approved</option>
            <option value="in_production">In Production</option>
            <option value="ready">Ready</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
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
          No matching orders.
        </div>
      ) : (
        <div className="space-y-5">
          {filtered.map((order) => {
            const balanceDue = Math.max(
              0,
              Number(order.total_egp) - Number(order.deposit_due_egp)
            );
            return (
              <div
                key={order.id}
                data-testid={`admin-order-${order.code}`}
                className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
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
                    </div>

                    <p className="text-sm text-press-black">
                      {order.customer_name} · {order.customer_phone}
                      {order.university ? ` · ${order.university}` : ""}
                      {order.faculty ? ` (${order.faculty})` : ""}
                    </p>
                    <p className="text-xs text-press-black/80">
                      Total: LE {order.total_egp} · Deposit due (
                      {order.deposit_percent}%): LE {order.deposit_due_egp} ·
                      Balance: LE {balanceDue}
                    </p>
                    {(order.address || order.notes) && (
                      <p className="text-xs text-press-black/75">
                        {order.address ? `Address: ${order.address}` : ""}
                        {order.address && order.notes ? " · " : ""}
                        {order.notes ? `Notes: ${order.notes}` : ""}
                      </p>
                    )}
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
                      onClick={() => onTransitionStatus(order.id, "delivered")}
                      className="px-4 py-2 rounded-[100px] border border-carbon/30 text-carbon bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Delivered
                    </button>
                    <button
                      type="button"
                      disabled={busyId === order.id}
                      onClick={() => onTransitionStatus(order.id, "cancelled")}
                      className="px-4 py-2 rounded-[100px] border border-carbon/20 text-press-black bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
                    >
                      Cancel
                    </button>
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
