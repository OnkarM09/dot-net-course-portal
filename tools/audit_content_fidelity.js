import fs from 'fs';
import path from 'path';

const ROOT = process.cwd();
const EXTRACTED = path.join(ROOT, 'data', 'extracted');
const SECTIONS = path.join(ROOT, 'sections');
const OUT = path.join(ROOT, 'reports', 'fidelity-analysis.json');

function decodeEntities(s) {
  return s
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(parseInt(n, 10)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)));
}

function stripTags(html) {
  return decodeEntities(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
  )
    .replace(/\s+/g, ' ')
    .trim();
}

function tokenize(s) {
  return (s.match(/[A-Za-z0-9_]+/g) || []).map((t) => t.toLowerCase());
}

function normLine(s) {
  return s.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
}

function stripListMarker(s) {
  return s.replace(/^\s*(?:[\u2022\u25E6\u25AA\u25CF\u2023\u2043\u00B7]|o|\d+[.)])\s+/, '').trim();
}

function isBanner(line) {
  return /true\s+ultimate\s+guide/i.test(line) || /^section\s*\d+\s*[:\-–].*(notes|cheat\s*sheet)/i.test(line);
}

function extractHtml(secFile) {
  const html = fs.readFileSync(secFile, 'utf8');
  const articleMatch = html.match(/<article class="docs-content">([\s\S]*?)<\/article>/);
  const article = articleMatch ? articleMatch[1] : '';
  const codeBlocks = [];
  const codeRe = /<pre><code[^>]*>([\s\S]*?)<\/code><\/pre>/g;
  let m;
  while ((m = codeRe.exec(article))) {
    codeBlocks.push({
      index: codeBlocks.length,
      text: decodeEntities(m[1]).replace(/\r\n/g, '\n'),
    });
  }
  const headings = [];
  const hRe = /<h([23])[^>]*>([\s\S]*?)<\/h\1>/g;
  while ((m = hRe.exec(article))) headings.push({ level: +m[1], text: stripTags(m[2]) });
  return {
    articleText: stripTags(article),
    headings,
    codeBlocks,
  };
}

function buildTokenIndex(tokens) {
  const map = new Map();
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (!map.has(t)) map.set(t, []);
    map.get(t).push(i);
  }
  return map;
}

function containsSequence(tokens, index, seq) {
  if (!seq.length) return true;
  const starts = index.get(seq[0]);
  if (!starts || !starts.length) return false;
  for (const s of starts) {
    if (s + seq.length > tokens.length) continue;
    let ok = true;
    for (let k = 1; k < seq.length; k++) {
      if (tokens[s + k] !== seq[k]) {
        ok = false;
        break;
      }
    }
    if (ok) return true;
  }
  return false;
}

function buildLineIndex(notes, cheat) {
  const map = new Map();
  const all = [];
  for (const src of [notes, cheat].filter(Boolean)) {
    for (const pg of src.pages) {
      for (const block of pg.blocks) {
        if (block.type === 'banner_header') continue;
        for (const raw of block.lines) {
          const line = normLine(raw);
          if (!line || isBanner(line)) continue;
          const entry = { page: pg.page_number, type: block.type, cheat: !!src.is_cheatsheet, text: line };
          all.push(entry);
          if (!map.has(line)) map.set(line, []);
          map.get(line).push(entry);
        }
      }
    }
  }
  return { map, all };
}

const results = [];
let totalPdfLines = 0;
let totalCodeBlocks = 0;

