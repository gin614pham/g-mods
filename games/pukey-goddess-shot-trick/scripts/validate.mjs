import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const translationsPath = path.join(ROOT, 'data', 'translations.json');
const overridesPath = path.join(ROOT, 'data', 'overrides.json');
const glossaryPath = path.join(ROOT, 'data', 'glossary.json');
const extractedPath = path.join(ROOT, 'raw', 'extracted_texts.json');

const translations = JSON.parse(fs.readFileSync(translationsPath, 'utf8'));
const overrides = fs.existsSync(overridesPath) ? JSON.parse(fs.readFileSync(overridesPath, 'utf8')) : {};
const glossary = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
const orig = fs.existsSync(extractedPath) ? JSON.parse(fs.readFileSync(extractedPath, 'utf8')) : null;

const issues = [];
const warnings = [];
let totalEntries = 0;

function getEffectiveValue(group, key, baseVal) {
  if (overrides[group] && Object.prototype.hasOwnProperty.call(overrides[group], key)) {
    return overrides[group][key];
  }
  if (Object.prototype.hasOwnProperty.call(overrides, key) && typeof overrides[key] === 'string') {
    return overrides[key];
  }
  return baseVal;
}

if (orig) {
  for (const [group, obj] of Object.entries(orig)) {
    const map = translations[group];
    if (!map) {
      issues.push(`Missing group: ${group}`);
      continue;
    }
    const origKeys = new Set(obj.entries.map((e) => e.key));
    for (const k of Object.keys(map)) {
      if (!origKeys.has(k)) issues.push(`Extra key in ${group}: ${k}`);
    }
    for (const e of obj.entries) {
      if (!Object.prototype.hasOwnProperty.call(map, e.key)) {
        issues.push(`Missing key in ${group}: ${e.key}`);
        continue;
      }
      const vi = getEffectiveValue(group, e.key, map[e.key]);
      const origPh = (e.ja.match(/\{[0-9]+\}/g) || []).sort().join(',');
      const viPh = (vi.match(/\{[0-9]+\}/g) || []).sort().join(',');
      if (origPh !== viPh) {
        issues.push(`Placeholder mismatch in ${group}.${e.key}: orig=${origPh} vi=${viPh}`);
      }
      if (group === 'Drink' && vi !== e.en) {
        issues.push(`Drink name mismatch ${e.key}: got "${vi}", expected "${e.en}"`);
      }
      if (group === 'SoulsSkill' && e.key.endsWith('_NAME') && vi !== e.en) {
        issues.push(`SoulsSkill name mismatch ${e.key}: got "${vi}", expected "${e.en}"`);
      }
      if (group === 'Bar_Souls' && e.key.endsWith('_000') && vi !== e.en) {
        issues.push(`Bar_Souls name mismatch ${e.key}: got "${vi}", expected "${e.en}"`);
      }
      if (group === 'Trick' && e.key.endsWith('_00') && vi !== e.en) {
        issues.push(`Trick name mismatch ${e.key}: got "${vi}", expected "${e.en}"`);
      }
      if (group === 'FamRule' && e.key.endsWith('_00') && vi !== e.en) {
        issues.push(`FamRule name mismatch ${e.key}: got "${vi}", expected "${e.en}"`);
      }
    }
  }
}

for (const [group, map] of Object.entries(translations)) {
  for (const [key, baseVal] of Object.entries(map)) {
    totalEntries++;
    const vi = getEffectiveValue(group, key, baseVal);
    if (typeof vi !== 'string' || vi.trim().length === 0) {
      issues.push(`Empty string in ${group}.${key}`);
      continue;
    }
    if (!key.startsWith('SYS_05BTN_LNG_') && /[\u3040-\u309f\u30a0-\u30ff\u4e00-\u9fff]/.test(vi)) {
      issues.push(`Stray Japanese/CJK in ${group}.${key}: ${JSON.stringify(vi)}`);
    }
    if (/Chiêu Say Xỉn|Chiêu của Femme/i.test(vi)) {
      warnings.push(`Used 'Chiêu' instead of 'Mánh' in ${group}.${key}`);
    }
    if (/Độ say/i.test(vi)) {
      warnings.push(`Used legacy term 'Độ say' instead of 'Tửu lượng' in ${group}.${key}`);
    }
    if (/Femme Sœur/i.test(vi)) {
      warnings.push(`Used 'Femme Sœur' instead of 'Femme Soule' in ${group}.${key}`);
    }
    if (/「|」|『|』/.test(vi)) {
      warnings.push(`Japanese quotes left in ${group}.${key}`);
    }
  }
}

if (translations.UI?.SYS_05BTN_LNG_090 !== 'Tiếng Việt') {
  issues.push('UI.SYS_05BTN_LNG_090 must be "Tiếng Việt"');
}

const glossaryCounts = Object.fromEntries(Object.entries(glossary).map(([k, v]) => [k, Object.keys(v).length]));
console.log(`Validated ${Object.keys(translations).length} groups, ${totalEntries} entries (source cross-check: ${orig ? 'ON' : 'OFF'})`);
console.log('Glossary entries:', glossaryCounts);
console.log(`Critical issues: ${issues.length}`);
for (const x of issues) console.error('  [ERROR]', x);
console.log(`Warnings: ${warnings.length}`);
for (const x of warnings) console.warn('  [WARN]', x);

if (issues.length > 0) process.exit(1);
