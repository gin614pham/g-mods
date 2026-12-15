# PUKEY GODDESS SHOT TRICK — Vietnamese Localization Mod (`z_Vietnamese_P`)

[← All Mods (`g-mods`)](../../README.md) | **English** | [Tiếng Việt](README.vi.md)

A complete Vietnamese localization mod for **PUKEY GODDESS SHOT TRICK (Steam PC)** packaged as a non-destructive Unreal Engine 5 IoStore mod (`~mods`).

All **1,447 localization entries** across all **17 `DA_LocalizeTextData_*.uasset` files** are translated directly from the original **Japanese (`ja`)** script into Vietnamese and mounted into the **`es-419`** (`Español (Latinoamérica)`) language slot — keeping both **English (`en`)** and **Japanese (`ja`)** completely intact while reusing the game's native Latin font system (`NotoSerif-Black` + `Oswald-Medium` / `MiSans-Demibold`, full 134/134 Vietnamese diacritics coverage) and space-based word wrapping. The in-game language label for `es-419` is renamed to **`Tiếng Việt`**.

## Version & Compatibility

| Field | Value |
|---|---|
| **Mod Version** | `v1.0.1` (2026-12-15) |
| **Supported Game Version** | **`v1.0.1`** (`1.0.1.3088`) · Steam Build ID `27263398` · AppID `4150720` (Unreal Engine 5.6 IoStore) |
| **Platform** | Steam PC |
| **Coverage** | **1,447 / 1,447 strings** across all 17 localization tables (`UI`, `System`, `Event`, `Battle`, `BarTalk`, `Bar_Femme`, `Bar_Souls`, `SoulsSkill`, `Trick`, `FamRule`, `Item`, `Drink`, `Help`, `Past`, `EndingCall`, `Trophy`, `DEMO`) |
| **Language Slot** | `es-419` (displayed as **`Tiếng Việt`** in Language Settings) |
| **Mod Files** | `dist/z_Vietnamese_P.pak`, `dist/z_Vietnamese_P.utoc`, `dist/z_Vietnamese_P.ucas` (~1.75 MB total) |

---

## Installation (For Players)

> No Node.js or build steps required — you only need the 3 files inside `dist/`.

1. **Close PUKEY GODDESS SHOT TRICK**.
2. Download all **3 files** from [`dist/`](dist/):
   - `z_Vietnamese_P.pak`
   - `z_Vietnamese_P.utoc`
   - `z_Vietnamese_P.ucas`
   *(All three files are required — Unreal Engine 5 IoStore only mounts `.utoc`/`.ucas` when a matching `.pak` file with the same base name is present.)*
3. Create a `~mods` folder inside the game's `Content\Paks\` directory and copy all 3 files there:
   ```text
   <Steam Library>\steamapps\common\PUKEY_GODDESS_SHOT_TRICK\PUKEY_GODDESS_SHOT_TRICK\Content\Paks\~mods\
   ```
4. Launch the game → **Settings / 設定** → **Language Settings / 言語設定** → select **`Tiếng Việt`** and confirm.

> **To uninstall**: Delete the `~mods` folder (or the 3 `z_Vietnamese_P.*` files). No original game files are ever modified.

---

## Localization Style & Glossary

- **Source language**: Translated directly from **Japanese (`ja`)** without softening/censoring original dialogue nuances.
- **Character voices**:
  - **Femme Soule (`ファム・スール`)**: Self-pronoun **`em`**, calls the protagonist **`Darling`** (or **`anh`**), preserving her sweet, obsessive yandere, teasing/suggestive Japanese tone.
  - **Souls (`Bar_Souls`) & Lore/Memos (`Past`, `SYS_MEMO_*`)**: Solemn, archaic Biblical / *Divine Comedy* tone using **`Ta` – `Ngươi`**.
- **Proper nouns & names**: Kept verbatim from the official English (`en`) names per [`data/glossary.json`](data/glossary.json) — including characters/places (`Femme Soule`, `Pandemonium`), all 12 drinks (`Lucifabsinthe`, `Satavodka`, `Hellquila`, `Water`, etc.), key items (`Silver Key`, `Golden Key`, `Goddess Fragment`), skill/trick names, rule names, and soul names. Only descriptions and prose are translated.
  - Exception: **`ダレカ`** → **`Kẻ Nào Đó`**.
- **Core gameplay terms**:
  - `酩酊トリック` → **`Mánh Say Xỉn`**
  - `ファムトリック` → **`Mánh của Femme`**
  - `酔い度` → **`Tửu lượng`** (`酔い度上限` → **`Giới hạn Tửu lượng`**)
  - `残機` → **`Mạng`**

---

## Project Structure

```text
pukey-goddess-shot-trick/
├── data/
│   ├── glossary.json          # Locked JA -> EN proper nouns, drinks, items, skills, rules, souls
│   ├── overrides.json         # Optional manual line overrides (highest priority)
│   └── translations.json      # All 1,447 Vietnamese strings across 17 groups
├── dist/
│   ├── z_Vietnamese_P.pak     # Companion V11 pak
│   ├── z_Vietnamese_P.utoc    # UE 5.6 IoStore TOC
│   └── z_Vietnamese_P.ucas    # UE 5.6 IoStore container
├── scripts/
│   ├── validate.mjs           # Automated QA validator (keys, placeholders, CJK leaks, glossary)
│   └── build.mjs              # Patch DA_LocalizeTextData_* & pack IoStore mod (+ --install)
├── package.json
├── README.md                  # English documentation (primary)
└── README.vi.md               # Vietnamese documentation
```

---

## Customizing & Rebuilding

Requires **Node.js >= 20**, plus [`retoc`](https://github.com/trumank/retoc/releases) (`v0.1.5+`) and [`repak`](https://github.com/trumank/repak/releases) (`v0.2.3+`) placed in `tools/retoc/retoc.exe` and `tools/repak/repak.exe` (excluded from git).

1. Extract the 17 original `DA_LocalizeTextData_*.uasset`/`.uexp` files from your game into `raw/legacy_text/` (excluded from git):
   ```powershell
   .\tools\retoc\retoc.exe to-legacy --no-shaders -f DA_LocalizeTextData "<GameDir>\PUKEY_GODDESS_SHOT_TRICK\Content\Paks" raw\legacy_text
   ```
2. Edit translations in [`data/translations.json`](data/translations.json) or add targeted overrides to [`data/overrides.json`](data/overrides.json):
   ```json
   {
     "UI": {
       "SYS_05BTN_TTL_000": "Bắt đầu mới"
     }
   }
   ```
3. Validate and rebuild:
   ```powershell
   npm run validate
   npm run build:install
   ```
   *(Use `node scripts/build.mjs --install --game-dir="Path\to\Content\Paks\~mods"` to install into a custom Steam library path.)*

---

## Disclaimer

- This is a non-commercial, fan-made localization mod. All rights to **PUKEY GODDESS SHOT TRICK** belong to Alliance Arts and WHO YOU.
- Raw extracted game assets (`raw/`) and third-party binaries (`tools/`) are excluded from this repository.
