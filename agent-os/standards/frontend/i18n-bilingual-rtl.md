# Bilingual EN/AR (RTL)

- Every customer-facing string exists in **both** English and Arabic as two stored fields — never auto-translate.
- Static UI copy lives in `src/lib/i18n/copy.ts` as `{ en, ar }` objects (`BiText`); render with `pickText(COPY.x.y, locale)`. DB content uses paired columns (`name_en`/`name_ar`, `question_en`/`question_ar`, `caption_en`/`caption_ar`, …).
- Locale state comes from `useLocale()` (`LocaleContext`): sets `document.documentElement.lang` and `dir` (`rtl` for `ar`). The header toggle has `data-testid="lang-toggle"` and the label shows the *other* language ("العربية" / "EN").
- Use logical Tailwind utilities (`ps-`, `pe-`, `ms-`, `me-`, `start-`, `end-`, `text-start`, `border-s-*`) instead of `left/right` so RTL flips correctly. Carousel tracks stay `dir="ltr"` on purpose.
- Verbatim policy/legal text must be identical in EN; Arabic equivalents are stored alongside — don't paraphrase either side.
- New copy = add both languages in the same change; a test toggles EN→AR→EN and checks `dir`/`lang`.