for (let n = 1; n <= 30; n++) {
  const sec = String(n).padStart(2, '0');
  const notesFile = path.join(EXTRACTED, `section-${sec}.json`);
  const cheatFile = path.join(EXTRACTED, `cheatsheet-${sec}.json`);
  const htmlFile = path.join(SECTIONS, `section-${sec}.html`);
  if (!fs.existsSync(notesFile) || !fs.existsSync(htmlFile)) continue;
  const notes = JSON.parse(fs.readFileSync(notesFile, 'utf8'));
  const cheat = fs.existsSync(cheatFile) ? JSON.parse(fs.readFileSync(cheatFile, 'utf8')) : null;
  const site = extractHtml(htmlFile);

  // Section 01's notes and cheat sheet are the same PDF; the site renders it
  // once from the notes JSON, so don't audit the duplicate cheat extraction.
  const cheatForAudit = cheat && cheat.source_file !== notes.source_file ? cheat : null;
  const lineIndex = buildLineIndex(notes, cheatForAudit);
  totalPdfLines += lineIndex.all.length;

  const siteTokens = tokenize(site.articleText);
  const siteTokenIndex = buildTokenIndex(siteTokens);
  const codeTokens = tokenize(site.codeBlocks.map((b) => b.text).join('\n'));
  const codeTokenIndex = buildTokenIndex(codeTokens);

  const siteHeadingNorm = new Set(site.headings.map((h) => normLine(h.text).toLowerCase()));

  const missingLines = [];
  const codeLinesInProseOnly = [];
  const headingsMissing = [];
  const seen = new Set();

  for (const entry of lineIndex.all) {
    const seq = tokenize(stripListMarker(entry.text));
    if (!seq.length) continue;
    const key = `${entry.cheat ? 'C' : 'N'}${entry.page}|${entry.type}|${entry.text}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const presentAnywhere = seq.length <= 2 ? siteTokens.includes(seq[0]) : containsSequence(siteTokens, siteTokenIndex, seq);
    const presentInCode = seq.length <= 2 ? codeTokens.includes(seq[0]) : containsSequence(codeTokens, codeTokenIndex, seq);

    if (!presentAnywhere) {
      missingLines.push({ page: entry.page, cheat: entry.cheat, type: entry.type, text: entry.text });
    } else if (entry.type === 'code' && !presentInCode) {
      codeLinesInProseOnly.push({ page: entry.page, cheat: entry.cheat, text: entry.text });
    } else if (entry.type === 'heading' && !siteHeadingNorm.has(entry.text.toLowerCase())) {
      headingsMissing.push({ page: entry.page, cheat: entry.cheat, text: entry.text });
    }
  }

  const contamination = [];
  const suspiciousBlocks = [];
  let blockIdx = 0;
  for (const block of site.codeBlocks) {
    const lines = block.text.split('\n').map(normLine).filter(Boolean);
    const bad = [];
    for (const line of lines) {
      const matches = lineIndex.map.get(line);
      if (!matches) continue;
      const hasCodeMatch = matches.some((x) => x.type === 'code');
      const nonCode = hasCodeMatch ? null : matches.find((x) => x.type !== 'code');
      if (nonCode) bad.push({ line, pdfType: nonCode.type, page: nonCode.page });
    }
    if (bad.length) contamination.push({ index: blockIdx, bad, text: block.text.slice(0, 300) });

    const legitCodeStart = /^(dotnet|npm|npx|git|curl)\s|^@(model|using|inject|addTagHelper|removeTagHelper|tagHelperPrefix|page|layout|namespace|inherits|implements|section|functions)\b|^(public|private|protected|internal|class|interface|record|struct|enum|namespace|using)\s|^\[[A-Z][A-Za-z0-9_.]*[\]\(]/;
    const proseLike = lines.filter(
      (l) => !/[=;{}()<>\[\]]/.test(l) &&
        /[a-z]{3,}\s+[a-z]{3,}/i.test(l) &&
        !/^\/\//.test(l) &&
        !legitCodeStart.test(l)
    );
    if (lines.length && (proseLike.length >= Math.ceil(lines.length * 0.5) || lines.length === 0)) {
      suspiciousBlocks.push({ index: blockIdx, reason: 'prose-like', text: block.text.slice(0, 300) });
    }
    blockIdx++;
  }

  totalCodeBlocks += site.codeBlocks.length;
  results.push({
    section: sec,
    notesPdf: notes.source_file,
    notesPages: notes.total_pages,
    cheatPdf: cheat ? cheat.source_file : null,
    cheatPages: cheat ? cheat.total_pages : 0,
    pdfLines: lineIndex.all.length,
    htmlCodeBlocks: site.codeBlocks.length,
    missingLines,
    codeLinesInProseOnly,
    headingsMissing,
    codeBlockContamination: contamination,
    suspiciousBlocks,
  });
}

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify({ generatedAt: new Date().toISOString(), totalPdfLines, totalCodeBlocks, results }, null, 2));
console.log('Wrote', OUT);
for (const r of results) {
  console.log(
    `S${r.section} pdflines=${r.pdfLines} code=${r.htmlCodeBlocks} MISSING=${r.missingLines.length} codeInProse=${r.codeLinesInProseOnly.length} headingMissing=${r.headingsMissing.length} contamination=${r.codeBlockContamination.length} suspicious=${r.suspiciousBlocks.length}`
  );
}
