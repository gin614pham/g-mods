/**
 * Text utilities for Gunfire Reborn localization:
 * - Vietnamese font tag (<font="Sarabun-Regular SDF">...</font>) handling
 * - Unity Rich Text tag extraction & verification
 * - Format placeholder ({0}, (n), %s) extraction
 * - Numeric consistency & CJK leak checks
 * - Key prefix categorization into Phase 1 (Gameplay Core) vs Phase 2 (UI/Lore/Misc)
 */

export const VI_FONT_OPEN = '<font="Sarabun-Regular SDF">';
export const VI_FONT_CLOSE = '</font>';

/**
 * Strip outer Vietnamese Sarabun font wrapper if present.
 * @param {string} text
 * @returns {{ wrapFont: boolean, inner: string }}
 */
export function unwrapViFont(text) {
  const str = String(text ?? '');
  if (str.startsWith(VI_FONT_OPEN) && str.endsWith(VI_FONT_CLOSE)) {
    return {
      wrapFont: true,
      inner: str.slice(VI_FONT_OPEN.length, str.length - VI_FONT_CLOSE.length),
    };
  }
  return {
    wrapFont: false,
    inner: str,
  };
}

/**
 * Re-apply outer Vietnamese Sarabun font wrapper when required by template.
 * @param {string} inner
 * @param {boolean} shouldWrap
 * @returns {string}
 */
export function applyViFont(inner, shouldWrap) {
  const str = String(inner ?? '');
  if (!shouldWrap) {
    return str;
  }
  if (str.startsWith(VI_FONT_OPEN) && str.endsWith(VI_FONT_CLOSE)) {
    return str;
  }
  return `${VI_FONT_OPEN}${str}${VI_FONT_CLOSE}`;
}

/**
 * Check if text contains any stray <font=...> or </font> tags inside inner content.
 * @param {string} inner
 * @returns {boolean}
 */
export function hasInnerFontTag(inner) {
  return /<\/?font\b[^>]*>/i.test(String(inner ?? ''));
}

/**
 * Extract format placeholders such as {0}, {1}, %s, %d, $VarName, and (n) formula tokens.
 * @param {string} text
 * @returns {string[]}
 */
export function extractPlaceholders(text) {
  const str = String(text ?? '');
  const matches = [];
  // Positional placeholders: {0}, {1}, etc.
  for (const m of str.matchAll(/\{\d+(?::[^}]+)?\}/g)) {
    matches.push(m[0]);
  }
  // Game variable placeholders: $DamRatio, $Time, $playername, etc.
  for (const m of str.matchAll(/\$[a-zA-Z][a-zA-Z0-9_]*/g)) {
    matches.push(m[0]);
  }
  // printf-style placeholders: %s, %d, %.1f (avoiding standalone percentages like 50%)
  for (const m of str.matchAll(/(?<!\d)%(?:\.\d+)?[sdf]/g)) {
    matches.push(m[0]);
  }
  // Dynamic stack formula tokens like (n), (5*n), (n*20), (2.5*n)
  for (const m of str.matchAll(/\((?:[0-9.]+\*)?n(?:\*[0-9.]+)?\)/g)) {
    matches.push(m[0]);
  }
  return matches.sort();
}

/**
 * Extract Unity Rich Text, TMP, and Gunfire Reborn keybind tags.
 * Covers all tags observed in the game corpus:
 * color, b, i, u, s, br, size, space, cspace, link, sprite,
 * mainskill, grenskill, fastmove, weaponskill.
 * @param {string} text
 * @returns {string[]}
 */
export function extractRichTags(text) {
  const str = String(text ?? '');
  const tags = [];
  const regex =
    /<\/?(?:color(?:=[^>\s]+)?|b|i|u|s|br|size(?:=[^>\s]+)?|space(?:=[^>\s]+)?|cspace(?:=[^>\s]+)?|link(?:=[^>\s]+)?|sprite(?:\s+[^>]*)?|mainskill|grenskill|fastmove|weaponskill)>/gi;
  for (const m of str.matchAll(regex)) {
    tags.push(m[0]);
  }
  return tags;
}

/**
 * Normalize tag list for multiset comparison (case-insensitive tag names/colors).
 * @param {string[]} tags
 * @returns {string[]}
 */
export function normalizeTagMultiset(tags) {
  return tags.map((t) => t.toLowerCase()).sort();
}

/**
 * Extract numeric literals outside of rich-text tags and {0} placeholders.
 * Helps catch official-style numeric mistranslations (e.g. 0.4x -> 0.2x).
 * @param {string} text
 * @returns {string[]}
 */
