import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');

const ORIG_LEGACY_DIR = path.join(ROOT, 'raw', 'legacy_text');
const REL_TEXT_DIR = path.join('PUKEY_GODDESS_SHOT_TRICK', 'Content', 'Bacchus', 'Text');
const STAGE_LEGACY_DIR = path.join(ROOT, 'raw', '_stage_legacy');
const STAGE_PAK_DIR = path.join(ROOT, 'raw', '_stage_pak');
const DIST_DIR = path.join(ROOT, 'dist');
const RETOC = path.join(ROOT, 'tools', 'retoc', 'retoc.exe');
const REPAK = path.join(ROOT, 'tools', 'repak', 'repak.exe');

const TARGET_LANG = 'es-419';
const MOD_NAME = 'z_Vietnamese_P';
const DEFAULT_GAME_MODS_DIR =
  'E:\\SteamLibrary\\steamapps\\common\\PUKEY_GODDESS_SHOT_TRICK\\PUKEY_GODDESS_SHOT_TRICK\\Content\\Paks\\~mods';

const args = process.argv.slice(2);
const shouldInstall = args.includes('--install');
const gameDirArg = args.find((a) => a.startsWith('--game-dir='));
const installDir = gameDirArg ? gameDirArg.slice('--game-dir='.length) : DEFAULT_GAME_MODS_DIR;
const inputArg = args.find((a) => a.startsWith('--input='));
const translationsPath = inputArg
  ? path.resolve(inputArg.slice('--input='.length))
  : path.join(ROOT, 'data', 'translations.json');
const overridesPath = path.join(ROOT, 'data', 'overrides.json');

function readFString(buf, pos) {
  const len = buf.readInt32LE(pos);
  pos += 4;
  if (len === 0) return { str: '', pos, utf16: false };
  if (len > 0) {
    return { str: buf.subarray(pos, pos + len - 1).toString('utf8'), pos: pos + len, utf16: false };
  }
  const byteLen = -len * 2;
  return { str: buf.subarray(pos, pos + byteLen - 2).toString('utf16le'), pos: pos + byteLen, utf16: true };
}

function writeFString(str) {
  if (str.length === 0) {
    const b = Buffer.alloc(4);
    b.writeInt32LE(0, 0);
    return b;
  }
  let isAscii = true;
  for (let i = 0; i < str.length; i++) {
    if (str.charCodeAt(i) > 0x7f) {
      isAscii = false;
      break;
    }
  }
  if (isAscii) {
    const strBuf = Buffer.from(str, 'ascii');
    const out = Buffer.alloc(4 + strBuf.length + 1);
    out.writeInt32LE(strBuf.length + 1, 0);
    strBuf.copy(out, 4);
    out[4 + strBuf.length] = 0;
    return out;
  }
  const strBuf = Buffer.from(str, 'utf16le');
  const charCountWithNull = strBuf.length / 2 + 1;
  const out = Buffer.alloc(4 + strBuf.length + 2);
  out.writeInt32LE(-charCountWithNull, 0);
  strBuf.copy(out, 4);
  out[4 + strBuf.length] = 0;
  out[4 + strBuf.length + 1] = 0;
  return out;
}

function parseUexp(buf) {
  let pos = 0;
  const headerBytes = buf.subarray(0, 2);
  pos += 2;
  const langCount = buf.readInt32LE(pos);
  pos += 4;
  const languages = [];
  for (let i = 0; i < langCount; i++) {
    const s = readFString(buf, pos);
    pos = s.pos;
    languages.push(s.str);
  }
  const entryCount = buf.readInt32LE(pos);
  pos += 4;
  const entries = [];
  for (let i = 0; i < entryCount; i++) {
    const structHdr = buf.subarray(pos, pos + 2);
    pos += 2;
    const keyRes = readFString(buf, pos);
    pos = keyRes.pos;
    const textCount = buf.readInt32LE(pos);
    pos += 4;
    const texts = [];
    for (let j = 0; j < textCount; j++) {
      const t = readFString(buf, pos);
      pos = t.pos;
      texts.push(t.str);
    }
    entries.push({ structHdr, key: keyRes.str, texts });
  }
  const trailer = buf.subarray(pos);
  if (trailer.toString('hex') !== '00000000c1832a9e') {
    throw new Error(`Unexpected trailer: ${trailer.toString('hex')}`);
  }
  return { headerBytes, languages, entries, trailer };
}

