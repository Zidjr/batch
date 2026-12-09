"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import { AdminGate } from "@/components/AdminGate";
import {
  adminConfirmPayment,
  fetchAdminOrdersWithReceipts,
  type AdminOrderWithReceipt,
} from "@/lib/supabase/payments";

function AdminOrdersPanel({
  email,
  onSignOut,
}: {
  email: string;
  onSignOut: () => Promise<void>;
}) {
  const [orders, setOrders] = useState<AdminOrderWithReceipt[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const res = await fetchAdminOrdersWithReceipts();
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setError(null);
    setOrders(res.data);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadOrders();
    });
  }, [loadOrders]);

  async function handleConfirmPaid(orderId: string) {
    setError(null);
    setBusyId(orderId);
    const res = await adminConfirmPayment(orderId);
    setBusyId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadOrders();
  }

  return (
    <main className="w-full flex-1 bg-cream-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-carbon/15 pb-6">
          <div className="space-y-1">
            <p className="text-xs uppercase tracking-widest text-press-black">
              Server-Verified Admin Session
            </p>
            <h1 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase text-carbon">
              Admin Control Room
            </h1>
            <p
              data-testid="admin-verified-email"
              className="text-xs text-press-black"
            >
              Signed in as {email}
            </p>
          </div>

          <button
            type="button"
            data-testid="admin-signout"
            onClick={onSignOut}
            className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-soft-grey self-start sm:self-auto"
          >
            Sign Out
          </button>
        </div>

        {error && (
          <p role="alert" className="text-xs text-brick-red">
            {error}
          </p>
        )}

        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl text-carbon uppercase">
              Orders & InstaPay Verification
            </h2>
            <button
              type="button"
              onClick={loadOrders}
              className="px-4 py-1.5 rounded-[100px] border border-carbon/25 text-xs uppercase tracking-wider text-carbon cursor-pointer"
            >
              Refresh
            </button>
          </div>

          {loading ? (
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 text-sm text-press-black">
              Loading orders...
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-8 text-sm text-press-black">
              No orders yet.
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.id}
                  data-testid={`admin-order-${order.code}`}
                  className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
                >
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-xl font-display font-black text-carbon">
                        {order.code}
                      </span>
                      <span className="px-3 py-0.5 rounded-[100px] border border-carbon/25 bg-cream-white text-xs uppercase text-carbon">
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
                    </p>
                    <p className="text-xs text-press-black/80">
                      Total: LE {order.total_egp} · Deposit due (
                      {order.deposit_percent}%): LE {order.deposit_due_egp}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-4">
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
                        onClick={() => handleConfirmPaid(order.id)}
                        className="px-5 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80 disabled:opacity-50"
                      >
                        {busyId === order.id
                          ? "Confirming..."
                          : "Confirm InstaPay Paid"}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGate>
      {({ email, onSignOut }) => (
        <AdminOrdersPanel email={email} onSignOut={onSignOut} />
      )}
    </AdminGate>
  );
}
