/**
 * Automated QA Validator for Gunfire Reborn Vietnamese Localization.
 * Checks:
 *  - Hard errors (exit code 1):
 *    1. Missing/duplicate/unknown keys (unless --allow-partial for Phase 1 preview)
 *    2. Format placeholder mismatch ({0}, %s, (n), ...)
 *    3. Unity rich-text tag mismatch (<color>, </color>, <b>, <sprite>, ...)
 *    4. Stray/nested <font=...> tag inside inner translation text
 *    5. Leaked CJK (Chinese) characters
 *    6. Unescaped raw newline characters inside translation string
 *    7. Empty translation for non-empty source
 *  - Soft warnings (reported to reports/qa-report.md):
 *    1. Numeric mismatch between EN source and VI translation (catches 0.4x -> 0.2x bugs)
 *    2. Glossary term drift for locked bracketed terms [Term]
 *    3. Excessive length ratio on short UI strings (> 2.4x EN)
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractBracketTerms,
  extractNumbers,
  extractPlaceholders,
  extractRichTags,
  hasCjkCharacters,
  hasInnerFontTag,
  normalizeTagMultiset,
} from './lib/text-utils.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

export function loadTranslationsMap(translationsDir, overridesPath) {
  const map = new Map();
  const duplicates = [];

  if (fs.existsSync(translationsDir)) {
    const files = fs
      .readdirSync(translationsDir)
      .filter((f) => f.endsWith('.json'))
      .sort();

    for (const file of files) {
      const full = path.join(translationsDir, file);
      const parsed = JSON.parse(fs.readFileSync(full, 'utf8'));
      const entries = Array.isArray(parsed)
        ? parsed
        : parsed.items && Array.isArray(parsed.items)
          ? parsed.items
          : Object.entries(parsed)
              .filter(([k]) => !k.startsWith('_'))
              .map(([rawKey, vi]) => ({ rawKey, vi }));

      for (const item of entries) {
        if (!item || typeof item.rawKey !== 'string') continue;
        if (map.has(item.rawKey)) {
          duplicates.push({ rawKey: item.rawKey, file });
        }
        map.set(item.rawKey, { vi: String(item.vi ?? ''), source: file });
      }
    }
  }

  if (overridesPath && fs.existsSync(overridesPath)) {
    const ov = JSON.parse(fs.readFileSync(overridesPath, 'utf8'));
    for (const [k, v] of Object.entries(ov)) {
      if (k.startsWith('_')) continue;
      map.set(k, { vi: String(v ?? ''), source: 'overrides.json' });
    }
  }

  return { map, duplicates };
}

export function validateDataset({
  template,
  translationsMap,
  duplicates = [],
  glossary = null,
  allowPartial = false,
  phaseFilter = null,
}) {
  const hardErrors = [];
  const warnings = [];

  for (const dup of duplicates) {
    hardErrors.push({
      type: 'DUPLICATE_KEY',
      rawKey: dup.rawKey,
      message: `Duplicate translation key in ${dup.file}`,
    });
  }

  const validKeys = new Set(template.rows.map((r) => r.rawKey));
  for (const [rawKey, info] of translationsMap.entries()) {
    if (!validKeys.has(rawKey)) {
      warnings.push({
        type: 'ORPHAN_KEY',
        rawKey,
        message: `Key in ${info.source} does not exist in current template.json`,
      });
    }
  }

  const bracketGlossary = glossary?.bracketTerms ?? {};
  let checkedRows = 0;
  let translatedRows = 0;

  for (const row of template.rows) {
    if (phaseFilter && row.phase !== phaseFilter) continue;
    checkedRows++;

    const hit = translationsMap.get(row.rawKey);
    if (!hit) {
      if (!allowPartial) {
        hardErrors.push({
          type: 'MISSING_TRANSLATION',
          rawKey: row.rawKey,
          message: `Missing Vietnamese translation (section=${row.section}, phase=${row.phase})`,
        });
      }
      continue;
    }

    translatedRows++;
    const vi = hit.vi;
    const en = row.en ?? '';

    if (en.trim() !== '' && vi.trim() === '') {
      hardErrors.push({
        type: 'EMPTY_TRANSLATION',
        rawKey: row.rawKey,
        message: `Empty translation for non-empty source EN: "${en.slice(0, 60)}"`,
      });
      continue;
    }

    if (hasInnerFontTag(vi)) {
      hardErrors.push({
        type: 'STRAY_FONT_TAG',
        rawKey: row.rawKey,
        message: `Translation contains inner <font> tag (font wrapper is added automatically by build.mjs)`,
      });
    }

    if (hasCjkCharacters(vi)) {
      hardErrors.push({
        type: 'CJK_LEAK',
        rawKey: row.rawKey,
        message: `Leaked Chinese/CJK characters in translation: "${vi.slice(0, 80)}"`,
      });
    }

    if (/[\r\n]/.test(vi)) {
      hardErrors.push({
        type: 'RAW_NEWLINE',
        rawKey: row.rawKey,
        message: `Contains raw newline character; use literal "\\n" instead`,
      });
    }

    const enPlaceholders = extractPlaceholders(en);
    const viPlaceholders = extractPlaceholders(vi);
    if (JSON.stringify(enPlaceholders) !== JSON.stringify(viPlaceholders)) {
      hardErrors.push({
        type: 'PLACEHOLDER_MISMATCH',
        rawKey: row.rawKey,
        message: `Placeholders mismatch: EN=${JSON.stringify(enPlaceholders)} vs VI=${JSON.stringify(viPlaceholders)}`,
      });
    }

    const enTags = normalizeTagMultiset(extractRichTags(en));
    const viTags = normalizeTagMultiset(extractRichTags(vi));
    // Accept tags matching the authoritative ZH source when the EN source itself has broken tags
    const zhTags = normalizeTagMultiset(extractRichTags(row.zh ?? ''));
    const tagsMatchZh = (row.zh ?? '') !== '' && JSON.stringify(zhTags) === JSON.stringify(viTags);
    if (JSON.stringify(enTags) !== JSON.stringify(viTags) && !tagsMatchZh) {
      hardErrors.push({
        type: 'TAG_MISMATCH',
        rawKey: row.rawKey,
        message: `Unity Rich Text tags mismatch: EN=${JSON.stringify(enTags)} vs VI=${JSON.stringify(viTags)}`,
      });
    }

    // Soft Warning 1: Numeric parity
    const enNums = extractNumbers(en);
    const viNums = extractNumbers(vi);
    if (JSON.stringify(enNums) !== JSON.stringify(viNums)) {
      warnings.push({
        type: 'NUMBER_DIFF',
        rawKey: row.rawKey,
        message: `Numbers differ: EN=${JSON.stringify(enNums)} vs VI=${JSON.stringify(viNums)} | EN="${en.slice(0, 80)}" | VI="${vi.slice(0, 80)}"`,
      });
    }

    // Soft Warning 2: Locked bracketed terms consistency
    const enBrackets = extractBracketTerms(en);
    for (const term of enBrackets) {
      const expectedVi = bracketGlossary[term];
      if (expectedVi && !vi.includes(expectedVi)) {
        warnings.push({
          type: 'GLOSSARY_BRACKET_DRIFT',
          rawKey: row.rawKey,
          message: `Expected "[${term}]" -> "${expectedVi}" in VI: "${vi.slice(0, 90)}"`,
        });
      }
    }

    // Soft Warning 3: Short UI length overflow check
    if (row.section === 'SpecialText' && en.length >= 4 && en.length <= 25 && vi.length > en.length * 2.5 + 8) {
      warnings.push({
        type: 'UI_LENGTH_WARNING',
        rawKey: row.rawKey,
        message: `Short UI string expanded significantly (${en.length} -> ${vi.length} chars): "${en}" -> "${vi}"`,
      });
    }
  }

  return {
    checkedRows,
    translatedRows,
    hardErrors,
    warnings,
  };
}

export function runValidateCli(argv = process.argv.slice(2)) {
  const allowPartial = argv.includes('--allow-partial');
  const phaseArg = argv.find((a) => a.startsWith('--phase='));
  const phaseFilter = phaseArg ? phaseArg.split('=')[1] : null;

  const templatePath = path.join(ROOT, 'data', 'template.json');
  const translationsDir = path.join(ROOT, 'data', 'translations');
  const overridesPath = path.join(ROOT, 'data', 'overrides.json');
  const glossaryPath = path.join(ROOT, 'data', 'glossary.json');
  const reportPath = path.join(ROOT, 'reports', 'qa-report.md');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing ${templatePath}. Run "npm run extract" first.`);
  }

  const template = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
  const glossary = fs.existsSync(glossaryPath) ? JSON.parse(fs.readFileSync(glossaryPath, 'utf8')) : null;
  const { map, duplicates } = loadTranslationsMap(translationsDir, overridesPath);

  const result = validateDataset({
    template,
    translationsMap: map,
    duplicates,
    glossary,
    allowPartial,
    phaseFilter,
  });

  fs.mkdirSync(path.dirname(reportPath), { recursive: true });
  const lines = [
    '# Gunfire Reborn VI Mod — QA Validation Report',
    '',
    `- **Generated**: ${new Date().toISOString()}`,
    `- **Mode**: ${allowPartial ? 'Partial / Preview' : 'Full Strict'}${phaseFilter ? ` (phase=${phaseFilter})` : ''}`,
    `- **Coverage**: ${result.translatedRows} / ${result.checkedRows} rows (${((result.translatedRows / Math.max(1, result.checkedRows)) * 100).toFixed(2)}%)`,
    `- **Hard Errors**: **${result.hardErrors.length}**`,
    `- **Soft Warnings**: **${result.warnings.length}**`,
    '',
  ];

  if (result.hardErrors.length > 0) {
    lines.push('## Hard Errors (First 100)', '');
    for (const err of result.hardErrors.slice(0, 100)) {
      lines.push(`- **[${err.type}]** \`${err.rawKey}\`: ${err.message}`);
    }
    lines.push('');
  }

  if (result.warnings.length > 0) {
    lines.push('## Soft Warnings (First 100)', '');
    for (const w of result.warnings.slice(0, 100)) {
      lines.push(`- **[${w.type}]** \`${w.rawKey}\`: ${w.message}`);
    }
    lines.push('');
  }

  fs.writeFileSync(reportPath, lines.join('\n'), 'utf8');

  console.log(
    `Validation finished: ${result.translatedRows}/${result.checkedRows} translated | ` +
      `${result.hardErrors.length} hard errors | ${result.warnings.length} warnings`
  );
  console.log(`Report saved to: ${reportPath}`);

  if (result.hardErrors.length > 0) {
    process.exitCode = 1;
  }
  return result;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  runValidateCli();
}
