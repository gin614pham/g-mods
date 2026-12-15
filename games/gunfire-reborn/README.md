# Gunfire Reborn — Vietnamese Language Extension Pack (`GVi`)

[← All Mods (`g-mods`)](../../README.md) | **English** | [Tiếng Việt](README.vi.md)

A complete Vietnamese **Language Extension Pack** (`#GF_GVi.csv`) for **Gunfire Reborn (Steam PC)** built on the game's official custom language system (`StreamingAssets/language/`).

All **15,902 localization entries** (`13,853 NormalText` + `2,049 SpecialText`) are freshly translated using a **2-way reference from original Simplified Chinese (ZH) and English (EN)**, with a locked terminology glossary, automated tag/placeholder validation, and a zero-dependency Node.js build & update pipeline.

## Version & Compatibility

| Field | Value |
|---|---|
| **Mod Version** | `v1.0.1` (2026-12-16) |
| **Supported Game Version** | **Season 9 — Wonder Sigils** · Client `1.0.232` · Steam Build ID `27400355` (Patch 2026-12-15, AppID `1217060`) |
| **Platform** | Steam PC |
| **Coverage** | **15,902 / 15,902 strings** (`13,853 NormalText` + `2,049 SpecialText`, all 16 Heroes) |
| **Pack Name In-Game** | `GVi` (`#GF_GVi.csv`, UTF-8 BOM — ensures both `NormalText` and `SpecialText` UI apply 100%) |

---

