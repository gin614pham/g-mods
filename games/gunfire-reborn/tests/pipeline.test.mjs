import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { parseGunfireCsv, serializeGunfireCsv } from '../scripts/lib/csv.mjs';
import {
  applyViFont,
  classifyEntry,
  extractNumbers,
  extractPlaceholders,
  extractRichTags,
  unwrapViFont,
} from '../scripts/lib/text-utils.mjs';
import { readZipEntriesText, writeGunfireXlsx } from '../scripts/lib/xlsx-writer.mjs';
import { runExtract } from '../scripts/extract.mjs';
import { validateDataset } from '../scripts/validate.mjs';
import { runBuild } from '../scripts/build.mjs';

const SAMPLE_VI_CSV = [
  'Language,9,',
  ',,',
  'NormalText,,',
  '"inscription_desc_4801|s6diceability_desc_51301_1","CritX +0.4x","<font=""Sarabun-Regular SDF"">CritX +0.4x</font>"',
  '"talent_briefdesc_3505_3","+600% base DMG, ""Weak Spots"" shatter count halved","<font=""Sarabun-Regular SDF"">ST cơ bản +600%</font>"',
  '"commonnotify_desc_9576","Not enough copper","Không đủ Đồng."',
  '"herogradepf_name_6941","<sprite name=img_weapon>Low Note","<font=""Sarabun-Regular SDF""><sprite name=img_weapon>Nốt trầm</font>"',
  '"commonnotify_desc_9587","• Soul Essence Cost -{0}%","<font=""Sarabun-Regular SDF"">• Phí Tinh Hồn -{0}%</font>"',
  ',,',
  'SpecialText,,',
  '"specialtext_1635","Switch mode\\n<color=green>Default:</color> Field","<font=""Sarabun-Regular SDF"">Đổi chế độ\\n<color=green>Mặc định:</color> Vùng</font>"',
  '"specialtext_2029","Yin","Âm"',
].join('\r\n');

const SAMPLE_ZH_CSV = [
  'Language,0,',
  ',,',
  'NormalText,,',
  '"inscription_desc_4801","CritX +0.4x","暴击倍率+0.4x"',
  '"s6diceability_desc_51301_1","CritX +0.4x","暴击倍率+0.4x"',
  '"talent_briefdesc_3505_3","+600% base DMG, ""Weak Spots"" shatter count halved","基础伤害+600%，破绽击破次数减半"',
  '"commonnotify_desc_9576","Not enough copper","铜币不足"',
  '"herogradepf_name_6941","<sprite name=img_weapon>Low Note","<sprite name=img_weapon>低音"',
  '"commonnotify_desc_9587","• Soul Essence Cost -{0}%","• 精魄消耗-{0}%"',
  ',,',
  'SpecialText,,',
  '"specialtext_1635","Switch mode\\n<color=green>Default:</color> Field","切换模式\\n<color=green>默认：</color>领域"',
  '"specialtext_2029","Yin","阴"',
].join('\r\n');

test('CSV parser and serializer preserve headers, quotes, sections, and font tags', () => {
  const parsed = parseGunfireCsv(SAMPLE_VI_CSV);
  assert.equal(parsed.languageId, '9');
  assert.equal(parsed.entries.length, 7);
  assert.equal(parsed.entries[0].section, 'NormalText');
  assert.deepEqual(parsed.entries[0].keys, ['inscription_desc_4801', 's6diceability_desc_51301_1']);
  assert.equal(parsed.entries[1].en, '+600% base DMG, "Weak Spots" shatter count halved');
  assert.equal(parsed.entries[5].section, 'SpecialText');
  assert.equal(parsed.entries[6].local, 'Âm');

  const roundTripped = serializeGunfireCsv(parsed);
  const reparsed = parseGunfireCsv(roundTripped);
  assert.deepEqual(reparsed.entries, parsed.entries);
});

test('Font unwrap/apply handles wrapped and plain-text cells accurately', () => {
  const wrapped = unwrapViFont('<font="Sarabun-Regular SDF">Xin chào</font>');
  assert.equal(wrapped.wrapFont, true);
  assert.equal(wrapped.inner, 'Xin chào');
  assert.equal(applyViFont('Mới', true), '<font="Sarabun-Regular SDF">Mới</font>');
  assert.equal(applyViFont('Không đủ Đồng', false), 'Không đủ Đồng');

  const plain = unwrapViFont('Không đủ Đồng');
  assert.equal(plain.wrapFont, false);
  assert.equal(plain.inner, 'Không đủ Đồng');
});

test('Text utilities extract placeholders, rich tags, numbers, and classify phases', () => {
  assert.deepEqual(extractPlaceholders('Cost -{0}% and +(5*n)%'), ['(5*n)', '{0}']);
  assert.deepEqual(
    extractRichTags('<sprite name=img_weapon><color=#428dff>Test</color=#428dff>'),
    ['<sprite name=img_weapon>', '<color=#428dff>', '</color=#428dff>']
  );
  assert.deepEqual(extractNumbers('+0.4x CritX, +50% DMG for {0}s'), ['0.4', '50']);
  assert.equal(classifyEntry({ section: 'NormalText', rawKey: 'inscription_desc_4801' }).phase, 'phase1');
  assert.equal(classifyEntry({ section: 'SpecialText', rawKey: 'specialtext_0' }).phase, 'phase2');
});

