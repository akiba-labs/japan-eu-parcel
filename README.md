# Japan EU Parcel Check

Free checker for sending parcels from Japan to the EU by Japan Post after the 2026 EU rules: whether Japan Post accepts it (Germany refuses online-sale mail from 2026-11-09), which route works per country (IOSS + DDP via Zonos, IOSS + DAP, no IOSS), the €3 temporary duty + €2 Union handling fee per item, the PID rule and the €45 gift limit.

- Checker (GitHub Pages): https://akiba-labs.github.io/japan-eu-parcel/
- Rules JSON: https://akiba-labs.github.io/japan-eu-parcel/rules.json
- Agent docs: https://akiba-labs.github.io/japan-eu-parcel/llms.txt

The JSON API (`https://japan-eu-parcel.vercel.app/api/check`) and the MCP tool `japan_eu_parcel_check` are not available while the Vercel host is down. The checker on GitHub Pages works in the browser.

Sources: Japan Post EU notice 続報6 (2026-11-09, 1109_01), country-conditions change (1104_01), UGX Europe notice (1022_01); European Commission guidance on the EUR 3 customs duty and Union handling fee (version 5 Oct 2026); Council and Revenue (Ireland) pages. Rules as of 2026-11-11. `lib/jp-1109-matrix.json` is the parsed Japan Post table used by the tests.

**Disclaimer:** educational, not customs, tax or legal advice; not affiliated with Japan Post, Zonos or the European Commission. Japan Post and destination customs decide; check Japan Post's country conditions before you send.

```
npm install
npm test
npm run build
npm run build:pages
```

`npm run build` is the Vercel app (checker, JSON API, share pages). `npm run build:pages` writes `public/rules.json` from the repo's existing rules, then a static `out/` for GitHub Pages, and checks that internal links and assets resolve under `/japan-eu-parcel`. Server routes stay in the repo; the Pages script only moves them aside for that build.

GitHub settings: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Pushes to `main` deploy with `.github/workflows/pages.yml`. The copy-paste steps for the other tool repos are at the top of `scripts/build-pages.mjs`.
