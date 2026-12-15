---
name: add-game-mod
description: >-
  Use this skill when adding a new game mod (especially a Vietnamese localization
  mod or QoL mod) to the g-mods monorepo under games/<game-slug>/.
---

# Add a New Game Mod to `g-mods`

Follow this procedure whenever the user wants to start a mod for a new game inside `g-mods`.

## Steps

### 1. Discover & Research First (Read-Only)
1. Ask the user for the game's platform (Steam/Epic/etc.) and local install directory (if installed).
2. Inspect the game's installation folder (read-only) to determine:
   - Engine (Unity Mono/IL2CPP, Unreal, Godot, RPG Maker, custom),
   - Whether an **official custom language / mod API** already exists (always prefer official, zero-ban-risk methods over DLL hooks),
   - Exact **Game Version** (e.g., Steam `appmanifest_<appid>.acf` `buildid` + `LastUpdated`, client version string, latest DLC/Season).
3. Check available local runtimes (`node`, `python`, `dotnet`) so the game's toolchain uses what is already installed when practical.

### 2. Align on Design Before Coding
Clarify key decisions with the user (one topic at a time if complex):
- Mod scope & phasing (e.g., Phase 1 gameplay core vs Phase 2 UI/lore),
- Source language(s) for reference (prefer original ZH/JP/KR + EN when available),
- Terminology style (Sino-Vietnamese vs English proper nouns, concise single-form vs bilingual),
- Pack / mod display name.

### 3. Scaffold `games/<game-slug>/`
Create a self-contained directory using lowercase hyphenated slug:
```text
games/<game-slug>/
├── AGENTS.md              # Scoped technical invariants & verification commands for this game
├── README.md              # English primary documentation (no "Why use" promo section)
├── README.vi.md           # Vietnamese companion documentation
├── data/
│   ├── glossary.json      # Locked terminology (for localization mods)
│   └── overrides.json     # User manual overrides (highest priority)
├── scripts/               # Extract, validate, build, and update-diff tools
└── tests/                 # Automated unit tests
```
- Update root `.gitignore` if this game has a small (< 5 MB) ready-to-install file under `games/<game-slug>/dist/` that should be whitelisted (`!games/<game-slug>/dist/<filename>`). Keep `raw/` and `reports/` ignored.

### 4. Build, Validate, and Verify
For localization mods:
1. Extract source strings & lock `data/glossary.json` with the user before bulk translation.
2. Implement automated QA validation (`0 hard errors`: coverage, tags, placeholders, no leaked source CJK/Kana, valid newlines/escaping, read-back integrity of built pack).
3. Write unit tests covering parser round-trip, validator regression cases, and output format integrity.
4. Run all tests and full validation (`0 hard errors`), then build and verify output file integrity before installing into the game folder.

### 5. Document & Publish
1. Record **Supported Game Version** (Season/Patch + Steam Build ID + Date) and **Mod Version** in:
   - `games/<game-slug>/README.md` & `games/<game-slug>/README.vi.md` (`Version & Compatibility` table, with `[← All Mods (g-mods)](../../README.md)` header link),
   - Root `README.md` & `README.vi.md` (`Mods Catalog` table).
2. Create a feature branch from `main` (`feat/<game-slug>`), commit with Conventional Commits (`feat(<game-slug>): ...`), push the branch, and open a Pull Request (MR) into `main`.
3. If the compiled mod exceeds ~5 MB, publish it via a GitHub Release tagged `<game-slug>/v<version>` instead of committing the binary.