test('Validator catches hard errors (CJK, tags, placeholders, stray font) and numeric warnings', () => {
  const template = {
    rows: [
      {
        rowIndex: 0,
        section: 'NormalText',
        rawKey: 'k1',
        en: '<color=#E0C480>+0.4x CritX -{0}%</color>',
        phase: 'phase1',
      },
      {
        rowIndex: 1,
        section: 'NormalText',
        rawKey: 'k2',
        en: 'Sun-Eclipse Ship',
        phase: 'phase1',
      },
      {
        rowIndex: 2,
        section: 'NormalText',
        rawKey: 'k3',
        en: 'CritX +0.4x',
        phase: 'phase1',
      },
    ],
  };

  const badTranslations = new Map([
    // Missing {0} and broken closing color tag + stray font tag
    ['k1', { vi: '<font="Sarabun-Regular SDF"><color=#E0C480>+0.4x Bội số Crit', source: 'test.json' }],
    // Leaked Chinese character
    ['k2', { vi: 'Kho蚀日', source: 'test.json' }],
    // Wrong number (0.2 instead of 0.4) -> soft warning
    ['k3', { vi: 'Bội số Crit +0.2x', source: 'test.json' }],
  ]);

  const res = validateDataset({ template, translationsMap: badTranslations });
  const errTypes = new Set(res.hardErrors.map((e) => e.type));
  assert.ok(errTypes.has('STRAY_FONT_TAG'));
  assert.ok(errTypes.has('PLACEHOLDER_MISMATCH'));
  assert.ok(errTypes.has('TAG_MISMATCH'));
  assert.ok(errTypes.has('CJK_LEAK'));

  const warnTypes = new Set(res.warnings.map((w) => w.type));
  assert.ok(warnTypes.has('NUMBER_DIFF'));
});

test('End-to-end extract -> build -> XLSX OpenXML integrity verification', () => {
  const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'gf-vi-mod-'));
  try {
    fs.mkdirSync(path.join(tmpRoot, 'raw', 'vi_template'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'raw', 'zh_source'), { recursive: true });
    fs.mkdirSync(path.join(tmpRoot, 'data', 'translations'), { recursive: true });

    const viPath = path.join(tmpRoot, 'raw', 'vi_template', '#GF_defaultcsv.csv');
    const zhPath = path.join(tmpRoot, 'raw', 'zh_source', '#GF_defaultcsv.csv');
    fs.writeFileSync(viPath, SAMPLE_VI_CSV, 'utf8');
    fs.writeFileSync(zhPath, SAMPLE_ZH_CSV, 'utf8');

    const extracted = runExtract({
      viTemplatePath: viPath,
      zhSourcePath: zhPath,
      outputDataDir: path.join(tmpRoot, 'data'),
      outputReportsDir: path.join(tmpRoot, 'reports'),
      batchSize: 50,
    });

    assert.equal(extracted.meta.totalRows, 7);
    assert.equal(extracted.meta.matchedZhCount, 7);
    assert.equal(extracted.meta.wrapFontTrueCount, 5);

    // Provide partial Phase 1 translations and build preview
    fs.writeFileSync(
      path.join(tmpRoot, 'data', 'translations', 'phase1.json'),
      JSON.stringify(
        {
          'inscription_desc_4801|s6diceability_desc_51301_1': 'Bội số Crit +0.4x',
          talent_briefdesc_3505_3: '+600% Sát thương cơ bản, giảm một nửa số lần phá "Điểm yếu"',
          herogradepf_name_6941: '<sprite name=img_weapon>Nốt trầm',
        },
        null,
        2
      ),
      'utf8'
    );

    const built = runBuild({
      rootDir: tmpRoot,
      packName: 'TestPack',
      phase1Preview: true,
    });

    assert.equal(built.totalRows, 7);
    assert.equal(built.translatedCount, 3);
    assert.equal(built.fallbackEnCount, 4);
    assert.ok(fs.existsSync(built.xlsxPath));
    assert.ok(fs.existsSync(built.csvPath));

    // Verify CSV starts with UTF-8 BOM (EF BB BF) for Gunfire Reborn SpecialText compatibility
    const csvBuf = fs.readFileSync(built.csvPath);
    assert.deepEqual([...csvBuf.subarray(0, 3)], [0xef, 0xbb, 0xbf]);

    // Verify XLSX zip contents match Gunfire Reborn OpenXML structure
    const entries = readZipEntriesText(built.xlsxPath);
    assert.ok(entries.has('xl/workbook.xml'));
    assert.ok(entries.has('xl/worksheets/sheet1.xml'));
    assert.ok(entries.get('xl/workbook.xml').includes('name="Language"'));

    const sheet1 = entries.get('xl/worksheets/sheet1.xml');
    assert.ok(sheet1.includes('<x:c r="A1" t="str"><x:v>Language: </x:v></x:c>'));
    assert.ok(sheet1.includes('<x:c r="B1" t="str"><x:v>9</x:v></x:c>'));
    assert.ok(sheet1.includes('&lt;font=""Sarabun-Regular SDF""&gt;Bội số Crit +0.4x&lt;/font&gt;'));
    assert.ok(sheet1.includes('phá ""Điểm yếu""'));
    assert.ok(sheet1.includes('<x:c r="A10" t="str"><x:v>SpecialText</x:v></x:c>'));
    // Plain-text cell specialtext_2029 must NOT be wrapped in <font>
    assert.ok(sheet1.includes('<x:c r="C12" t="str"><x:v>Yin</x:v></x:c>'));
  } finally {
    fs.rmSync(tmpRoot, { recursive: true, force: true });
  }
});
