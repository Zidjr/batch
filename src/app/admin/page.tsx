"use client";

import React, { useCallback, useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminContentTab } from "@/components/admin/AdminContentTab";
import { AdminInvoiceModal } from "@/components/admin/AdminInvoiceModal";
import { AdminMessagesTab } from "@/components/admin/AdminMessagesTab";
import { AdminOrdersTab } from "@/components/admin/AdminOrdersTab";
import { AdminProductsTab } from "@/components/admin/AdminProductsTab";
import { AdminSettingsTab } from "@/components/admin/AdminSettingsTab";
import { fetchAdminProducts } from "@/lib/supabase/admin-crud";
import {
  adminConfirmPayment,
  fetchAdminOrdersWithReceipts,
  fetchInstaPaySettings,
  type AdminOrderWithReceipt,
  type InstaPaySettings,
} from "@/lib/supabase/payments";
import {
  adminTransitionOrderStatus,
  adminUploadAndSendProof,
} from "@/lib/supabase/proofs";
import type { OrderStatus } from "@/types/database";

type AdminTab = "orders" | "products" | "messages" | "content" | "settings";

function AdminControlRoom({
  email,
  onSignOut,
}: {
  email: string;
  onSignOut: () => Promise<void>;
}) {
  const [activeTab, setActiveTab] = useState<AdminTab>("orders");
  const [orders, setOrders] = useState<AdminOrderWithReceipt[]>([]);
  const [productNames, setProductNames] = useState<Record<string, string>>({});
  const [instapaySettings, setInstapaySettings] =
    useState<InstaPaySettings | null>(null);
  const [invoiceOrder, setInvoiceOrder] =
    useState<AdminOrderWithReceipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [proofGateError, setProofGateError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    setLoading(true);
    const [res, prodRes, ipRes] = await Promise.all([
      fetchAdminOrdersWithReceipts(),
      fetchAdminProducts(),
      fetchInstaPaySettings(),
    ]);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    setError(null);
    setOrders(res.data);
    const nameMap: Record<string, string> = {};
    for (const p of prodRes.data) {
      nameMap[p.id] = p.name_en;
    }
    setProductNames(nameMap);
    setInstapaySettings(ipRes.data);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadOrders();
    });
  }, [loadOrders]);

  async function handleConfirmPaid(orderId: string) {
    setError(null);
    setProofGateError(null);
    setBusyId(orderId);
    const res = await adminConfirmPayment(orderId);
    setBusyId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadOrders();
  }

  async function handleSendProof(
    orderId: string,
    orderCode: string,
    file: File | null,
    comment: string
  ) {
    setError(null);
    setProofGateError(null);
    if (!file) {
      setError(`Select a proof file for ${orderCode} first.`);
      return;
    }
    setBusyId(orderId);
    const res = await adminUploadAndSendProof(orderId, orderCode, file, comment);
    setBusyId(null);
    if (res.error) {
      setError(res.error);
      return;
    }
    await loadOrders();
  }

  async function handleTransitionStatus(
    orderId: string,
    nextStatus: OrderStatus
  ) {
    setError(null);
    setProofGateError(null);
    setBusyId(orderId);
    const res = await adminTransitionOrderStatus(orderId, nextStatus);
    setBusyId(null);
    if (res.error) {
      setProofGateError(res.error);
      return;
    }
    await loadOrders();
  }

  const paidRevenueEgp = orders
    .filter((o) => o.paid_status === "paid")
    .reduce((sum, o) => sum + Number(o.total_egp || 0), 0);
  const awaitingCount = orders.filter(
    (o) => o.paid_status === "awaiting_verification"
  ).length;
  const startRequestCount = orders.filter((o) => o.status === "new").length;
  const inProductionCount = orders.filter(
    (o) => o.status === "in_production"
  ).length;

  return (
    <main className="w-full flex-1 bg-cream-white">
      <div
        data-invoice-hide-print="true"
        className="max-w-6xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8"
      >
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

        {/* Dashboard Summary (Paid Revenue ONLY) */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4">
            <p className="text-[11px] uppercase text-press-black/75">
              Total Orders
            </p>
            <p className="text-2xl text-carbon">{orders.length}</p>
          </div>
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4">
            <p className="text-[11px] uppercase text-press-black/75">
              Start Requests
            </p>
            <p
              data-testid="dashboard-start-requests"
              className="text-2xl text-brick-red"
            >
              {startRequestCount}
            </p>
          </div>
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4">
            <p className="text-[11px] uppercase text-press-black/75">
              Paid Revenue
            </p>
            <p
              data-testid="dashboard-paid-revenue"
              className="text-2xl text-carbon"
            >
              LE {paidRevenueEgp}
            </p>
          </div>
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4">
            <p className="text-[11px] uppercase text-press-black/75">
              Awaiting Payment Check
            </p>
            <p className="text-2xl text-brick-red">{awaitingCount}</p>
          </div>
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-4">
            <p className="text-[11px] uppercase text-press-black/75">
              In Production
            </p>
            <p className="text-2xl text-carbon">{inProductionCount}</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Admin sections"
          className="flex flex-wrap gap-2 border-b border-carbon/15 pb-4"
        >
          {(
            [
              ["orders", "Batches & Orders"],
              ["products", "Products & Pricing"],
              ["messages", "Messages"],
              ["content", "Past Batches & Content"],
              ["settings", "Settings"],
            ] as const
          ).map(([tabKey, label]) => (
            <button
              key={tabKey}
              type="button"
              role="tab"
              aria-selected={activeTab === tabKey}
              data-testid={`admin-tab-${tabKey}`}
              onClick={() => setActiveTab(tabKey)}
              className={`px-5 py-2 rounded-[100px] text-xs uppercase tracking-wider cursor-pointer transition-colors ${
                activeTab === tabKey
                  ? "border-2 border-brick-red text-brick-red bg-soft-grey"
                  : "border border-carbon/25 text-carbon bg-cream-white"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error && (
          <p role="alert" className="text-xs text-brick-red">
            {error}
          </p>
        )}

        {proofGateError && (
          <div
            data-testid="proof-gate-error"
            role="alert"
            className="bg-soft-grey rounded-[6px] border-2 border-brick-red p-4 text-sm text-brick-red"
          >
            {proofGateError}
          </div>
        )}

        {activeTab === "orders" && (
          <AdminOrdersTab
            orders={orders}
            loading={loading}
            busyId={busyId}
            onRefresh={loadOrders}
            onConfirmPaid={handleConfirmPaid}
            onSendProof={handleSendProof}
            onTransitionStatus={handleTransitionStatus}
            onPrintInvoice={(order) => setInvoiceOrder(order)}
          />
        )}
        {activeTab === "products" && <AdminProductsTab />}
        {activeTab === "messages" && <AdminMessagesTab />}
        {activeTab === "content" && <AdminContentTab />}
        {activeTab === "settings" && <AdminSettingsTab />}
      </div>

      {invoiceOrder && (
        <AdminInvoiceModal
          order={invoiceOrder}
          productNames={productNames}
          instapay={instapaySettings}
          onClose={() => setInvoiceOrder(null)}
        />
      )}
    </main>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGate>
      {({ email, onSignOut }) => (
        <AdminControlRoom email={email} onSignOut={onSignOut} />
      )}
    </AdminGate>
  );
}
