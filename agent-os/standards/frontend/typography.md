# Typography

- **Obviously** (`assets/fonts/obviously-demo/ObviouslyDemo-Black.otf`, weight 900, loaded with `next/font/local` as CSS var `--font-obviously`) is used for the **wordmark and big display headlines** (`font-display font-black … uppercase tracking-[0.02em] leading-[0.84–0.88]`).
- **Anton** (`@fontsource/anton`) is used for **everything else**: body, buttons, labels, tables, forms. It is also the fallback for display (`--font-display: var(--font-obviously), "Anton", …`).
- Tailwind tokens: `font-display` (headlines), `font-sans`/`font-mono` (both Anton). Do not introduce Inter, JetBrains Mono, Space Grotesk or any other family into this project.
- Headlines are uppercase with tight leading (`leading-[0.84]`–`[0.88]`); hero wordmark scale `text-[clamp(4.5rem,18vw,13rem)]`.
- Obviously is a **demo font** licensed for the private demo domain — confirm commercial licensing before a public store launch (`docs/DECISIONS.md`).
- Arabic falls back through `"Geeza Pro"` in the font stacks; test RTL screens for clipped headlines.
