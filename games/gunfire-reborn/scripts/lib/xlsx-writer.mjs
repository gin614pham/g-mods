/**
 * Pure Node.js OpenXML (.xlsx) writer & reader producing byte-compatible
 * Gunfire Reborn Language Extension Pack files (#GF_XXX.xlsx).
 *
 * Matches Gunfire Reborn's native DocumentFormat.OpenXml layout:
 * - Sheet name: "Language"
 * - Row 1: A1="Language: ", B1="<languageId>", C1=""
 * - Row 2: blank
 * - Row 3: A3="NormalText"
 * - Data rows: t="str" with quotes doubled ("") inside <x:v>, matching game export
 * - Blank row + "SpecialText" header + SpecialText rows
 */

import fs from 'node:fs';
import zlib from 'node:zlib';

const CONTENT_TYPES_XML =
  '\uFEFF<?xml version="1.0" encoding="utf-8"?>' +
  '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
  '<Default Extension="xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml" />' +
  '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml" />' +
  '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml" />' +
  '<Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml" />' +
  '</Types>';

const ROOT_RELS_XML =
  '\uFEFF<?xml version="1.0" encoding="utf-8"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="/xl/workbook.xml" Id="R63402aa4160f48dc" />' +
  '</Relationships>';

const WORKBOOK_XML =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<x:workbook xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
  '<x:sheets>' +
  '<x:sheet name="Language" sheetId="1" r:id="R2153bc9c459848e8" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" />' +
  '</x:sheets>' +
  '</x:workbook>';

const WORKBOOK_RELS_XML =
  '\uFEFF<?xml version="1.0" encoding="utf-8"?>' +
  '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
  '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="/xl/worksheets/sheet1.xml" Id="R2153bc9c459848e8" />' +
  '<Relationship Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="/xl/sharedStrings.xml" Id="R480e15ca341a4e91" />' +
  '</Relationships>';

const SHARED_STRINGS_XML =
  '<?xml version="1.0" encoding="utf-8"?>' +
  '<x:sst xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main" />';

// Precompute standard IEEE 802.3 CRC32 table for ZIP archive creation
const CRC_TABLE = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  let c = i;
  for (let j = 0; j < 8; j++) {
    c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  }
  CRC_TABLE[i] = c >>> 0;
}

function crc32(buf) {
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    crc = CRC_TABLE[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

/**
 * Escape cell string for Gunfire Reborn's sheet1.xml:
 * - Doubles ASCII quotes (") -> ("") to match Gunfire Reborn's native export
 * - Escapes XML control characters (&, <, >) and strips illegal XML 1.0 control chars
 * @param {string} value
 * @returns {string}
 */
export function escapeGunfireCellXml(value) {
  const str = String(value ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/"/g, '""')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  return str;
}

function renderCell(colLetter, rowNum, value) {
  const str = String(value ?? '');
  if (str === '') {
    return `<x:c r="${colLetter}${rowNum}" t="str"><x:v /></x:c>`;
  }
  return `<x:c r="${colLetter}${rowNum}" t="str"><x:v>${escapeGunfireCellXml(str)}</x:v></x:c>`;
}

function renderRow(rowNum, a, b, c) {
  return `<x:row r="${rowNum}">${renderCell('A', rowNum, a)}${renderCell('B', rowNum, b)}${renderCell('C', rowNum, c)}</x:row>`;
}

/**
 * Build xl/worksheets/sheet1.xml matching Gunfire Reborn's exact structure.
 */
export function buildSheet1Xml({ languageId, entries }) {
  const normalRows = entries.filter((e) => e.section === 'NormalText');
  const specialRows = entries.filter((e) => e.section === 'SpecialText');

  const chunks = [];
  chunks.push(
    '<?xml version="1.0" encoding="utf-8"?>' +
      '<x:worksheet xmlns:x="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
      '<x:cols>' +
      '<x:col min="1" max="1" width="20" customWidth="1" />' +
      '<x:col min="2" max="2" width="20" customWidth="1" />' +
      '<x:col min="3" max="3" width="30" customWidth="1" />' +
      '</x:cols>' +
      '<x:sheetData>'
  );

  let rowNum = 1;
  chunks.push(renderRow(rowNum++, 'Language: ', String(languageId), ''));
  chunks.push(renderRow(rowNum++, '', '', ''));
  chunks.push(renderRow(rowNum++, 'NormalText', '', ''));

  for (const item of normalRows) {
    chunks.push(renderRow(rowNum++, item.rawKey, item.en, item.local));
  }

  chunks.push(renderRow(rowNum++, '', '', ''));
  chunks.push(renderRow(rowNum++, 'SpecialText', '', ''));

  for (const item of specialRows) {
    chunks.push(renderRow(rowNum++, item.rawKey, item.en, item.local));
  }

  chunks.push('</x:sheetData></x:worksheet>');
  return chunks.join('');
}

/**
 * Create a standard ZIP buffer from an array of { name: string, data: Buffer | string }.
 */
export function createZipBuffer(files) {
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const file of files) {
    const nameBuf = Buffer.from(file.name, 'utf8');
    const rawBuf = Buffer.isBuffer(file.data) ? file.data : Buffer.from(file.data, 'utf8');
    const compressedBuf = zlib.deflateRawSync(rawBuf, { level: 6 });
    const crc = crc32(rawBuf);

    // Local file header (30 bytes + name)
    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0); // signature
    localHeader.writeUInt16LE(20, 4); // version needed (2.0)
    localHeader.writeUInt16LE(0x0800, 6); // UTF-8 filename flag
    localHeader.writeUInt16LE(8, 8); // compression method: deflate
    localHeader.writeUInt16LE(0, 10); // mod time
    localHeader.writeUInt16LE(0, 12); // mod date
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(compressedBuf.length, 18);
    localHeader.writeUInt32LE(rawBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28); // extra len

    localParts.push(localHeader, nameBuf, compressedBuf);

    // Central directory header (46 bytes + name)
    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0); // signature
    centralHeader.writeUInt16LE(20, 4); // version made by
    centralHeader.writeUInt16LE(20, 6); // version needed
    centralHeader.writeUInt16LE(0x0800, 8); // UTF-8 flag
    centralHeader.writeUInt16LE(8, 10); // deflate
    centralHeader.writeUInt16LE(0, 12); // mod time
    centralHeader.writeUInt16LE(0, 14); // mod date
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(compressedBuf.length, 20);
    centralHeader.writeUInt32LE(rawBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30); // extra len
    centralHeader.writeUInt16LE(0, 32); // comment len
    centralHeader.writeUInt16LE(0, 34); // disk number start
    centralHeader.writeUInt16LE(0, 36); // internal attrs
    centralHeader.writeUInt32LE(0, 38); // external attrs
    centralHeader.writeUInt32LE(offset, 42); // relative offset

    centralParts.push(centralHeader, nameBuf);

    offset += localHeader.length + nameBuf.length + compressedBuf.length;
  }

  const centralDirBuf = Buffer.concat(centralParts);

  // End of central directory record (22 bytes)
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4); // disk number
  eocd.writeUInt16LE(0, 6); // start disk
  eocd.writeUInt16LE(files.length, 8);
  eocd.writeUInt16LE(files.length, 10);
  eocd.writeUInt32LE(centralDirBuf.length, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20); // comment len

  return Buffer.concat([...localParts, centralDirBuf, eocd]);
}