## Table of Contents
- [Installation (For Players)](#installation-for-players)
- [Terminology Standard (Glossary)](#terminology-standard-glossary)
- [Project Structure](#project-structure)
- [Customizing Translations](#customizing-translations)
- [Updating for New Seasons / DLCs](#updating-for-new-seasons--dlcs)
- [Development & Verification Scripts](#development--verification-scripts)
- [Disclaimer](#disclaimer)

---

## Installation (For Players)

> No Node.js or build steps required — you only need the **`#GF_GVi.csv`** file.

1. **Close Gunfire Reborn** (do not keep any `.csv`/`.xlsx` files inside the `language` folder open in Excel while the game is running).
2. Download [`dist/#GF_GVi.csv`](dist/%23GF_GVi.csv) (click the file → **Download raw file**).
3. Copy `#GF_GVi.csv` into your Steam game's `language` directory (remove any older `#GF_GVi.xlsx` if present):
   ```text
   <Steam Library>\steamapps\common\Gunfire Reborn\Gunfire Reborn_Data\StreamingAssets\language\
   ```
   *(Tip: In Steam, right-click **Gunfire Reborn** → **Manage** → **Browse local files**, then open `Gunfire Reborn_Data\StreamingAssets\language\`.)*
4. Launch **Gunfire Reborn** → **Settings** → **Language Extension Pack** → select **`GVi`**.
5. **Restart the game** to apply the pack completely.

> **To uninstall**: Switch back to a default language in Settings or delete `#GF_GVi.csv` from `StreamingAssets\language\`.

---

## Terminology Standard (Glossary)

All translations adhere to the locked glossary in [`data/glossary.json`](data/glossary.json):

| Category | Standard |
|---|---|
| **16 Heroes (Sino-Vietnamese from ZH)** | Thái Tử (Crown Prince), Ngao Ô (Ao Bai), Thanh Yến (Qing Yan), Lôi Lạc (Lei Luo), Đào (Tao), Thiên Tuế (Qian Sui), Hành Giả (Xing Zhe), Ly (Li), Tử Hào (Zi Xiao), Tiểu Cửu (Nona), Mặc Hưu (Momo), Lẫm (Lyn), Thương Giác (Cang Jue), Du Du (Yoyo), Lũng (Loong), Lãng Dao (Lang Yao) |
| **Combat & Stats** | Bạo kích (`Crit`), Bội số Crit (`CritX`), Lucky Shot, Tốc độ bắn (`RoF`), Đạn (`Projectile`), Xuyên thấu (`Piercing`), Sát thương cơ bản (`Base DMG`), Sát thương cuối (`Final/Total DMG`), Sát thương chuẩn (`True DMG`), Tầng (`Stack`), Hồi chiêu (`Cooldown`) |
| **Elements & Fusions** | Lửa / Thiêu Đốt (`Fire / Burning`), Ăn Mòn (`Corrosion / Decay`), Sét / Giật Điện (`Lightning / Shock`), Bùng Nổ (`Combustion`), Thao Túng (`Manipulation`), Chướng Khí (`Miasma`) |
| **Core Systems** | Cuộn Bí Thuật (`Occult Scroll`), Cuộn Nguyền Rủa (`Cursed Scroll`), Thức Tỉnh (`Ascension`), Chén Vàng (`Golden Goblet`), Thiên Phú (`Talent`), Chúc Phúc Linh Hồn (`Spiritual Blessing`), Liên Kết Linh Hồn (`Spiritual Link`), Dòng Khắc (`Inscription`), Song Tử (`Gemini`), Tinh Hồn (`Soul Essence`), Xu Đồng (`Copper`) |

---

## Project Structure

```text
gunfire-reborn-vi-mod/
├── data/
│   ├── glossary.json          # Locked terminology glossary
│   ├── overrides.json         # User manual overrides (highest priority)
│   ├── template.json          # 15,902-row layout + per-row wrapFont flags (Language,9)
│   ├── manifest.json          # Index of all 76 translation batches (Phase 1 & Phase 2)
│   ├── batches/               # Extracted 2-way ZH + EN source batches
│   └── translations/          # Vietnamese translation JSON files (100% coverage)
├── dist/
│   └── #GF_GVi.csv            # Ready-to-install Language Extension Pack (UTF-8 BOM)
├── scripts/
│   ├── extract.mjs            # Extract & align 2-way ZH + EN source data
│   ├── validate.mjs           # Automated QA validator (tags, placeholders, CJK leaks, numbers)
│   ├── build.mjs              # Build #GF_GVi.csv / #GF_GVi.xlsx & install to Steam
│   ├── update-diff.mjs        # Generate incremental delta batches after game patches
│   └── lib/                   # RFC-4180 CSV parser, text utilities, native OpenXML XLSX writer
├── tests/
│   └── pipeline.test.mjs      # Automated unit tests (node --test)
├── README.md                  # English documentation (primary)
└── README.vi.md               # Vietnamese documentation
```

---

## Customizing Translations

Requires **Node.js >= 20** (zero external npm dependencies needed):

1. Locate the target `rawKey` in `data/translations/`.
2. Add your custom entry to [`data/overrides.json`](data/overrides.json):
   ```json
   {
     "inscription_desc_4801|s6diceability_desc_51301_1": "Bội số Crit +0.4x"
   }
   ```
3. Rebuild and install into the game directory:
   ```powershell
   npm run build:install
   ```
   *(Or specify a custom game path with `node scripts/build.mjs --install --game-dir="Path\to\StreamingAssets\language"`.)*

Entries in `data/overrides.json` always take highest precedence and are preserved across future game updates.

---

## Updating for New Seasons / DLCs

1. In-game, switch language to **Vietnamese** → **Settings → Gameplay → Create translation** → copy `#GF_defaultcsv.csv` and `#GF_default.xlsx` into `raw/vi_template/`.
2. Switch language to **Simplified Chinese (简体中文)** → click **Create translation** → copy `#GF_defaultcsv.csv` into `raw/zh_source/`.
3. Run the diff generator:
   ```powershell
   npm run update-diff
   ```
   Unchanged translations and `overrides.json` are kept intact; only new or modified strings are exported to `data/batches/delta/` along with `reports/diff-report.md`.
4. Translate the delta batches into `data/translations/`, then validate and build:
   ```powershell
   npm run validate
   npm run build:install
   ```

---

## Development & Verification Scripts

| Command | Description |
|---|---|
| `npm test` | Run unit tests (`node --test`) for CSV, validator, and OpenXML `.xlsx` writer |
| `npm run extract` | Extract & align 2-way ZH + EN data from `raw/vi_template/` and `raw/zh_source/` |
| `npm run validate` | Run strict full-corpus QA validation and write `reports/qa-report.md` |
| `npm run build` | Compile `dist/#GF_GVi.csv` (UTF-8 BOM) and `dist/#GF_GVi.xlsx` |
| `npm run build:install` | Compile and copy `dist/#GF_GVi.csv` directly into Steam's `StreamingAssets\language\` |
| `npm run update-diff` | Isolate new/modified strings into delta batches after a game patch |

---

## Disclaimer

- This is a non-commercial, fan-made localization pack using the official **Language Extension Pack** feature of **Gunfire Reborn** (all game rights belong to Duoyi Network).
- Raw game dumps (`raw/`) are excluded from this repository.
