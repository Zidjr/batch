"use client";

import React, { useCallback, useEffect, useState } from "react";
import Image from "next/image";
import {
  createAdminFaq,
  createAdminGalleryItem,
  deleteAdminFaq,
  deleteAdminGalleryItem,
  fetchAdminFaqs,
  fetchAdminGallery,
  fetchAdminSettings,
  saveAdminSetting,
  updateAdminFaq,
  updateAdminGalleryItem,
  uploadAdminMediaImage,
} from "@/lib/supabase/admin-crud";
import type { FaqItem, GalleryItem } from "@/types/database";

export function AdminContentTab() {
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  // Bilingual hero + announcement bar
  const [heroSubEn, setHeroSubEn] = useState("");
  const [heroSubAr, setHeroSubAr] = useState("");
  const [annEnabled, setAnnEnabled] = useState(false);
  const [annEn, setAnnEn] = useState("");
  const [annAr, setAnnAr] = useState("");

  // Bilingual FAQ form + inline edit
  const [qEn, setQEn] = useState("");
  const [qAr, setQAr] = useState("");
  const [aEn, setAEn] = useState("");
  const [aAr, setAAr] = useState("");
  const [editingFaqId, setEditingFaqId] = useState<string | null>(null);
  const [editFaqQEn, setEditFaqQEn] = useState("");
  const [editFaqQAr, setEditFaqQAr] = useState("");
  const [editFaqAEn, setEditFaqAEn] = useState("");
  const [editFaqAAr, setEditFaqAAr] = useState("");

  // Bilingual Past Batches form (supports file upload + URL) + inline edit
  const [imgPath, setImgPath] = useState("");
  const [batchFiles, setBatchFiles] = useState<File[]>([]);
  const [capEn, setCapEn] = useState("");
  const [capAr, setCapAr] = useState("");
  const [batchLabel, setBatchLabel] = useState("");
  const [editingGalleryId, setEditingGalleryId] = useState<string | null>(null);
  const [editGalLabel, setEditGalLabel] = useState("");
  const [editGalCapEn, setEditGalCapEn] = useState("");
  const [editGalCapAr, setEditGalCapAr] = useState("");
  const [editGalImgPath, setEditGalImgPath] = useState("");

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

  async function handleSaveFaqEdit(id: string) {
    setError(null);
    const res = await updateAdminFaq(id, {
      question_en: editFaqQEn.trim(),
      question_ar: editFaqQAr.trim(),
      answer_en: editFaqAEn.trim(),
      answer_ar: editFaqAAr.trim(),
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setEditingFaqId(null);
    setSavedNotice("FAQ updated.");
    await loadContent();
  }

  async function handleAddGallery(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSavedNotice(null);

    if (batchFiles.length === 0 && !imgPath.trim()) {
      setError("Upload at least one image or enter an image path/URL.");
      return;
    }

    const urlsToInsert: string[] = [];
    if (batchFiles.length > 0) {
      setUploading(true);
      for (const file of batchFiles) {
        const up = await uploadAdminMediaImage("batches", file);
        if (up.error || !up.publicUrl) {
          setUploading(false);
          setError(up.error ?? "Batch image upload failed.");
          return;
        }
        urlsToInsert.push(up.publicUrl);
      }
      setUploading(false);
    }

    if (imgPath.trim()) {
      urlsToInsert.push(imgPath.trim());
    }

    let orderIndex = gallery.length + 1;
    for (const url of urlsToInsert) {
      const res = await createAdminGalleryItem({
        image_path: url,
        caption_en: capEn.trim(),
        caption_ar: capAr.trim(),
        batch_label: batchLabel.trim(),
        sort_order: orderIndex++,
      });
      if (res.error) {
        setError(res.error);
        return;
      }
    }

    setImgPath("");
    setBatchFiles([]);
    setCapEn("");
    setCapAr("");
    setBatchLabel("");
    setSavedNotice(
      `Added ${urlsToInsert.length} batch image${urlsToInsert.length > 1 ? "s" : ""}.`
    );
    await loadContent();
  }

  async function handleSaveGalleryEdit(id: string) {
    setError(null);
    const res = await updateAdminGalleryItem(id, {
      batch_label: editGalLabel.trim(),
      caption_en: editGalCapEn.trim(),
      caption_ar: editGalCapAr.trim(),
      image_path: editGalImgPath.trim(),
    });
    if (res.error) {
      setError(res.error);
      return;
    }
    setEditingGalleryId(null);
    setSavedNotice("Batch gallery item updated.");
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
        <p
          data-testid="content-saved-notice"
          className="text-xs text-carbon uppercase"
        >
          {savedNotice}
        </p>
      )}

      {/* Add & Manage Past Batches with Images */}
      <div className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-xl text-carbon uppercase">
            Past Batches &amp; Images
          </h2>
          <p className="text-xs text-press-black/80">
            Upload one or more photos for a graduating batch (shared batch label
            groups photos into one batch showcase card on the homepage).
          </p>
        </div>

        <form
          data-testid="add-batch-gallery-form"
          onSubmit={handleAddGallery}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
          <input
            type="text"
            data-testid="gallery-batch-label"
            placeholder="Batch label (e.g. AUC CS 2026)"
            value={batchLabel}
            onChange={(e) => setBatchLabel(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            data-testid="gallery-image-path"
            placeholder="Image path / URL (optional if uploading files)"
            value={imgPath}
            onChange={(e) => setImgPath(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            data-testid="gallery-caption-en"
            placeholder="Caption (English)"
            value={capEn}
            onChange={(e) => setCapEn(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <input
            type="text"
            data-testid="gallery-caption-ar"
            placeholder="Caption (Arabic)"
            value={capAr}
            onChange={(e) => setCapAr(e.target.value)}
            className="px-3 py-2 rounded-[6px] border border-carbon/25 bg-cream-white text-xs"
          />
          <div className="sm:col-span-2 flex flex-wrap items-center gap-4 text-xs">
            <label className="inline-flex items-center gap-2">
              <span className="uppercase text-carbon">Upload Images:</span>
              <input
                type="file"
                data-testid="gallery-file-input"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={(e) =>
                  setBatchFiles(Array.from(e.target.files ?? []))
                }
              />
            </label>
            <button
              type="submit"
              data-testid="add-gallery-btn"
              disabled={uploading}
              className="px-5 py-2 rounded-[100px] border-2 border-brick-red text-brick-red bg-cream-white text-xs uppercase cursor-pointer disabled:opacity-50"
            >
              {uploading ? "Uploading..." : "Add Batch with Images"}
            </button>
          </div>
        </form>

        <ul className="space-y-2 text-xs">
          {gallery.map((g) => (
            <li
              key={g.id}
              data-testid={`admin-gallery-${g.id}`}
              className="bg-cream-white rounded-[6px] border border-carbon/10 p-3 space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {g.image_path && (
                    <Image
                      src={g.image_path}
                      alt={g.batch_label || g.caption_en || "Batch photo"}
                      width={44}
                      height={54}
                      unoptimized
                      className="w-11 h-14 object-cover rounded-[4px] border border-carbon/15"
                    />
                  )}
                  <div>
                    <p className="text-carbon uppercase font-medium">
                      {g.batch_label || "Unlabelled Batch"}{" "}
                      <span className="text-press-black/60">
                        ({g.visible ? "Visible" : "Hidden"})
                      </span>
                    </p>
                    <p className="text-press-black/80">
                      {g.caption_en || g.caption_ar || g.image_path}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (editingGalleryId === g.id) {
                        setEditingGalleryId(null);
                      } else {
                        setEditingGalleryId(g.id);
                        setEditGalLabel(g.batch_label);
                        setEditGalCapEn(g.caption_en);
                        setEditGalCapAr(g.caption_ar);
                        setEditGalImgPath(g.image_path);
                      }
                    }}
                    className="text-carbon uppercase cursor-pointer"
                  >
                    {editingGalleryId === g.id ? "Close" : "Edit"}
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await updateAdminGalleryItem(g.id, {
                        visible: !g.visible,
                      });
                      await loadContent();
                    }}
                    className="text-carbon uppercase cursor-pointer"
                  >
                    {g.visible ? "Hide" : "Show"}
                  </button>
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
                </div>
              </div>

              {editingGalleryId === g.id && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-carbon/10">
                  <input
                    type="text"
                    value={editGalLabel}
                    onChange={(e) => setEditGalLabel(e.target.value)}
                    placeholder="Batch label"
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <input
                    type="text"
                    value={editGalImgPath}
                    onChange={(e) => setEditGalImgPath(e.target.value)}
                    placeholder="Image URL/path"
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <input
                    type="text"
                    value={editGalCapEn}
                    onChange={(e) => setEditGalCapEn(e.target.value)}
                    placeholder="Caption EN"
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <input
                    type="text"
                    value={editGalCapAr}
                    onChange={(e) => setEditGalCapAr(e.target.value)}
                    placeholder="Caption AR"
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <div>
                    <button
                      type="button"
                      onClick={() => handleSaveGalleryEdit(g.id)}
                      className="px-4 py-1.5 rounded-[100px] border border-carbon text-carbon text-xs uppercase cursor-pointer"
                    >
                      Save Batch Item
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>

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
        <form
          onSubmit={handleAddFaq}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3"
        >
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
              className="bg-cream-white rounded-[6px] border border-carbon/10 px-4 py-2.5 space-y-2"
            >
              <div className="flex items-center justify-between gap-3">
                <span>
                  {f.question_en} / {f.question_ar}
                </span>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (editingFaqId === f.id) {
                        setEditingFaqId(null);
                      } else {
                        setEditingFaqId(f.id);
                        setEditFaqQEn(f.question_en);
                        setEditFaqQAr(f.question_ar);
                        setEditFaqAEn(f.answer_en);
                        setEditFaqAAr(f.answer_ar);
                      }
                    }}
                    className="text-carbon uppercase cursor-pointer"
                  >
                    {editingFaqId === f.id ? "Close" : "Edit"}
                  </button>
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
                </div>
              </div>

              {editingFaqId === f.id && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-carbon/10">
                  <input
                    type="text"
                    value={editFaqQEn}
                    onChange={(e) => setEditFaqQEn(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <input
                    type="text"
                    value={editFaqQAr}
                    onChange={(e) => setEditFaqQAr(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <input
                    type="text"
                    value={editFaqAEn}
                    onChange={(e) => setEditFaqAEn(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <input
                    type="text"
                    value={editFaqAAr}
                    onChange={(e) => setEditFaqAAr(e.target.value)}
                    className="px-2.5 py-1.5 rounded-[6px] border border-carbon/25 text-xs"
                  />
                  <div>
                    <button
                      type="button"
                      onClick={() => handleSaveFaqEdit(f.id)}
                      className="px-4 py-1.5 rounded-[100px] border border-carbon text-carbon text-xs uppercase cursor-pointer"
                    >
                      Save FAQ
                    </button>
                  </div>
                </div>
              )}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
