/**
 * RFC-4180 CSV parser & serializer tailored to Gunfire Reborn's
 * Language Extension Pack format (#GF_defaultcsv.csv).
 */

/**
 * Parse raw CSV text into a 2D array of string cells.
 * Handles UTF-8 BOM, CRLF/LF, quoted fields, and doubled quotes ("").
 * @param {string} rawText
 * @returns {string[][]}
 */
export function parseCsvRows(rawText) {
  const text = rawText.charCodeAt(0) === 0xfeff ? rawText.slice(1) : rawText;
  const rows = [];
  let row = [];
  let field = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += ch;
      }
      continue;
    }

    if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(field);
      field = '';
    } else if (ch === '\r') {
      if (text[i + 1] === '\n') {
        i++;
      }
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else if (ch === '\n') {
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else {
      field += ch;
    }
  }

  // Push trailing row if file did not end with a newline
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }

  return rows;
}

/**
 * Parse a Gunfire Reborn #GF_defaultcsv.csv file into structured sections & rows.
 * @param {string} rawText
 */
export function parseGunfireCsv(rawText) {
  const rawRows = parseCsvRows(rawText);
  if (rawRows.length < 3 || rawRows[0][0] !== 'Language') {
    throw new Error(
      `Invalid Gunfire Reborn CSV header. Expected "Language,<id>," on row 1, got: ${JSON.stringify(rawRows[0])}`
    );
  }

  const languageId = String(rawRows[0][1] ?? '').trim();
  let currentSection = null;
  const entries = [];

  for (let i = 1; i < rawRows.length; i++) {
    const r = rawRows[i];
    const c0 = (r[0] ?? '').trim();
    const c1 = r[1] ?? '';
    const c2 = r[2] ?? '';

    // Skip blank separator rows (",,")
    if (c0 === '' && c1 === '' && c2 === '') {
      continue;
    }

    // Detect section headers
    if ((c0 === 'NormalText' || c0 === 'SpecialText') && c1 === '' && c2 === '') {
      currentSection = c0;
      continue;
    }

    if (!currentSection) {
      throw new Error(`Found data row at line ${i + 1} before NormalText/SpecialText section header: ${c0}`);
    }

    const keys = c0
      .split('|')
      .map((k) => k.trim())
      .filter(Boolean);

    entries.push({
      rowIndex: entries.length,
      section: currentSection,
      rawKey: c0,
      keys,
      en: c1,
      local: c2,
    });
  }

  return {
    languageId,
    entries,
  };
}

/**
 * Quote a CSV cell using RFC-4180 double-quote escaping.
 * @param {string} value
 * @returns {string}
 */
export function quoteCsvCell(value) {
  const str = String(value ?? '');
  return `"${str.replace(/"/g, '""')}"`;
}

/**
 * Serialize structured Gunfire Reborn rows back to #GF_*.csv format.
 * Matches the game's exact UTF-8 BOM, header, blank separators, and quoted data rows.
 * @param {{ languageId: string, entries: Array<{ section: string, rawKey: string, en: string, local: string }> }} data
 * @returns {string}
 */
export function serializeGunfireCsv({ languageId, entries }) {
  const normalRows = entries.filter((e) => e.section === 'NormalText');
  const specialRows = entries.filter((e) => e.section === 'SpecialText');

  const lines = [];
  lines.push(`Language,${languageId},`);
  lines.push(',,');
  lines.push('NormalText,,');
  for (const row of normalRows) {
    lines.push(`${quoteCsvCell(row.rawKey)},${quoteCsvCell(row.en)},${quoteCsvCell(row.local)}`);
  }
  lines.push(',,');
  lines.push('SpecialText,,');
  for (const row of specialRows) {
    lines.push(`${quoteCsvCell(row.rawKey)},${quoteCsvCell(row.en)},${quoteCsvCell(row.local)}`);
  }

  return '\uFEFF' + lines.join('\r\n') + '\r\n';
}
