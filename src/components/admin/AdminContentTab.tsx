"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  createAdminFaq,
  createAdminGalleryItem,
  deleteAdminFaq,
  deleteAdminGalleryItem,
  fetchAdminFaqs,
  fetchAdminGallery,
  fetchAdminSettings,
  saveAdminSetting,
} from "@/lib/supabase/admin-crud";
import type { FaqItem, GalleryItem } from "@/types/database";

export function AdminContentTab() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  // Bilingual hero + announcement bar
  const [heroSubEn, setHeroSubEn] = useState("");
  const [heroSubAr, setHeroSubAr] = useState("");
  const [annEnabled, setAnnEnabled] = useState(false);
  const [annEn, setAnnEn] = useState("");
  const [annAr, setAnnAr] = useState("");

  // Bilingual FAQ form
  const [qEn, setQEn] = useState("");
  const [qAr, setQAr] = useState("");
  const [aEn, setAEn] = useState("");
  const [aAr, setAAr] = useState("");

  // Bilingual Gallery form
  const [imgPath, setImgPath] = useState("");
  const [capEn, setCapEn] = useState("");
  const [capAr, setCapAr] = useState("");
  const [batchLabel, setBatchLabel] = useState("");

  const loadContent = useCallback(async () => {
    const [fRes, gRes, sRes] = await Promise.all([
      fetchAdminFaqs(),
      fetchAdminGallery(),
      fetchAdminSettings(),
    ]);
    if (fRes.error) setError(fRes.error);
    setFaqs(fRes.data);
    setGallery(gRes.data);

    const hero = sRes.data.find((s) => s.key === "homepage_hero")?.value_json as
      | { subhead_en?: string; subhead_ar?: string }
      | undefined;
    if (hero) {
      setHeroSubEn(hero.subhead_en ?? "");
      setHeroSubAr(hero.subhead_ar ?? "");
    }
    const ann = sRes.data.find((s) => s.key === "announcement")?.value_json as
      | { enabled?: boolean; text_en?: string; text_ar?: string }
      | undefined;
    if (ann) {
      setAnnEnabled(Boolean(ann.enabled));
      setAnnEn(ann.text_en ?? "");
      setAnnAr(ann.text_ar ?? "");
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(() => {
      loadContent();
    });
  }, [loadContent]);

  async function handleSaveBilingualBanner(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);
    const r1 = await saveAdminSetting(
      "homepage_hero",
      { subhead_en: heroSubEn, subhead_ar: heroSubAr },
      true
    );
    const r2 = await saveAdminSetting(
      "announcement",
      { enabled: annEnabled, text_en: annEn, text_ar: annAr },
      true
    );
    if (r1.error || r2.error) {
      setError(r1.error ?? r2.error ?? "Failed saving content.");
      return;
    }
    setSavedNotice("Bilingual hero & announcement saved.");
  }

  async function handleAddFaq(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await createAdminFaq({
      question_en: qEn.trim(),
      question_ar: qAr.trim(),
      answer_en: aEn.trim(),
      answer_ar: aAr.trim(),
      sort_order: faqs.length + 1,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setQEn("");
    setQAr("");
    setAEn("");
    setAAr("");
    await loadContent();
  }

  async function handleAddGallery(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const res = await createAdminGalleryItem({
      image_path: imgPath.trim(),
      caption_en: capEn.trim(),
      caption_ar: capAr.trim(),
      batch_label: batchLabel.trim(),
      sort_order: gallery.length + 1,
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setImgPath("");
    setCapEn("");
    setCapAr("");
    setBatchLabel("");
    await loadContent();
  }

  return (
    <section className="space-y-8">
      {error && (
        <p role="alert" className="text-xs text-brick-red">
          {error}
        </p>
      )}
      {savedNotice && (
        <p className="text-xs text-carbon uppercase">{savedNotice}</p>
      )}

      {/* Bilingual Hero & Announcement */}
      <form
        onSubmit={handleSaveBilingualBanner}
        className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4"
      >
        <h2 className="text-xl text-carbon uppercase">
          Bilingual Hero &amp; Announcement Bar
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Hero subhead (English)"
            value={heroSubEn}
            onChange={(e) => setHeroSubEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Hero subhead (Arabic)"
            value={heroSubAr}
            onChange={(e) => setHeroSubAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Announcement (English)"
            value={annEn}
            onChange={(e) => setAnnEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Announcement (Arabic)"
            value={annAr}
            onChange={(e) => setAnnAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
        </div>
        <div className="flex items-center gap-4 text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={annEnabled}
              onChange={(e) => setAnnEnabled(e.target.checked)}
            />
            Show Announcement Bar
          </label>
          <button
            type="submit"
            className="px-5 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer"
          >
            Save Content
          </button>
        </div>
      </form>

      {/* Bilingual FAQs */}
      <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4">
        <h3 className="text-lg text-carbon uppercase">Bilingual FAQ Entries</h3>
        <form onSubmit={handleAddFaq} className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            required
            data-testid="faq-question-en"
            placeholder="Question (English)"
            value={qEn}
            onChange={(e) => setQEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            required
            data-testid="faq-question-ar"
            placeholder="Question (Arabic)"
            value={qAr}
            onChange={(e) => setQAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            required
            data-testid="faq-answer-en"
            placeholder="Answer (English)"
            value={aEn}
            onChange={(e) => setAEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            required
            data-testid="faq-answer-ar"
            placeholder="Answer (Arabic)"
            value={aAr}
            onChange={(e) => setAAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <div>
            <button
              type="submit"
              data-testid="add-faq-btn"
              className="px-5 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer"
            >
              Add FAQ
            </button>
          </div>
        </form>

        <ul className="space-y-2 text-xs">
          {faqs.map((f) => (
            <li
              key={f.id}
              className="flex items-center justify-between bg-cream-white rounded-[6px] border border-carbon/10 px-4 py-2.5"
            >
              <span>
                {f.question_en} / {f.question_ar}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await deleteAdminFaq(f.id);
                  await loadContent();
                }}
                className="text-brick-red uppercase cursor-pointer"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Bilingual Past-Batches Gallery */}
      <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4">
        <h3 className="text-lg text-carbon uppercase">
          Past-Batches Gallery
        </h3>
        <form
          onSubmit={handleAddGallery}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <input
            type="text"
            required
            placeholder="Image path / URL"
            value={imgPath}
            onChange={(e) => setImgPath(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Batch label (e.g. AUC CS 2026)"
            value={batchLabel}
            onChange={(e) => setBatchLabel(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Caption (English)"
            value={capEn}
            onChange={(e) => setCapEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            placeholder="Caption (Arabic)"
            value={capAr}
            onChange={(e) => setCapAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <div>
            <button
              type="submit"
              className="px-5 py-2 rounded-[100px] border border-carbon text-carbon bg-cream-white text-xs uppercase cursor-pointer"
            >
              Add Gallery Item
            </button>
          </div>
        </form>

        <ul className="space-y-2 text-xs">
          {gallery.map((g) => (
            <li
              key={g.id}
              className="flex items-center justify-between bg-cream-white rounded-[6px] border border-carbon/10 px-4 py-2.5"
            >
              <span>
                {g.batch_label || g.image_path} — {g.caption_en}
              </span>
              <button
                type="button"
                onClick={async () => {
                  await deleteAdminGalleryItem(g.id);
                  await loadContent();
                }}
                className="text-brick-red uppercase cursor-pointer"
              >
                Delete
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
