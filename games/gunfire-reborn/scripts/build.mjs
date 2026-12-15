/**
 * Build Gunfire Reborn Language Extension Pack (#GF_GVi.csv primary + #GF_GVi.xlsx reference).
 *
 * Note: Gunfire Reborn's in-game .xlsx loader skips SpecialText UI overrides on some builds,
 * while its officially supported UTF-8 BOM .csv loader applies 100% of both NormalText and
 * SpecialText cleanly. Therefore --install deploys #GF_<PackName>.csv.
 *
 * Options:
 *   --name=<PackName>    Output suffix after "#GF_" (default: GVi -> #GF_GVi.csv)
 *   --phase1-preview     Allow missing Phase 2 strings (falls back cleanly to EN)
 *   --skip-validate      Skip automated validation before building (not recommended)
 *   --install            Copy built .csv into Gunfire Reborn StreamingAssets/language/
 *   --game-dir=<path>    Override Steam game language directory
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serializeGunfireCsv } from './lib/csv.mjs';
import { applyViFont } from './lib/text-utils.mjs';
import { writeGunfireXlsx } from './lib/xlsx-writer.mjs';
import { loadTranslationsMap, validateDataset } from './validate.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const DEFAULT_GAME_LANG_DIR =
  'E:\\SteamLibrary\\steamapps\\common\\Gunfire Reborn\\Gunfire Reborn_Data\\StreamingAssets\\language';

export function runBuild({
  rootDir = ROOT,
  packName = 'GVi',
  phase1Preview = false,
  skipValidate = false,
  install = false,
  gameLangDir = DEFAULT_GAME_LANG_DIR,
} = {}) {
  const templatePath = path.join(rootDir, 'data', 'template.json');
  const translationsDir = path.join(rootDir, 'data', 'translations');
  const overridesPath = path.join(rootDir, 'data', 'overrides.json');
  const glossaryPath = path.join(rootDir, 'data', 'glossary.json');
  const distDir = path.join(rootDir, 'dist');

  if (!fs.existsSync(templatePath)) {
    throw new Error(`Missing ${templatePath}. Run "npm run extract" first.`);
  }

  const template = JSON.parse(fs.readFileSync(templatePath, 'utf8'));
  const glossary = fs.existsSync(glossaryPath) ? JSON.parse(fs.readFileSync(glossaryPath, 'utf8')) : null;
  const { map, duplicates } = loadTranslationsMap(translationsDir, overridesPath);

  if (!skipValidate) {
    const qa = validateDataset({
      template,
      translationsMap: map,
      duplicates,
      glossary,
      allowPartial: phase1Preview,
    });
    if (qa.hardErrors.length > 0) {
      throw new Error(
        `Build aborted: ${qa.hardErrors.length} hard validation error(s). Run "npm run validate" to inspect reports/qa-report.md.`
      );
    }
  }

  let translatedCount = 0;
  let fallbackEnCount = 0;

  const builtEntries = template.rows.map((row) => {
    const hit = map.get(row.rawKey);
    let innerText;
    if (hit && (hit.vi !== '' || row.en === '')) {
      innerText = hit.vi;
      translatedCount++;
    } else if (phase1Preview) {
      innerText = row.en;
      fallbackEnCount++;
    } else {
      throw new Error(`Missing translation for key "${row.rawKey}" (pass --phase1-preview for partial preview build).`);
    }

    return {
      section: row.section,
      rawKey: row.rawKey,
      en: row.en,
      local: applyViFont(innerText, row.wrapFont),
    };
  });

  fs.mkdirSync(distDir, { recursive: true });
  const baseName = `#GF_${packName}`;
  const xlsxPath = path.join(distDir, `${baseName}.xlsx`);
  const csvPath = path.join(distDir, `${baseName}.csv`);

  const xlsxMeta = writeGunfireXlsx(xlsxPath, {
    languageId: template.meta.languageId,
    entries: builtEntries,
  });

  const csvContent = serializeGunfireCsv({
    languageId: template.meta.languageId,
    entries: builtEntries,
  });
  fs.writeFileSync(csvPath, csvContent, 'utf8');

  let installedPath = null;
  if (install) {
    if (!fs.existsSync(gameLangDir)) {
      throw new Error(`Game language directory not found: ${gameLangDir}`);
    }
    // Remove legacy .xlsx with the same pack name so the in-game dropdown has a single working entry
    const legacyXlsxPath = path.join(gameLangDir, `${baseName}.xlsx`);
    if (fs.existsSync(legacyXlsxPath)) {
      fs.unlinkSync(legacyXlsxPath);
    }
    installedPath = path.join(gameLangDir, `${baseName}.csv`);
    fs.copyFileSync(csvPath, installedPath);
  }

  return {
    xlsxPath,
    csvPath,
    installedPath,
    totalRows: builtEntries.length,
    translatedCount,
    fallbackEnCount,
    xlsxBytes: xlsxMeta.bytes,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const argv = process.argv.slice(2);
  const nameArg = argv.find((a) => a.startsWith('--name='));
  const gameDirArg = argv.find((a) => a.startsWith('--game-dir='));

  const res = runBuild({
    packName: nameArg ? nameArg.split('=')[1] : 'GVi',
    phase1Preview: argv.includes('--phase1-preview'),
    skipValidate: argv.includes('--skip-validate'),
    install: argv.includes('--install'),
    gameLangDir: gameDirArg ? gameDirArg.split('=')[1] : DEFAULT_GAME_LANG_DIR,
  });

  console.log('Build complete:', JSON.stringify(res, null, 2));
}
