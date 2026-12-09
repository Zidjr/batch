# Deployment — Static Export on GitHub Pages

- **Site:** `https://batch.abdullahzidan.me` → GitHub Pages for repo `Zidjr/batch` (DNS: Cloudflare CNAME to `zidjr.github.io`; `public/CNAME` = `batch.abdullahzidan.me`).
- **Static export only:** `next.config.ts` has `output: "export"` + `images.unoptimized`. No server runtime, API routes, middleware, or server actions — all data access is client-side Supabase (anon key) guarded by RLS/RPCs, so admin and customer pages are client components.
- **Dynamic params via query strings** (e.g. `/product?slug=…`, `/track?code=…`) — no dynamic route segments.
- **CI:** `.github/workflows/*.yml` "Deploy to GitHub Pages" runs on push to `main` (Node 22, `npm ci`, `npm run build`, upload `./out`, `deploy-pages`). Public Supabase URL/anon key come from repo variables.
- **Flow for every change:** commit → push `main` → `gh run watch --repo Zidjr/batch <id> --exit-status` → confirm HTTP 200 on the changed routes → live browser verification.
- Never commit `out/`, `.next/`, `.env*`. Large raw assets (`assets/real-images.zip`, raw jpgs under `real-images/`) are git-ignored.
- **Repo isolation:** `Zidjr/batch` (this project) is separate from `Zidjr/batch-valiente` (`batchh.abdullahzidan.me`, folder `Batch-Valiente`). Do not edit one while working on the other.