/**
 * Write a complete Gunfire Reborn #GF_XXX.xlsx file.
 */
export function writeGunfireXlsx(outputPath, { languageId, entries }) {
  const sheet1Xml = buildSheet1Xml({ languageId, entries });
  const zipBuf = createZipBuffer([
    { name: 'xl/workbook.xml', data: WORKBOOK_XML },
    { name: 'xl/worksheets/sheet1.xml', data: sheet1Xml },
    { name: 'xl/sharedStrings.xml', data: SHARED_STRINGS_XML },
    { name: '_rels/.rels', data: ROOT_RELS_XML },
    { name: 'xl/_rels/workbook.xml.rels', data: WORKBOOK_RELS_XML },
    { name: '[Content_Types].xml', data: CONTENT_TYPES_XML },
  ]);
  fs.writeFileSync(outputPath, zipBuf);
  return { bytes: zipBuf.length, totalRows: entries.length + 5 };
}

/**
 * Minimal ZIP reader to inspect/verify generated .xlsx archives in tests.
 * @param {string} zipPath
 * @returns {Map<string, string>}
 */
export function readZipEntriesText(zipPath) {
  const buf = fs.readFileSync(zipPath);
  // Find End of Central Directory signature 0x06054b50 from end
  let eocdOffset = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocdOffset = i;
      break;
    }
  }
  if (eocdOffset === -1) {
    throw new Error('Invalid ZIP archive: missing EOCD');
  }

  const entryCount = buf.readUInt16LE(eocdOffset + 10);
  const centralOffset = buf.readUInt32LE(eocdOffset + 16);
  const result = new Map();

  let pos = centralOffset;
  for (let i = 0; i < entryCount; i++) {
    if (buf.readUInt32LE(pos) !== 0x02014b50) {
      throw new Error(`Invalid central directory header at ${pos}`);
    }
    const method = buf.readUInt16LE(pos + 10);
    const compSize = buf.readUInt32LE(pos + 20);
    const nameLen = buf.readUInt16LE(pos + 28);
    const extraLen = buf.readUInt16LE(pos + 30);
    const commentLen = buf.readUInt16LE(pos + 32);
    const localOffset = buf.readUInt32LE(pos + 42);
    const name = buf.toString('utf8', pos + 46, pos + 46 + nameLen);

    const localNameLen = buf.readUInt16LE(localOffset + 26);
    const localExtraLen = buf.readUInt16LE(localOffset + 28);
    const dataStart = localOffset + 30 + localNameLen + localExtraLen;
    const compData = buf.subarray(dataStart, dataStart + compSize);
    const rawData = method === 8 ? zlib.inflateRawSync(compData) : compData;

    result.set(name, rawData.toString('utf8'));
    pos += 46 + nameLen + extraLen + commentLen;
  }

  return result;
}
