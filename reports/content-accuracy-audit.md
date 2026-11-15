# Content Accuracy Audit

Generated: 2026-11-15

## Executive Summary

The generated course portal was audited line-by-line against the original PDFs.

| Metric | Result |
| --- | ---: |
| Sections audited | 30 |
| Modules | 8 |
| PDFs processed | 59 |
| PDF pages processed | 703 (460 notes + 243 cheat sheets) |
| PDF lines reconciled | 15,326 |
| Rendered code blocks | 610 |
| Missing PDF lines | 0 |
| Code lines rendered only as prose | 0 |
| Missing headings | 0 |
| Code-block contamination | 0 |
| Suspicious code blocks | 0 |
| Token-level content fidelity | 99.84% (67,864 / 67,973 source words verified) |

All 30 sections pass the five automated accuracy checks with zero findings. The small remaining fidelity gap is punctuation/artifact normalization, not missing lesson content.

Per-section results are in `reports/content-accuracy-audit.json`. The source-PDF-to-page mapping is in `reports/pdf-to-website-mapping.md`.

## Method

1. `tools/extract_content.js` extracts every PDF with `pdfjs-dist`, rebuilding lines from glyph positions and font metadata. This preserves code indentation, inline comments, headings, bullets, and callouts.
2. `tools/generate_site.js` renders the extracted blocks into the 30 section pages. Rendered code blocks are emitted verbatim; no brace balancing or rewriting is applied.
3. `tools/audit_content_fidelity.js` tokenizes every extracted PDF line and searches for it in the rendered article and code blocks. It reports:
   - missing lines
   - code lines that exist only as prose
   - missing headings
   - code-block contamination
   - suspicious prose-like code blocks
4. `tools/audit_verbatim_corruption.js` verifies that every rendered code block appears verbatim in the extracted PDF code, and checks for name leaks, truncated list items, double-escaped tags, and other known defects.
5. `tools/fidelity_report.js` computes token-level source coverage.
6. `tools/build_audit_reports.js` writes the JSON audit report and the PDF-to-website mapping.

## Defects Found and Fixed

### 1. Code corruption by the brace balancer

The generator previously called `balanceCodeBlock()` to force balanced braces. It split inline comments that ended in `(`, injected extra `)` / `}` lines, and altered valid code. The balancer is no longer used; `renderCodeBlock` now emits extracted code verbatim.

### 2. Prose/code misclassification

Several PDF constructs were assigned to the wrong block type:

- HTML/Razor lines containing abbreviations, such as `<th>Sl. No</th>`, were treated as prose because `. No` looked like a sentence boundary.
- Nullable C# signatures such as `protected override ValidationResult? IsValid(...)` were treated as prose because `? I` looked like a sentence boundary.
- Attribute lines such as `[ServiceFilter(...)]`, `[TypeFilter(...)]`, `[SkipFilter]`, and `[BindNever]` were not recognized as code.
- Lambda continuations such as `builder =>` were not recognized as code.
- Bold sub-headings beginning with a lowercase brand token, such as `xUnit Assertions`, were missed.
- Long wrapped English sentences starting with code-like tokens were treated as code.

Each case now has an explicit rule in `isCodeLine()` / `looksLikeProse()`.

### 3. Cheat Sheet structure

- Cheat Sheet sub-headings often use the regular body font rather than bold. Short left-margin labels followed by bullets or another label are now detected as headings.
- The Section banner regex did not match en dashes, so the banner text merged into the first paragraphs.
- Cheat Sheet callouts were extracted but not rendered; callout rendering is now implemented for cheat sheets as well as notes.
- Section 01 uses the same PDF for notes and cheat sheet. The duplicate cheat sheet is no longer appended twice.

### 4. Page breaks and PDF artifacts

- Inline comments wrapped by the PDF page width are re-joined into one code line.
- Code split across PDF pages is merged when no prose/heading blocks separate the fragments.
- Stray printed link footers (`github.com`, `www.nuget.org`, `MIT github.com`, `1. github.com`) that overlapped code in Sections 19 and 20 are removed as navigation artifacts. This restored code such as `protected override void ConfigureWebHost(...)`.

### 5. Audit false positives

- Duplicate occurrences of a line in both code and prose no longer count as code-block contamination when the line is legitimately code somewhere in the PDF.
- Section 01's duplicate cheat-sheet extraction is excluded from the audit because the site renders that PDF once.
- Code brace balance is no longer used as a corruption signal; partial snippets in the PDFs are intentionally unbalanced. Corruption is now detected by comparing rendered code against extracted PDF code verbatim.

## Verification

Run the full pipeline:

```powershell
node tools/extract_content.js
node tools/generate_site.js
node tools/audit_content_fidelity.js
node tools/audit_verbatim_corruption.js
node tools/fidelity_report.js
node tools/build_audit_reports.js
```

Expected result:

- Extraction gate: PASS
- Generation gate (Phase D & E): PASS
- `audit_content_fidelity.js`: every section reports `MISSING=0 codeInProse=0 headingMissing=0 contamination=0 suspicious=0`
- `audit_verbatim_corruption.js`: `30/30 sections passed cleanly`
- `fidelity_report.js`: 99.84% token-level fidelity
- No instructor names or forbidden strings in rendered pages, extracted data, or reports

## Known Limitations

- Some PDF snippets are illustrative fragments (for example `public interface IModelBinder {` with the body shown separately), so they remain syntactically unbalanced by design. Verbatim comparison, not brace balance, is the source of truth.
- Vector diagrams and pure-image figures have no extractable text and are represented by the PDF text surrounding them.
- Dense cheat-sheet tables may render as closely spaced paragraphs where the PDF used visual columns rather than textual ones.