function buildUexp(parsed) {
  const parts = [];
  parts.push(parsed.headerBytes);
  const langCountBuf = Buffer.alloc(4);
  langCountBuf.writeInt32LE(parsed.languages.length, 0);
  parts.push(langCountBuf);
  for (const lang of parsed.languages) parts.push(writeFString(lang));

  const entryCountBuf = Buffer.alloc(4);
  entryCountBuf.writeInt32LE(parsed.entries.length, 0);
  parts.push(entryCountBuf);
  for (const e of parsed.entries) {
    parts.push(e.structHdr);
    parts.push(writeFString(e.key));
    const tcBuf = Buffer.alloc(4);
    tcBuf.writeInt32LE(e.texts.length, 0);
    parts.push(tcBuf);
    for (const t of e.texts) parts.push(writeFString(t));
  }
  parts.push(parsed.trailer);
  return Buffer.concat(parts);
}

function patchUassetSizes(origUasset, origUexpLen, newUexpLen) {
  const out = Buffer.from(origUasset);
  const oldSerialSize = BigInt(origUexpLen - 4);
  const newSerialSize = BigInt(newUexpLen - 4);
  const oldBulkOff = BigInt(origUasset.length + origUexpLen - 4);
  const newBulkOff = BigInt(origUasset.length + newUexpLen - 4);

  const serialHits = [];
  const bulkHits = [];
  for (let i = 0; i <= out.length - 8; i++) {
    const v = out.readBigInt64LE(i);
    if (v === oldSerialSize) serialHits.push(i);
    if (v === oldBulkOff) bulkHits.push(i);
  }
  if (serialHits.length !== 1 || bulkHits.length !== 1) {
    throw new Error(`Unexpected size field hits: serial=${serialHits.length}, bulk=${bulkHits.length}`);
  }
  out.writeBigInt64LE(newSerialSize, serialHits[0]);
  out.writeBigInt64LE(newBulkOff, bulkHits[0]);
  return out;
}

if (!fs.existsSync(ORIG_LEGACY_DIR)) {
  console.error(`Missing extracted legacy assets at: ${ORIG_LEGACY_DIR}`);
  console.error('See README.md for instructions on extracting DA_LocalizeTextData_*.uasset with retoc.');
  process.exit(1);
}
if (!fs.existsSync(RETOC) || !fs.existsSync(REPAK)) {
  console.error(`Missing retoc/repak executables under: ${path.join(ROOT, 'tools')}`);
  console.error('Download retoc (v0.1.5+) and repak (v0.2.3+) into tools/retoc/ and tools/repak/.');
  process.exit(1);
}

const translations = JSON.parse(fs.readFileSync(translationsPath, 'utf8'));
const overrides = fs.existsSync(overridesPath) ? JSON.parse(fs.readFileSync(overridesPath, 'utf8')) : {};

fs.rmSync(STAGE_LEGACY_DIR, { recursive: true, force: true });
fs.rmSync(STAGE_PAK_DIR, { recursive: true, force: true });
fs.mkdirSync(path.join(STAGE_LEGACY_DIR, REL_TEXT_DIR), { recursive: true });
fs.mkdirSync(path.join(STAGE_PAK_DIR, 'PUKEY_GODDESS_SHOT_TRICK'), { recursive: true });
fs.mkdirSync(DIST_DIR, { recursive: true });

let modifiedFiles = 0;
let modifiedStrings = 0;
let appliedOverrides = 0;

