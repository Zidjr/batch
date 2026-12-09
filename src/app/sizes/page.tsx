"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { SketchGroupIcon } from "@/components/SketchIcons";
import { SwissPageHeader } from "@/components/SwissPattern";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";
import {
  addSizeEntryByCode,
  fetchOrderSizeSheet,
  type OrderSizeSheet,
} from "@/lib/supabase/orders";

function SizesSheetContent() {
  const { locale } = useLocale();
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") ?? "";

  const [codeInput, setCodeInput] = useState(initialCode);
  const [sheet, setSheet] = useState<OrderSizeSheet | null>(null);
  const [lookupError, setLookupError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [studentName, setStudentName] = useState("");
  const [size, setSize] = useState("M");
  const [qty, setQty] = useState(1);
  const [adding, setAdding] = useState(false);
  const [addError, setAddError] = useState<string | null>(null);

  const loadSheet = useCallback(
    async (targetCode: string) => {
      if (!targetCode.trim()) return;
      setLoading(true);
      setLookupError(null);
      const res = await fetchOrderSizeSheet(targetCode);
      setLoading(false);
      if (res.error) {
        setSheet(null);
        setLookupError(res.error);
        return;
      }
      if (!res.data) {
        setSheet(null);
        setLookupError(pickText(COPY.sizes.notFound, locale));
        return;
      }
      setSheet(res.data);
    },
    [locale]
  );

  useEffect(() => {
    if (initialCode) {
      Promise.resolve().then(() => {
        loadSheet(initialCode);
      });
    }
  }, [initialCode, loadSheet]);

  async function handleLookup(e: React.FormEvent) {
    e.preventDefault();
    await loadSheet(codeInput);
  }

  async function handleAddEntry(e: React.FormEvent) {
    e.preventDefault();
    if (!sheet) return;
    setAddError(null);
    setAdding(true);
    const res = await addSizeEntryByCode(sheet.code, studentName, size, qty);
    setAdding(false);
    if (res.error) {
      setAddError(res.error);
      return;
    }
    setStudentName("");
    setQty(1);
    await loadSheet(sheet.code);
  }

  const breakdown = new Map<string, number>();
  if (sheet) {
    for (const entry of sheet.size_entries) {
      breakdown.set(entry.size, (breakdown.get(entry.size) ?? 0) + entry.qty);
    }
  }

  return (
    <>
      <SwissPageHeader maxWidthClass="max-w-4xl">
        <div className="flex items-center gap-3 text-carbon">
          <SketchGroupIcon className="w-8 h-8" />
          <h1 className="font-display font-black text-4xl sm:text-6xl leading-[0.88] tracking-[0.02em] uppercase">
            {pickText(COPY.sizes.heading, locale)}
          </h1>
        </div>
        <p className="text-sm sm:text-base text-press-black max-w-2xl">
          {pickText(COPY.sizes.subtitle, locale)}
        </p>
      </SwissPageHeader>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-8">

      <form
        onSubmit={handleLookup}
        className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 flex flex-col sm:flex-row gap-3 sm:items-end"
      >
        <div className="flex-1">
          <label
            htmlFor="sizes-code"
            className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
          >
            {pickText(COPY.sizes.codeLabel, locale)}
          </label>
          <input
            id="sizes-code"
            type="text"
            required
            placeholder="BCH-XXXXXX"
            value={codeInput}
            onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
            className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm uppercase"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80"
        >
          {pickText(COPY.sizes.loadBtn, locale)}
        </button>
      </form>

      {lookupError && (
        <p role="alert" className="text-xs text-brick-red">
          {lookupError}
        </p>
      )}

      {sheet && (
        <div className="space-y-6">
          <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1">
              <p className="text-2xl font-display font-black text-carbon">
                {sheet.code}
              </p>
              <p className="text-xs text-press-black">
                {[sheet.university, sheet.faculty, sheet.batch_year]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            </div>
            <div className="text-start sm:text-end">
              <p className="text-xs uppercase text-press-black/70">
                {pickText(COPY.order.serverTotalLabel, locale)}
              </p>
              <p data-testid="sheet-total" className="text-2xl text-carbon">
                {pickText(COPY.shop.currency, locale)} {sheet.total_egp}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
            <form
              onSubmit={handleAddEntry}
              className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4"
            >
              <h2 className="text-xl text-carbon uppercase">
                {pickText(COPY.sizes.addTitle, locale)}
              </h2>

              <div>
                <label
                  htmlFor="entry-name"
                  className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
                >
                  {pickText(COPY.sizes.studentName, locale)}
                </label>
                <input
                  id="entry-name"
                  type="text"
                  required
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="entry-size"
                    className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
                  >
                    {pickText(COPY.sizes.size, locale)}
                  </label>
                  <select
                    id="entry-size"
                    value={size}
                    onChange={(e) => setSize(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
                  >
                    <option value="S">S</option>
                    <option value="M">M</option>
                    <option value="L">L</option>
                    <option value="XL">XL</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="entry-qty"
                    className="block text-xs uppercase tracking-wider text-carbon mb-1.5"
                  >
                    {pickText(COPY.sizes.qty, locale)}
                  </label>
                  <input
                    id="entry-qty"
                    type="number"
                    min={1}
                    required
                    value={qty}
                    onChange={(e) => setQty(Number(e.target.value) || 1)}
                    className="w-full px-3.5 py-2.5 rounded-[6px] border border-carbon/25 bg-cream-white text-press-black text-sm"
                  />
                </div>
              </div>

              {addError && (
                <p role="alert" className="text-xs text-brick-red">
                  {addError}
                </p>
              )}

              <button
                type="submit"
                disabled={adding}
                className="px-6 py-2.5 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase tracking-wider cursor-pointer hover:bg-cream-white/80"
              >
                {adding
                  ? pickText(COPY.sizes.addingBtn, locale)
                  : pickText(COPY.sizes.addBtn, locale)}
              </button>
            </form>

            <div className="space-y-5">
              <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 space-y-3">
                <h2 className="text-lg text-carbon uppercase">
                  {pickText(COPY.sizes.breakdownTitle, locale)}
                </h2>
                <div className="flex flex-wrap gap-2">
                  {Array.from(breakdown.entries()).map(([sz, count]) => (
                    <span
                      key={sz}
                      className="px-3.5 py-1.5 rounded-[100px] border border-carbon/25 bg-cream-white text-xs text-carbon"
                    >
                      {sz}: {count}
                    </span>
                  ))}
                </div>
              </div>

              <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-5 space-y-3">
                <h2 className="text-lg text-carbon uppercase">
                  {pickText(COPY.sizes.entriesTitle, locale)}
                </h2>
                {sheet.size_entries.length === 0 ? (
                  <p className="text-xs text-press-black">
                    {pickText(COPY.sizes.emptyEntries, locale)}
                  </p>
                ) : (
                  <ul
                    data-testid="size-entries-list"
                    className="divide-y divide-carbon/10 text-sm"
                  >
                    {sheet.size_entries.map((entry) => (
                      <li
                        key={entry.id}
                        className="py-2 flex items-center justify-between gap-2"
                      >
                        <span className="text-carbon">{entry.name}</span>
                        <span className="text-xs text-press-black">
                          {entry.size} × {entry.qty}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
      </div>
    </>
  );
}

export default function SizesPage() {
  return (
    <main className="w-full flex-1 bg-cream-white">
      <Suspense
        fallback={
          <div className="max-w-4xl mx-auto px-4 sm:px-6 py-16">
            <div className="bg-soft-grey rounded-[6px] border border-carbon/15 h-96" />
          </div>
        }
      >
        <SizesSheetContent />
      </Suspense>
    </main>
  );
}
