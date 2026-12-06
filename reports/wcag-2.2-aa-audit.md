# WCAG 2.2 AA Audit & Remediation Report (`dot-net-course-portal`)

**Branch:** `chore/non-destructive-formatting`  
**Scope:** All **31 pages** (`index.html` and `sections/section-01.html` – `section-30.html`) across **both `dark` and `light` themes** (**62 page-theme audits total**).

## 1. Initial Audit Findings (Issues Detected & Resolved)
Running a live Chromium DOM audit revealed WCAG 2.2 AA failures missed by earlier static token checks:

| Issue Detected | Affected Elements / Pages | Remediation Applied |
|---|---|---|
| `--text-dim: #64748b` contrast `< 4.5:1` (3.5:1 – 4.34:1) | Badges, breadcrumbs, table headers (`th`), TOC links, footer, progress labels across dark & light modes | Updated `--text-dim` to `#94a3b8` (dark) and `#475569` (light) in `assets/css/docs.css` |
| White `#ffffff` text on `#a78bfa` lavender button fill (`2.72:1`) | `.hero-cta-primary`, `.continue-action-btn`, `.filter-pill.active` in dark mode | Introduced `--accent-btn-bg: #6d28d9` / `--accent-btn-hover: #5b21b6` (`7.18:1`) |
| Reduced opacity dimming foreground contrast (`1.88:1` – `4.47:1`) | `.sidebar-sec-num` (`0.75`), `.sidebar-group-title > span` (`0.7`), `.breadcrumb-sep` (`0.5`) | Removed opacity dimming and applied explicit `--text-muted` / `--accent-primary` colors |
| Light-mode module & `.sec-cs-badge` low contrast (`1.61:1` – `2.57:1`) | `Module 1`–`Module 8` badges and `⚡ Included` pills on `index.html` in light mode | Added light-mode overrides (`#3730a3`, `#5b21b6`, `#6b21a8`, `#0e7490`, `#047857`, `#86198f`, `#be123c`) |
| WCAG 2.2 SC 2.5.8 target size `< 24px` height | `.header-nav-link` (`22px`), `.sidebar-collapse-btn` (`21px`), `.copy-code-btn` (`23px`), `.toc-link` (`17px`) | Enforced `min-height: 24px`–`26px` with vertical padding across all controls |
| Heading hierarchy skip (`h1 -> h3`) on `index.html` | Dynamic Resume Learning card (`main.js`) rendered `<h3>` before `<h2>` | Updated `.continue-title` to `<h2>` in `assets/js/main.js` |
| Missing reduced-motion CSS support | Global transitions ignored OS reduced-motion setting | Added `@media (prefers-reduced-motion: reduce)` rule in `assets/css/docs.css` |

## 2. Final Re-Test Results (Zero Violations)
- **Live Playwright DOM Audit (`62` page-theme runs — 31 pages × dark/light):**
  - `pagesWithAnyViolation`: **0**
  - Text contrast failures (`< 4.5:1` normal / `< 3.0:1` large): **0** across all 62 runs
  - Interactive controls `< 24x24px` (WCAG 2.2 SC 2.5.8): **0** across all 62 runs
  - Heading skips / multiple `<h1>`s / missing `alt` / unnamed buttons: **0** across all 62 runs
  - Keyboard Tab focus verification: `.skip-link` reachable with solid `:focus-visible` indicator
- **Static Token Audit (`node tools/contrast_audit.js`):** `PASSED`, `Violations: 0` across all 36 token pairs.