for (const [groupName, groupMap] of Object.entries(translations)) {
  if (!groupMap || Object.keys(groupMap).length === 0) continue;
  const assetBase = `DA_LocalizeTextData_${groupName}`;
  const origUassetPath = path.join(ORIG_LEGACY_DIR, REL_TEXT_DIR, `${assetBase}.uasset`);
  const origUexpPath = path.join(ORIG_LEGACY_DIR, REL_TEXT_DIR, `${assetBase}.uexp`);

  const origUasset = fs.readFileSync(origUassetPath);
  const origUexp = fs.readFileSync(origUexpPath);
  const parsed = parseUexp(origUexp);

  const targetIdx = parsed.languages.indexOf(TARGET_LANG);
  if (targetIdx === -1) throw new Error(`Language ${TARGET_LANG} not found in ${assetBase}`);

  const groupOverrides = overrides[groupName] && typeof overrides[groupName] === 'object' ? overrides[groupName] : {};
  let fileCount = 0;

  for (const e of parsed.entries) {
    let val;
    if (Object.prototype.hasOwnProperty.call(groupOverrides, e.key)) {
      val = groupOverrides[e.key];
      appliedOverrides++;
    } else if (Object.prototype.hasOwnProperty.call(overrides, e.key) && typeof overrides[e.key] === 'string') {
      val = overrides[e.key];
      appliedOverrides++;
    } else if (Object.prototype.hasOwnProperty.call(groupMap, e.key)) {
      val = groupMap[e.key];
    } else {
      continue;
    }

    if (e.key === 'SYS_05BTN_LNG_090') {
      for (let i = 0; i < e.texts.length; i++) e.texts[i] = val;
    } else {
      e.texts[targetIdx] = val;
    }
    fileCount++;
    modifiedStrings++;
  }

  if (fileCount > 0) {
    const newUexp = buildUexp(parsed);
    const newUasset = patchUassetSizes(origUasset, origUexp.length, newUexp.length);
    const reparsed = parseUexp(newUexp);
    if (reparsed.entries.length !== parsed.entries.length) {
      throw new Error(`Reparse mismatch in ${assetBase}`);
    }
    fs.writeFileSync(path.join(STAGE_LEGACY_DIR, REL_TEXT_DIR, `${assetBase}.uasset`), newUasset);
    fs.writeFileSync(path.join(STAGE_LEGACY_DIR, REL_TEXT_DIR, `${assetBase}.uexp`), newUexp);
    modifiedFiles++;
    console.log(`Patched ${assetBase}: ${fileCount} strings (${origUexp.length} -> ${newUexp.length} bytes)`);
  }
}

console.log(`\nTotal: ${modifiedFiles} files, ${modifiedStrings} translated strings (${appliedOverrides} overrides applied).`);

const outUtoc = path.join(DIST_DIR, `${MOD_NAME}.utoc`);
const outUcas = path.join(DIST_DIR, `${MOD_NAME}.ucas`);
const outPak = path.join(DIST_DIR, `${MOD_NAME}.pak`);
for (const p of [outUtoc, outUcas, outPak]) {
  if (fs.existsSync(p)) fs.unlinkSync(p);
}

console.log('\nRunning retoc to-zen (--version UE5_6)...');
execFileSync(RETOC, ['to-zen', '--version', 'UE5_6', STAGE_LEGACY_DIR, outUtoc], { stdio: 'inherit' });

fs.writeFileSync(
  path.join(STAGE_PAK_DIR, 'PUKEY_GODDESS_SHOT_TRICK', 'VietnameseMod.txt'),
  'PUKEY GODDESS SHOT TRICK - Vietnamese Localization (es-419 slot)\n',
  'utf8',
);

console.log('\nRunning repak pack (--version V11)...');
execFileSync(REPAK, ['pack', '--version', 'V11', '-m', '../../../', STAGE_PAK_DIR, outPak], { stdio: 'inherit' });

console.log('\nVerifying generated .utoc...');
execFileSync(RETOC, ['verify', outUtoc], { stdio: 'inherit' });

fs.rmSync(STAGE_LEGACY_DIR, { recursive: true, force: true });
fs.rmSync(STAGE_PAK_DIR, { recursive: true, force: true });

console.log('\nGenerated mod files in dist/:');
for (const p of [outPak, outUtoc, outUcas]) {
  console.log(`  ${path.basename(p).padEnd(24)} ${fs.statSync(p).size} bytes`);
}

if (shouldInstall) {
  fs.mkdirSync(installDir, { recursive: true });
  for (const p of [outPak, outUtoc, outUcas]) {
    fs.copyFileSync(p, path.join(installDir, path.basename(p)));
  }
  console.log(`\nInstalled mod files into: ${installDir}`);
}
