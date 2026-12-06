import fs from 'fs';
import path from 'path';

const MANIFEST_FILE = 'data/section-manifest.json';
const ANALYSIS_FILE = 'reports/fidelity-analysis.json';
const JSON_REPORT = 'reports/content-accuracy-audit.json';
const MAPPING_REPORT = 'reports/pdf-to-website-mapping.md';

const manifest = JSON.parse(fs.readFileSync(MANIFEST_FILE, 'utf8'));
const analysis = JSON.parse(fs.readFileSync(ANALYSIS_FILE, 'utf8'));

const rows = manifest.sections.map((s) => {
  const a = analysis.results.find((r) => r.section === s.normalized_section) || {};
  const html = fs.readFileSync(path.join('sections', s.html_filename), 'utf8');
  return {
    section: s.normalized_section,
    title: s.title,
    module_number: s.module_number,
    module_title: s.module_title,
    notes_pdf: s.source_pdf,
    notes_pages: s.page_count,
    cheatsheet_pdf: s.has_cheatsheet ? s.cheatsheet_file : null,
    cheatsheet_pages: s.has_cheatsheet ? s.cheatsheet_pages : 0,
    html_file: s.html_filename,
    pdf_lines_audited: a.pdfLines || 0,
    code_blocks: a.htmlCodeBlocks || 0,
    headings: (html.match(/<h[23][\s>]/g) || []).length,
    missing_lines: (a.missingLines || []).length,
    code_lines_in_prose: (a.codeLinesInProseOnly || []).length,
    missing_headings: (a.headingsMissing || []).length,
    code_contamination: (a.codeBlockContamination || []).length,
    suspicious_blocks: (a.suspiciousBlocks || []).length,
  };
});

const totals = {
  sections: rows.length,
  modules: manifest.total_modules,
  notes_pages: rows.reduce((a, r) => a + r.notes_pages, 0),
  cheatsheet_pages: rows.reduce((a, r) => a + r.cheatsheet_pages, 0),
  pdf_lines: rows.reduce((a, r) => a + r.pdf_lines_audited, 0),
  code_blocks: rows.reduce((a, r) => a + r.code_blocks, 0),
  headings: rows.reduce((a, r) => a + r.headings, 0),
  missing_lines: rows.reduce((a, r) => a + r.missing_lines, 0),
  code_lines_in_prose: rows.reduce((a, r) => a + r.code_lines_in_prose, 0),
  missing_headings: rows.reduce((a, r) => a + r.missing_headings, 0),
  code_contamination: rows.reduce((a, r) => a + r.code_contamination, 0),
  suspicious_blocks: rows.reduce((a, r) => a + r.suspicious_blocks, 0),
};

const report = {
  generated_at: new Date().toISOString(),
  source_root: 'D:/Dot net core/Asp.Net_Core_-Udemy-/Notes-20250125T050818Z-001',
  methodology: {
    extraction: 'PDF text extracted with pdfjs-dist; lines reconstructed from glyph positions and font metadata.',
    reconciliation: 'Every extracted PDF line is tokenized and searched in the rendered article text and code blocks.',
    checks: [
      'missing_lines: PDF lines absent from the rendered page',
      'code_lines_in_prose: lines classified as code in the PDF but rendered only as prose',
      'missing_headings: PDF headings absent from rendered heading elements',
      'code_contamination: rendered code lines that the PDF never classifies as code',
      'suspicious_blocks: code blocks whose content looks prose-like',
    ],
  },
  totals,
  sections: rows,
};

fs.writeFileSync(JSON_REPORT, JSON.stringify(report, null, 2) + '\n', 'utf8');

const md = [];
md.push('# PDF to Website Mapping');
md.push('');
md.push(`Generated: ${report.generated_at}`);
md.push('');
md.push(`Source root: \`${report.source_root}\``);
md.push('');
md.push('Every source PDF is mapped to one generated section page. Section 01 is sourced from its Cheat Sheet PDF because the notes and cheat sheet are the same file.');
md.push('');
md.push('## Summary');
md.push('');
md.push('| Metric | Value |');
md.push('| --- | ---: |');
md.push(`| Sections | ${totals.sections} |`);
md.push(`| Modules | ${totals.modules} |`);
md.push(`| Notes pages | ${totals.notes_pages} |`);
md.push(`| Cheat Sheet pages | ${totals.cheatsheet_pages} |`);
md.push(`| Total PDF pages | ${totals.notes_pages + totals.cheatsheet_pages} |`);
md.push(`| PDF lines audited | ${totals.pdf_lines} |`);
md.push(`| Rendered code blocks | ${totals.code_blocks} |`);
md.push(`| Rendered headings | ${totals.headings} |`);
md.push('');
md.push('## Section Mapping');
md.push('');
md.push('| Section | Title | Module | Notes PDF | Pages | Cheat Sheet PDF | Pages | Website | Code blocks | Headings |');
md.push('| ---: | --- | ---: | --- | ---: | --- | ---: | --- | ---: | ---: |');
for (const r of rows) {
  md.push(
    `| ${r.section} | ${r.title} | ${r.module_number} | ${r.notes_pdf} | ${r.notes_pages} | ${r.cheatsheet_pdf || '—'} | ${r.cheatsheet_pages || '—'} | ${r.html_file} | ${r.code_blocks} | ${r.headings} |`
  );
}
md.push('');
fs.writeFileSync(MAPPING_REPORT, md.join('\n'), 'utf8');

console.log(`Wrote ${JSON_REPORT}`);
console.log(`Wrote ${MAPPING_REPORT}`);
console.log(JSON.stringify(totals));
