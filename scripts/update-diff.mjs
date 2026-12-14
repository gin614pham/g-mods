/**
 * Future Game Patch Diff Helper.
 * Compares a freshly extracted template against existing translations + previous template
 * to isolate ONLY brand-new keys and keys whose EN or ZH source text changed.
 *
 * Workflow when Gunfire Reborn releases a new Season / DLC:
 *   1. Save previous data/template.json as data/template.prev.json (automatic backup if run before extract)
 *   2. Put newly exported VI & ZH #GF_defaultcsv.csv into raw/vi_template/ & raw/zh_source/
 *   3. Run: npm run update-diff
 *   4. Translate ONLY the small delta batches in data/batches/delta/
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { runExtract } from './extract.mjs';
import { loadTranslationsMap } from './validate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const DELTA_BATCH_SIZE = 200;

export function runUpdateDiff({ rootDir = ROOT, batchSize = DELTA_BATCH_SIZE } = {}) {
  const dataDir = path.join(rootDir, 'data');
  const reportsDir = path.join(rootDir, 'reports');
  const templatePath = path.join(dataDir, 'template.json');
  const prevTemplatePath = path.join(dataDir, 'template.prev.json');
  const translationsDir = path.join(dataDir, 'translations');
  const overridesPath = path.join(dataDir, 'overrides.json');
  const deltaDir = path.join(dataDir, 'batches', 'delta');

  let prevByKey = new Map();
  if (fs.existsSync(templatePath)) {
    fs.copyFileSync(templatePath, prevTemplatePath);
    const prev = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
    for (const r of prev.rows) {
      prevByKey.set(r.rawKey, r);
    }
  }

  // Re-extract fresh template from raw/vi_template & raw/zh_source
  runExtract({
    viTemplatePath: path.join(rootDir, 'raw', 'vi_template', '#GF_defaultcsv.csv'),
    zhSourcePath: path.join(rootDir, 'raw', 'zh_source', '#GF_defaultcsv.csv'),
    outputDataDir: dataDir,
    outputReportsDir: reportsDir,
  });

  const current = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
  const { map: existingTranslations } = loadTranslationsMap(translationsDir, overridesPath);

  const newRows = [];
  const changedRows = [];
  let unchangedCount = 0;

  for (const row of current.rows) {
    const hasTranslation = existingTranslations.has(row.rawKey);
    const prevRow = prevByKey.get(row.rawKey);

    if (!hasTranslation) {
      newRows.push({
        reason: 'NEW_KEY',
        ...row,
      });
    } else if (prevRow && (prevRow.en !== row.en || (prevRow.zh && row.zh && prevRow.zh !== row.zh))) {
      changedRows.push({
        reason: 'SOURCE_CHANGED',
        prevEn: prevRow.en,
        prevZh: prevRow.zh,
        prevVi: existingTranslations.get(row.rawKey).vi,
        ...row,
      });
    } else {
      unchangedCount++;
    }
  }

  fs.mkdirSync(deltaDir, { recursive: true });
  for (const f of fs.readdirSync(deltaDir)) {
    if (f.endsWith('.json')) fs.unlinkSync(path.join(deltaDir, f));
  }

  const allDelta = [...changedRows, ...newRows];
  const totalParts = Math.ceil(allDelta.length / batchSize);
  for (let i = 0; i < totalParts; i++) {
    const slice = allDelta.slice(i * batchSize, (i + 1) * batchSize);
    const id = `delta_p${String(i + 1).padStart(2, '0')}`;
    fs.writeFileSync(
      path.join(deltaDir, `${id}.json`),
      JSON.stringify({ batchId: id, count: slice.length, items: slice }, null, 2),
      'utf8'
    );
  }

  const reportLines = [
    '# Gunfire Reborn Patch Diff Report',
    '',
    `- **Generated**: ${new Date().toISOString()}`,
    `- **Total rows in new game version**: ${current.rows.length}`,
    `- **Unchanged & preserved**: ${unchangedCount}`,
    `- **Brand-new keys needing translation**: ${newRows.length}`,
    `- **Existing keys whose EN/ZH source changed**: ${changedRows.length}`,
    `- **Delta batches created**: ${totalParts} (in \`data/batches/delta/\`)`,
    '',
  ];

  if (changedRows.length > 0) {
    reportLines.push('## Changed Source Keys (First 50)', '');
    for (const c of changedRows.slice(0, 50)) {
      reportLines.push(`- \`${c.rawKey}\`: "${c.prevEn}" -> "${c.en}"`);
    }
  }

  fs.mkdirSync(reportsDir, { recursive: true });
  fs.writeFileSync(path.join(reportsDir, 'diff-report.md'), reportLines.join('\n') + '\n', 'utf8');

  return {
    totalRows: current.rows.length,
    unchangedCount,
    newCount: newRows.length,
    changedCount: changedRows.length,
    deltaBatches: totalParts,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = runUpdateDiff();
  console.log('Update-diff complete:', JSON.stringify(res, null, 2));
}
