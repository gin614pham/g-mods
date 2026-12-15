---
name: update-gunfire-reborn-vi
description: >-
  Use this skill when updating the Gunfire Reborn Vietnamese mod (GVi) after a new
  game patch/Season/DLC, or when applying manual translation fixes/overrides.
---

# Update Gunfire Reborn Vietnamese Mod (`GVi`)

Working directory for all commands below: `games/gunfire-reborn/`.

## Workflow A: Update After a New Gunfire Reborn Patch / Season / DLC

### 1. Capture New Game Version Metadata
Read `E:\SteamLibrary\steamapps\appmanifest_1217060.acf` (or the user's Steam library path) to record:
- New `buildid`
- New `LastUpdated` date (converted to `YYYY-MM-DD`)
- Latest Season / DLC name (check `newseason_name_*` after extract).

### 2. Export Fresh 2-Way Source Files From Game
Ask the user to export two snapshots via **Settings → Gameplay → Create translation**:
1. While game language is **Vietnamese** → copy `#GF_defaultcsv.csv` & `#GF_default.xlsx` into `games/gunfire-reborn/raw/vi_template/`.
2. While game language is **Simplified Chinese (简体中文)** → copy `#GF_defaultcsv.csv` & `#GF_default.xlsx` into `games/gunfire-reborn/raw/zh_source/`.

### 3. Generate Incremental Delta Batches
```powershell
npm run update-diff
```
- Preserves 100% of unchanged translations and `data/overrides.json`.
- Inspect `reports/diff-report.md` and `data/batches/delta/delta_p*.json`.
- If new Hero names or recurring `[Bracketed Terms]` appear, update `data/glossary.json` first and confirm with the user.

### 4. Translate Delta Batches
- Translate every item in `data/batches/delta/*.json` using both `zh` + `en` strictly per `data/glossary.json` and `games/gunfire-reborn/AGENTS.md`.
- Save new keys into a new file in `data/translations/` (e.g., `08_patch_<buildid>_p01.json`) and update any `SOURCE_CHANGED` keys in their existing `data/translations/*.json` file (to avoid `DUPLICATE_KEY` errors).

### 5. Validate, Build & Install
1. Confirm Gunfire Reborn is **not running** (`Get-Process 'Gunfire Reborn' -ErrorAction SilentlyContinue`).
2. Run verification & build:
   ```powershell
   npm test
   npm run validate
   npm run build:install
   ```
3. Verify the installed `#GF_GVi.csv` starts with UTF-8 BOM (`EF BB BF`) and parses back with exact row parity (`totalRows`), and confirm no legacy `#GF_GVi.xlsx` remains in `StreamingAssets\language\`.

### 6. Update Version Tables & Push
1. Bump Mod Version (`package.json`, `PROGRESS.md`) and update **Supported Game Version** (Season + Steam Build ID + Patch Date) in all 4 files:
   - `README.md` & `README.vi.md` (repo root)
   - `games/gunfire-reborn/README.md` & `games/gunfire-reborn/README.vi.md`
2. Create a branch from `main` (e.g., `feat/gunfire-reborn-<season-or-build>`), stage ONLY the intended Gunfire Reborn & README files, commit, push, and open a Pull Request (MR) into `main`:
   ```powershell
   git checkout -b feat/gunfire-reborn-<season-or-build> main
   git add games/gunfire-reborn README.md README.vi.md
   git commit -m "feat(gunfire-reborn): update GVi for <Season/BuildID>"
   git push -u origin feat/gunfire-reborn-<season-or-build>
   ```

---

## Workflow B: Quick Manual Wording Fix / Override

1. Locate the target `rawKey` by searching `games/gunfire-reborn/data/translations/*.json`.
2. Add or update `"<rawKey>": "<new Vietnamese text>"` in `games/gunfire-reborn/data/overrides.json` (do NOT include `<font="Sarabun-Regular SDF">`; preserve tags, placeholders, and literal `\n`).
3. Ensure Gunfire Reborn is closed, then run:
   ```powershell
   npm run validate
   npm run build:install
   ```
4. Commit on a dedicated branch (`fix/gunfire-reborn-<topic>`) with `fix(gunfire-reborn): refine <brief description>`, push, and open a Pull Request (MR) into `main`.