export function extractNumbers(text) {
  const cleaned = String(text ?? '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\{\d+(?::[^}]+)?\}/g, ' ');
  const nums = [];
  for (const m of cleaned.matchAll(/\d+(?:[.,]\d+)?/g)) {
    // Normalize Vietnamese comma decimal separator (e.g. 0,4 -> 0.4) and strip trailing .0
    const normalized = m[0].replace(',', '.');
    const numVal = Number(normalized);
    if (!Number.isNaN(numVal)) {
      nums.push(String(numVal));
    }
  }
  return nums.sort();
}

/**
 * Detect leaked Chinese / CJK ideographs.
 * @param {string} text
 * @returns {boolean}
 */
export function hasCjkCharacters(text) {
  return /[\u4E00-\u9FFF\u3400-\u4DBF]/u.test(String(text ?? ''));
}

/**
 * Extract bracketed mechanic/keyword references such as [Blank Domain], [Parasite].
 * @param {string} text
 * @returns {string[]}
 */
export function extractBracketTerms(text) {
  const terms = [];
  for (const m of String(text ?? '').matchAll(/\[([^\[\]\n]{1,60})\]/g)) {
    terms.push(m[1].trim());
  }
  return terms;
}

/**
 * Extract the semantic prefix of a Gunfire Reborn key (e.g. "inscription_desc_4801" -> "inscription").
 * @param {string} key
 * @returns {string}
 */
export function getKeyPrefix(key) {
  const first = String(key ?? '').split('|')[0];
  const idx = first.indexOf('_');
  return idx > 0 ? first.slice(0, idx).toLowerCase() : first.toLowerCase();
}

/**
 * Classify a row into Phase 1 (Gameplay Core) or Phase 2 (UI, Menus, Lore, Misc)
 * and assign a logical category bucket.
 * @param {{ section: string, rawKey: string }} entry
 * @returns {{ phase: 'phase1' | 'phase2', category: string }}
 */
export function classifyEntry(entry) {
  if (entry.section === 'SpecialText') {
    return { phase: 'phase2', category: '05_specialtext_ui' };
  }

  const prefix = getKeyPrefix(entry.rawKey);

  // Phase 1A: Heroes, Hero Skills, Hero Talents / Upgrades
  if (
    prefix === 'hero' ||
    prefix === 'heroskill' ||
    prefix === 'herogradepf' ||
    prefix === 'herotalent' ||
    prefix === 'skill' ||
    prefix === 'pet' ||
    prefix === 'mecha'
  ) {
    return { phase: 'phase1', category: '01_heroes_skills' };
  }

  // Phase 1B: Weapons & Inscriptions (including Gemini)
  if (
    prefix === 'weapon' ||
    prefix === 'inscription' ||
    prefix === 'item' ||
    prefix === 'weaponitem' ||
    prefix === 'bullet'
  ) {
    return { phase: 'phase1', category: '02_weapons_inscriptions' };
  }

  // Phase 1C: Scrolls, Ascensions, Talents, States, Relics, Modules, Spiritual Blessings & Links
  if (
    prefix === 'talent' ||
    prefix === 'relic' ||
    prefix === 'relictalent' ||
    prefix === 'sublime' ||
    prefix === 'scroll' ||
    prefix === 'state' ||
    prefix === 'buff' ||
    prefix === 'module' ||
    prefix === 'conquerpf' ||
    prefix === 'benediction' ||
    prefix === 'blessing' ||
    prefix === 'spirit' ||
    prefix === 'soul' ||
    prefix === 'monster' ||
    prefix === 'monsterrelic' ||
    prefix === 'boss' ||
    prefix === 'npc' ||
    prefix === 'affix' ||
    prefix === 'enchant' ||
    prefix === 'playitem'
  ) {
    return { phase: 'phase1', category: '03_scrolls_ascensions_talents' };
  }

  // Phase 1D: Seasonal Gameplay Mechanics (S1-S9+, Dice, Runes, Talismans, Demon Spirits, Suits, Wand/Device)
  if (
    /^s\d+/.test(prefix) ||
    prefix.includes('season') ||
    prefix === 'suit' ||
    prefix === 'dice' ||
    prefix === 'rune' ||
    prefix === 'talisman' ||
    prefix === 'demon' ||
    prefix === 'petability' ||
    prefix === 'devicecomp' ||
    prefix === 'wandcomp'
  ) {
    return { phase: 'phase1', category: '04_seasons_blessings' };
  }

  // Phase 2B: System Notifications, Settings, Keybinds
  if (
    prefix === 'commonnotify' ||
    prefix === 'notify' ||
    prefix.startsWith('setting') ||
    prefix === 'remapkey' ||
    prefix === 'key' ||
    prefix === 'ui' ||
    prefix === 'guide' ||
    prefix === 'tutorial'
  ) {
    return { phase: 'phase2', category: '06_notifications_settings' };
  }

  // Phase 2C: Achievements, Loading Tips, Cosmetics, Lore, Misc
  return { phase: 'phase2', category: '07_achievements_lore_misc' };
}
