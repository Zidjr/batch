"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  fetchAdminSettings,
  saveAdminSetting,
} from "@/lib/supabase/admin-crud";
import { DEFAULT_OWNER_WHATSAPP } from "@/lib/supabase/storefront";

export function AdminSettingsTab() {
  const [whatsappNumber, setWhatsappNumber] = useState(DEFAULT_OWNER_WHATSAPP);
  const [instapayHandle, setInstapayHandle] = useState("");
  const [instapayNumber, setInstapayNumber] = useState("");
  const [depositPercent, setDepositPercent] = useState("50");
  const [productionDays, setProductionDays] = useState("14");
  const [shippingNote, setShippingNote] = useState("");
  const [storeOpen, setStoreOpen] = useState(true);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const loadSettings = useCallback(async () => {
    const res = await fetchAdminSettings();
    if (res.error) setError(res.error);
    const map = new Map(res.data.map((s) => [s.key, s.value_json]));

    const wa = map.get("whatsapp_number") as { number?: string } | undefined;
    setWhatsappNumber(
      wa?.number && wa.number.trim().length > 0
        ? wa.number
        : DEFAULT_OWNER_WHATSAPP
    );

    const ip = map.get("instapay_details") as
      | { handle?: string; number?: string }
      | undefined;
    if (ip) {
      setInstapayHandle(ip.handle ?? "");
      setInstapayNumber(ip.number ?? "");
    }

    const dep = map.get("deposit_percent") as { percent?: number } | undefined;
    if (typeof dep?.percent === "number") setDepositPercent(String(dep.percent));

    const prod = map.get("production_days") as { days?: number } | undefined;
    if (typeof prod?.days === "number") setProductionDays(String(prod.days));

    const ship = map.get("shipping_zones") as { note?: string } | undefined;
    if (ship?.note) setShippingNote(ship.note);

    const open = map.get("store_open") as { open?: boolean } | undefined;
    if (typeof open?.open === "boolean") setStoreOpen(open.open);
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadSettings();
    });
  }, [loadSettings]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);

    const results = await Promise.all([
      saveAdminSetting("whatsapp_number", { number: whatsappNumber.trim() }, true),
      saveAdminSetting(
        "instapay_details",
        {
          handle: instapayHandle.trim(),
          number: instapayNumber.trim(),
          qr_path: "",
        },
        true
      ),
      saveAdminSetting(
        "deposit_percent",
        { percent: Number(depositPercent) || 50 },
        true
      ),
      saveAdminSetting(
        "production_days",
        { days: Number(productionDays) || 14 },
        true
      ),
      saveAdminSetting("shipping_zones", { note: shippingNote.trim() }, true),
      saveAdminSetting("store_open", { open: storeOpen }, true),
    ]);

    const firstErr = results.find((r) => r.error)?.error;
    if (firstErr) {
      setError(firstErr);
      return;
    }
    setNotice("Store settings saved.");
  }

  return (
    <section className="space-y-4">
      <h2 className="text-2xl text-carbon uppercase">Store Settings</h2>
      <p className="text-xs text-press-black/80">
        InstaPay public handle/number, WhatsApp contact, deposit %, and lead
        time only. API/payment secrets are never stored here or in code.
      </p>

      {error && (
        <p role="alert" className="text-xs text-brick-red">
          {error}
        </p>
      )}
      {notice && (
        <p data-testid="settings-saved-notice" className="text-xs text-carbon uppercase">
          {notice}
        </p>
      )}

      <form
        onSubmit={handleSave}
        className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="setting-wa"
              className="block text-xs uppercase text-carbon mb-1"
            >
              WhatsApp Number
            </label>
            <input
              id="setting-wa"
              type="text"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="setting-ip-handle"
              className="block text-xs uppercase text-carbon mb-1"
            >
              InstaPay Address / Handle
            </label>
            <input
              id="setting-ip-handle"
              data-testid="setting-instapay-handle"
              type="text"
              value={instapayHandle}
              onChange={(e) => setInstapayHandle(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="setting-ip-number"
              className="block text-xs uppercase text-carbon mb-1"
            >
              InstaPay Phone Number
            </label>
            <input
              id="setting-ip-number"
              type="text"
              value={instapayNumber}
              onChange={(e) => setInstapayNumber(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="setting-deposit"
              className="block text-xs uppercase text-carbon mb-1"
            >
              Deposit Percentage (%)
            </label>
            <input
              id="setting-deposit"
              data-testid="setting-deposit-percent"
              type="number"
              min={0}
              max={100}
              value={depositPercent}
              onChange={(e) => setDepositPercent(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="setting-days"
              className="block text-xs uppercase text-carbon mb-1"
            >
              Production Lead Time (Days)
            </label>
            <input
              id="setting-days"
              type="number"
              min={1}
              value={productionDays}
              onChange={(e) => setProductionDays(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
          </div>
          <div>
            <label
              htmlFor="setting-shipping"
              className="block text-xs uppercase text-carbon mb-1"
            >
              Cairo Pickup / Shipping Zones
            </label>
            <input
              id="setting-shipping"
              type="text"
              value={shippingNote}
              onChange={(e) => setShippingNote(e.target.value)}
              className="w-full px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={storeOpen}
              onChange={(e) => setStoreOpen(e.target.checked)}
            />
            Store Open for New Batch Orders
          </label>

          <button
            type="submit"
            data-testid="save-settings-btn"
            className="px-6 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer"
          >
            Save Settings
          </button>
        </div>
      </form>
    </section>
  );
}
