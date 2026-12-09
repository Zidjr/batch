"use client";

import Image from "next/image";
import { SketchRulerIcon } from "@/components/SketchIcons";
import { SIZE_GUIDE_SLOT_IMAGES } from "@/lib/images/slots";
import { useLocale } from "@/lib/i18n/LocaleContext";
import { COPY, pickText } from "@/lib/i18n/copy";

const ZIP_UP_ROWS = [
  { size: "S", length: 65, width: 73 },
  { size: "M", length: 67, width: 75 },
  { size: "L", length: 69, width: 76 },
] as const;

const SIZES = ["S", "M", "L"] as const;

export default function SizeGuidePage() {
  const { locale } = useLocale();
  const tbd = pickText(COPY.sizeGuide.tbd, locale);

  return (
    <main className="w-full flex-1 bg-cream-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12 sm:py-16 space-y-12">
        <div className="border-b border-carbon/15 pb-8 space-y-3">
          <div className="flex items-center gap-3 text-carbon">
            <SketchRulerIcon className="w-9 h-9" />
            <h1 className="font-display font-black text-5xl sm:text-7xl leading-[0.86] tracking-[0.02em] uppercase">
              {pickText(COPY.sizeGuide.heading, locale)}
            </h1>
          </div>
          <p className="text-sm sm:text-base text-press-black max-w-2xl">
            {pickText(COPY.sizeGuide.subtitle, locale)}
          </p>
        </div>

        {/* Zip-ups — exact owner-confirmed numbers */}
        <section className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4">
          <h2 className="text-2xl text-carbon uppercase">
            {pickText(COPY.sizeGuide.zipUps.title, locale)}
          </h2>
          {SIZE_GUIDE_SLOT_IMAGES["zip-ups"] && (
            <div className="relative w-full aspect-[16/10] bg-cream-white rounded-[6px] border border-carbon/15 overflow-hidden">
              <Image
                src={SIZE_GUIDE_SLOT_IMAGES["zip-ups"]}
                alt={pickText(COPY.sizeGuide.zipUps.title, locale)}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse bg-cream-white rounded-[6px] overflow-hidden border border-carbon/15">
              <thead>
                <tr className="border-b border-carbon/15 text-carbon uppercase text-xs">
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sizeCol, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.zipUps.length, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.zipUps.width, locale)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {ZIP_UP_ROWS.map((row) => (
                  <tr
                    key={row.size}
                    className="border-b border-carbon/10 last:border-b-0"
                  >
                    <td className="p-3 text-carbon">{row.size}</td>
                    <td className="p-3 text-press-black">{row.length}</td>
                    <td className="p-3 text-press-black">{row.width}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Ringer T-shirt — measurement points only, numbers strictly TBD */}
        <section className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4">
          <h2 className="text-2xl text-carbon uppercase">
            {pickText(COPY.sizeGuide.ringerTee.title, locale)}
          </h2>
          {SIZE_GUIDE_SLOT_IMAGES["ringer-tee"] && (
            <div className="relative w-full aspect-[16/10] bg-cream-white rounded-[6px] border border-carbon/15 overflow-hidden">
              <Image
                src={SIZE_GUIDE_SLOT_IMAGES["ringer-tee"]}
                alt={pickText(COPY.sizeGuide.ringerTee.title, locale)}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse bg-cream-white rounded-[6px] overflow-hidden border border-carbon/15">
              <thead>
                <tr className="border-b border-carbon/15 text-carbon uppercase text-xs">
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sizeCol, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.ringerTee.chest, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.ringerTee.frontLength, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.ringerTee.sleeveLength, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.ringerTee.backWidth, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.ringerTee.armWidth, locale)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SIZES.map((size) => (
                  <tr
                    key={size}
                    className="border-b border-carbon/10 last:border-b-0"
                  >
                    <td className="p-3 text-carbon">{size}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Sweatpants — measurement points only, numbers strictly TBD */}
        <section className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4">
          <h2 className="text-2xl text-carbon uppercase">
            {pickText(COPY.sizeGuide.sweatpants.title, locale)}
          </h2>
          {SIZE_GUIDE_SLOT_IMAGES["sweatpants"] && (
            <div className="relative w-full aspect-[16/10] bg-cream-white rounded-[6px] border border-carbon/15 overflow-hidden">
              <Image
                src={SIZE_GUIDE_SLOT_IMAGES["sweatpants"]}
                alt={pickText(COPY.sizeGuide.sweatpants.title, locale)}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse bg-cream-white rounded-[6px] overflow-hidden border border-carbon/15">
              <thead>
                <tr className="border-b border-carbon/15 text-carbon uppercase text-xs">
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sizeCol, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sweatpants.inseam, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sweatpants.rise, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sweatpants.length, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sweatpants.waist, locale)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SIZES.map((size) => (
                  <tr
                    key={size}
                    className="border-b border-carbon/10 last:border-b-0"
                  >
                    <td className="p-3 text-carbon">{size}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* FW25 Hoodie Set size guide: measurement points only, numbers strictly TBD */}
        <section className="bg-soft-grey rounded-[6px] border border-carbon/15 p-6 space-y-4">
          <h2 className="text-2xl text-carbon uppercase">
            {pickText(COPY.sizeGuide.fw25HoodieSet.title, locale)}
          </h2>
          {SIZE_GUIDE_SLOT_IMAGES["fw25-hoodie-set"] && (
            <div className="relative w-full aspect-[16/10] bg-cream-white rounded-[6px] border border-carbon/15 overflow-hidden">
              <Image
                src={SIZE_GUIDE_SLOT_IMAGES["fw25-hoodie-set"]}
                alt={pickText(COPY.sizeGuide.fw25HoodieSet.title, locale)}
                fill
                unoptimized
                className="object-contain"
              />
            </div>
          )}
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse bg-cream-white rounded-[6px] overflow-hidden border border-carbon/15">
              <thead>
                <tr className="border-b border-carbon/15 text-carbon uppercase text-xs">
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.sizeCol, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.fw25HoodieSet.hoodieLength, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.fw25HoodieSet.hoodieWidth, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.fw25HoodieSet.pantsLength, locale)}
                  </th>
                  <th className="p-3 text-start">
                    {pickText(COPY.sizeGuide.fw25HoodieSet.pantsWaist, locale)}
                  </th>
                </tr>
              </thead>
              <tbody>
                {SIZES.map((size) => (
                  <tr
                    key={size}
                    className="border-b border-carbon/10 last:border-b-0"
                  >
                    <td className="p-3 text-carbon">{size}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                    <td className="p-3 text-press-black/70 text-xs">{tbd}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
