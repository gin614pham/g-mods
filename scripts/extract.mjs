/**
 * Extract & align Gunfire Reborn localization data:
 * - Reads raw/vi_template/#GF_defaultcsv.csv (Language,9 template + wrapFont metadata)
 * - Reads raw/zh_source/#GF_defaultcsv.csv (2-way EN + Simplified Chinese ZH source)
 * - Writes data/template.json (ordered row layout)
 * - Splits into Phase 1 & Phase 2 translation batch files (~220 rows/batch)
 * - Extracts top bracketed terms [Term] to help build data/glossary.json
 * - Writes reports/extract-summary.md
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseGunfireCsv } from './lib/csv.mjs';
import {
  classifyEntry,
  extractBracketTerms,
  getKeyPrefix,
  unwrapViFont,
} from './lib/text-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const VI_TEMPLATE_CSV = path.join(ROOT, 'raw', 'vi_template', '#GF_defaultcsv.csv');
const ZH_SOURCE_CSV = path.join(ROOT, 'raw', 'zh_source', '#GF_defaultcsv.csv');
const DATA_DIR = path.join(ROOT, 'data');
const BATCHES_DIR = path.join(DATA_DIR, 'batches');
const REPORTS_DIR = path.join(ROOT, 'reports');

const BATCH_SIZE = 220;

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function clearJsonFiles(dir) {
  if (!fs.existsSync(dir)) return;
  for (const file of fs.readdirSync(dir)) {
    if (file.endsWith('.json')) {
      fs.unlinkSync(path.join(dir, file));
    }
  }
}

export function runExtract({
  viTemplatePath = VI_TEMPLATE_CSV,
  zhSourcePath = ZH_SOURCE_CSV,
  outputDataDir = DATA_DIR,
  outputReportsDir = REPORTS_DIR,
  batchSize = BATCH_SIZE,
} = {}) {
  if (!fs.existsSync(viTemplatePath)) {
    throw new Error(`Missing VI template CSV: ${viTemplatePath}`);
  }
  if (!fs.existsSync(zhSourcePath)) {
    throw new Error(
      `Missing Simplified Chinese source CSV: ${zhSourcePath}\n` +
        'Please switch Gunfire Reborn to Simplified Chinese (简体中文), click "Create translation", ' +
        'and copy #GF_defaultcsv.csv into raw/zh_source/.'
    );
  }

  const viParsed = parseGunfireCsv(fs.readFileSync(viTemplatePath, 'utf8'));
  const zhParsed = parseGunfireCsv(fs.readFileSync(zhSourcePath, 'utf8'));

  // Build atomic key -> { zh, en } lookup from ZH export
  const zhByAtomicKey = new Map();
  for (const entry of zhParsed.entries) {
    const { inner: zhClean } = unwrapViFont(entry.local);
    for (const key of entry.keys) {
      zhByAtomicKey.set(key, {
        zh: zhClean,
        en: entry.en,
      });
    }
  }

  const templateRows = [];
  const buckets = {
    phase1: new Map(),
    phase2: new Map(),
  };
  const prefixCounts = new Map();
  const bracketTermCounts = new Map();

  let matchedZhCount = 0;
  let multiZhConflictCount = 0;
  let missingZhCount = 0;
  let wrapFontTrueCount = 0;

  for (const entry of viParsed.entries) {
    const { wrapFont } = unwrapViFont(entry.local);
    if (wrapFont) wrapFontTrueCount++;

    // Resolve ZH text by looking up atomic keys
    const zhSet = new Set();
    for (const k of entry.keys) {
      const hit = zhByAtomicKey.get(k);
      if (hit && hit.zh !== '') {
        zhSet.add(hit.zh);
      }
    }

    const zhList = [...zhSet];
    let zh = '';
    if (zhList.length === 1) {
      zh = zhList[0];
      matchedZhCount++;
    } else if (zhList.length > 1) {
      zh = zhList.join(' /// ');
      matchedZhCount++;
      multiZhConflictCount++;
    } else {
      missingZhCount++;
    }

    const { phase, category } = classifyEntry(entry);
    const prefix = getKeyPrefix(entry.rawKey);
    prefixCounts.set(prefix, (prefixCounts.get(prefix) ?? 0) + 1);

    for (const term of extractBracketTerms(entry.en)) {
      bracketTermCounts.set(term, (bracketTermCounts.get(term) ?? 0) + 1);
    }

    templateRows.push({
      rowIndex: entry.rowIndex,
      section: entry.section,
      rawKey: entry.rawKey,
      en: entry.en,
      zh,
      wrapFont,
      phase,
      category,
    });

    const phaseMap = buckets[phase];
    if (!phaseMap.has(category)) {
      phaseMap.set(category, []);
    }
    phaseMap.get(category).push({
      rowIndex: entry.rowIndex,
      section: entry.section,
      rawKey: entry.rawKey,
      en: entry.en,
      zh,
      wrapFont,
    });
  }

  ensureDir(outputDataDir);
  ensureDir(path.join(outputDataDir, 'batches', 'phase1'));
  ensureDir(path.join(outputDataDir, 'batches', 'phase2'));
  ensureDir(outputReportsDir);

  clearJsonFiles(path.join(outputDataDir, 'batches', 'phase1'));
  clearJsonFiles(path.join(outputDataDir, 'batches', 'phase2'));

  // Write master template
  const templateObj = {
    meta: {
      languageId: viParsed.languageId,
      zhLanguageId: zhParsed.languageId,
      totalRows: templateRows.length,
      normalTextRows: templateRows.filter((r) => r.section === 'NormalText').length,
      specialTextRows: templateRows.filter((r) => r.section === 'SpecialText').length,
      wrapFontTrueCount,
      matchedZhCount,
      missingZhCount,
      multiZhConflictCount,
      extractedAt: new Date().toISOString(),
    },
    rows: templateRows,
  };
  fs.writeFileSync(path.join(outputDataDir, 'template.json'), JSON.stringify(templateObj, null, 2), 'utf8');

  // Write deterministic batch files
  const batchManifest = [];
  for (const phase of ['phase1', 'phase2']) {
    const categories = [...buckets[phase].keys()].sort();
    for (const category of categories) {
      const items = buckets[phase].get(category);
      const totalParts = Math.ceil(items.length / batchSize);
      for (let part = 0; part < totalParts; part++) {
        const slice = items.slice(part * batchSize, (part + 1) * batchSize);
        const partStr = String(part + 1).padStart(2, '0');
        const batchId = `${category}_p${partStr}`;
        const relPath = path.join('batches', phase, `${batchId}.json`);
        fs.writeFileSync(
          path.join(outputDataDir, relPath),
          JSON.stringify(
            {
              batchId,
              phase,
              category,
              count: slice.length,
              items: slice,
            },
            null,
            2
          ),
          'utf8'
        );
        batchManifest.push({
          batchId,
          phase,
          category,
          count: slice.length,
          file: relPath.replace(/\\/g, '/'),
        });
      }
    }
  }

  fs.writeFileSync(
    path.join(outputDataDir, 'manifest.json'),
    JSON.stringify({ totalBatches: batchManifest.length, batches: batchManifest }, null, 2),
    'utf8'
  );

  // Extract discovered bracketed terms for Glossary creation
  const sortedBracketTerms = [...bracketTermCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([term, count]) => ({ term, count }));

  fs.writeFileSync(
    path.join(outputReportsDir, 'bracket-terms.json'),
    JSON.stringify(sortedBracketTerms, null, 2),
    'utf8'
  );

  // Build readable markdown summary
  const sortedPrefixes = [...prefixCounts.entries()].sort((a, b) => b[1] - a[1]);
  const phase1Total = batchManifest.filter((b) => b.phase === 'phase1').reduce((s, b) => s + b.count, 0);
  const phase2Total = batchManifest.filter((b) => b.phase === 'phase2').reduce((s, b) => s + b.count, 0);

  const summaryLines = [
    '# Gunfire Reborn Extraction Summary',
    '',
    `- **Template Language ID**: \`${viParsed.languageId}\` (VI template) | **ZH Language ID**: \`${zhParsed.languageId}\``,
    `- **Total Rows**: **${templateRows.length}** (\`NormalText\`: ${templateObj.meta.normalTextRows}, \`SpecialText\`: ${templateObj.meta.specialTextRows})`,
    `- **wrapFont (\`<font="Sarabun-Regular SDF">\`)**: ${wrapFontTrueCount} wrapped / ${templateRows.length - wrapFontTrueCount} plain-text`,
    `- **ZH Alignment**: ${matchedZhCount}/${templateRows.length} matched (${missingZhCount} missing, ${multiZhConflictCount} multi-ZH merged rows)`,
    `- **Phase 1 (Gameplay Core)**: **${phase1Total}** rows across ${batchManifest.filter((b) => b.phase === 'phase1').length} batches`,
    `- **Phase 2 (UI / SpecialText / Lore / Misc)**: **${phase2Total}** rows across ${batchManifest.filter((b) => b.phase === 'phase2').length} batches`,
    '',
    '## Category Breakdown',
    '',
    '| Phase | Category | Rows | Batches |',
    '|---|---|---:|---:|',
  ];

  for (const phase of ['phase1', 'phase2']) {
    for (const [cat, items] of [...buckets[phase].entries()].sort()) {
      const bCount = batchManifest.filter((b) => b.category === cat).length;
      summaryLines.push(`| ${phase} | \`${cat}\` | ${items.length} | ${bCount} |`);
    }
  }

  summaryLines.push('', '## Top 40 Key Prefixes', '', '| Prefix | Rows |', '|---|---:|');
  for (const [prefix, count] of sortedPrefixes.slice(0, 40)) {
    summaryLines.push(`| \`${prefix}\` | ${count} |`);
  }

  summaryLines.push('', '## Top 40 Bracketed Terms (`[...]`)', '', '| Term | Occurrences |', '|---|---:|');
  for (const { term, count } of sortedBracketTerms.slice(0, 40)) {
    summaryLines.push(`| \`[${term}]\` | ${count} |`);
  }

  fs.writeFileSync(path.join(outputReportsDir, 'extract-summary.md'), summaryLines.join('\n') + '\n', 'utf8');

  return {
    meta: templateObj.meta,
    phase1Total,
    phase2Total,
    totalBatches: batchManifest.length,
    uniqueBracketTerms: sortedBracketTerms.length,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = runExtract();
  console.log('Extraction complete:', JSON.stringify(res, null, 2));
}
