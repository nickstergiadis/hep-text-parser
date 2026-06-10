# HEP Builder Pro

HEP Builder Pro is a deterministic, static web app for converting clinician shorthand into a patient-ready exercise program.

## Production architecture (single source of truth)

- **Production app:** repository root (`index.html`, `app.js`, `style.css`).
- **Canonical exercise model:** `data/exercises_master.json`.
- **Video data:** `data/video_whitelist.json` (batch/candidate metadata; not used at runtime).
- **Matching logic:** `src/video/`.
- **Program output helpers:** `src/app/output.js`.
- **`upload-ready/`:** optional generated mirror for manual/static handoff workflows only; **not** the GitHub Pages deploy source.

## Video policy

- Runtime behavior uses canonical YouTube search-result links for known exercises.
- Known exercises resolve to a durable `/results?search_query=` URL labeled **"Search for video"**.
- Unrecognized exercises use deterministic fallback: **"Video currently unavailable."**
- Direct watch links (`youtube.com/watch?v=`) are never generated; only stable search-result URLs are used.
- `data/video_whitelist.json` is retained as batch/candidate metadata only; it is not consulted at runtime.

## Local commands

```bash
npm test
npm run verify:production
npm run check
npm run sync:upload-ready
```

## GitHub Pages deployment (first-class path)

Single deploy path: **GitHub Actions workflow** at `.github/workflows/deploy-pages.yml`.

- Triggered on push to `main` or manually.
- Runs `npm run check` before deploying.
- Publishes repo root (`path: .`) as the single static Pages artifact source.
- Does **not** depend on `upload-ready/`.

## Production readiness checklist

- **Source of truth:** root app + canonical JSON data.
- **Deployment target:** GitHub Pages workflow (`deploy-pages.yml`).
- **Verification:** `npm run check` (tests + production file/data validation).
- **Video strategy:** canonical YouTube search-result URLs for known exercises; deterministic fallback for unknown exercises.
- **Known limitation:** unrecognized exercise names render "Video currently unavailable." fallback text.
