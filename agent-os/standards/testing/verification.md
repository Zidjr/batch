# Verification & Testing

- Every stage/change ends with: `npm run build`, `npm run lint`, `npm test` (Playwright; `playwright.config.ts` serves `out/` via `scripts/serve-out.mjs` on port 3000, 1 worker), then a live check on `https://batch.abdullahzidan.me`.
- **Two-role proof:** any auth/data/business rule is tested in both directions — allowed action works, forbidden action is blocked at the API/DB level (403 / `42501` / unchanged row), not just in the UI. A Walkthrough with only happy-path screenshots is not done.
- Specs are staged: `stage1-smoke` (hero, fonts, Swiss pattern, assets), `stage2-rls-static`, `stage3-storefront`, `stage4-auth`, `stage5-orders`, `stage6-instapay`, `stage7-proof-gate`, `stage8-admin-panel`, `stage9-security-audit`. Add assertions to the matching spec; don't weaken or delete existing ones.
- Never weaken an assertion, policy or check to make a test pass — report the failing command + output and fix the cause. Never put forbidden secret literals (`service_role`, `postgres://`, …) in tests (pre-commit rejects them).
- Run tests with `NO_PROXY=127.0.0.1,localhost no_proxy=127.0.0.1,localhost npm test` on the Mac sandbox; live-Supabase scripts need `NODE_USE_ENV_PROXY=1`.
- Reload/restart persistence is proven against Supabase rows, never `localStorage` (zero `localStorage` in `src/`).
- Live verification uses a fresh browser subagent against the deployed URL (mobile 390×844 **and** desktop 1280×800): zero console/page errors, zero horizontal overflow, zero broken images. GitHub Pages caches HTML for 10 minutes (`max-age=600`) and assets for 4 hours — use a `?cb=` query or a changed URL to verify fresh deploys.
