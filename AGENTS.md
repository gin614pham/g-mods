---
description: Repository-wide standards, architecture, documentation, and quality rules for the g-mods multi-game monorepo.
---

# g-mods — Agent Guidelines

Every AI agent working in this repository **MUST** follow these standards to keep all game mods consistent, clean, and maintainable.

## 1. Repository Architecture
- **Per-game isolation**: Every game lives in its own self-contained folder under `games/<game-slug>/` (lowercase, hyphenated, e.g. `games/gunfire-reborn/`).
- **Independent toolchains**: Each game manages its own runtime/dependencies (`package.json`, `requirements.txt`, `.csproj`, etc.) inside `games/<game-slug>/`. Do not introduce root-level dependencies or cross-game coupling unless a shared utility is explicitly requested for 2+ games.
- **Check game-local rules**: Before editing any game, always check for a scoped `games/<game-slug>/AGENTS.md` and follow it.

## 2. Documentation Standards
- **Language policy**:
  - Primary documentation (`README.md`) **MUST be written in English**.
  - Companion Vietnamese documentation (`README.vi.md`) **MUST mirror the same structure** with language switcher links at the top (`**English** | [Tiếng Việt](README.vi.md)`).
  - Keep READMEs factual and concise — **do NOT include promotional "Why use this mod?" sections**.
- **Mandatory version tracking**:
  - Every mod MUST record both **Supported Game Version** (Season/Patch + Steam Build ID + Patch Date where applicable) and **Mod Version** in:
    1. Root `README.md` & `README.vi.md` catalog tables, AND
    2. `games/<game-slug>/README.md` & `games/<game-slug>/README.vi.md` (`Version & Compatibility` table).
  - Always update all four READMEs whenever a mod is updated for a new game version.
- **GitHub repository About**: Keep the repository description in English.

## 3. Assets, Secrets & Git Hygiene
- **NEVER commit**:
  - Raw copyrighted game dumps (`**/raw/`),
  - Generated local QA/diff reports (`**/reports/`),
  - Dependencies (`node_modules/`, `.venv/`, `bin/`, `obj/`),
  - Secrets, tokens, or credentials.
- **Built mod files (`dist/`)**:
  - Small ready-to-install packs (< 5 MB, e.g., `#GF_GVi.xlsx`) may be explicitly whitelisted in root `.gitignore` (`!games/<slug>/dist/<file>`) for 1-click user download.
  - Larger binary packs (> 5 MB: textures, fonts, `.pak`, `.assets`, DLL bundles) must stay ignored and be published via GitHub Releases tagged `<game-slug>/v<version>`.
- **Branching & Pull Requests (MR)**:
  - **Do NOT push changes directly to `main`** unless explicitly asked. Always branch from `main` using a descriptive name (`feat/<game-slug>`, `fix/<game-slug>-<topic>`, `docs/<topic>`), push the branch, and open a Pull Request (MR) targeting `main`.
- **Commit conventions**: Use Conventional Commits scoped by game when touching a game folder:
  - `feat(<game-slug>): ...`
  - `fix(<game-slug>): ...`
  - `docs(<game-slug>): ...` or `docs: ...`
  - `refactor: ...`

## 4. Localization Mod Quality Standards
When creating or updating any Vietnamese localization mod in `g-mods`:
1. **Prefer official mod/language mechanisms first**: Inspect the game installation directory before considering DLL injectors (BepInEx/MelonLoader) to avoid anti-cheat risk and update breakage.
2. **Original + English 2-way reference**: When the game's original language is non-English (e.g., ZH/JP/KR), use both original + EN as reference; prioritize original text for mechanical accuracy.
3. **Locked Glossary first**: Create `data/glossary.json` and get user approval on terminology/hero names/style **before** bulk translating.
4. **User overrides sacred**: Maintain `data/overrides.json` with highest merge priority so manual user tweaks are never lost on re-runs or game updates.
5. **Automated QA gate (0 hard errors required)**: Every localization project MUST have an automated validator verifying:
   - 100% key coverage & structural parity,
   - Exact preservation of format placeholders (`{0}`, `%s`, `$Var`, `(n)`),
   - Exact preservation of engine rich-text/markup tags (`<color>`, `<sprite>`, `<link>`, etc.),
   - Zero leaked source CJK/Kana characters,
   - Valid escaping/newline handling and read-back integrity of the compiled output file.
6. **Always run unit tests and validation** before committing or installing a mod into a live game folder.

## 5. Available Repo Skills
Load the relevant skill from `.agents/skills/` before running multi-step workflows:
- `add-game-mod` (`.agents/skills/add-game-mod/SKILL.md`): End-to-end procedure for adding a new game mod to `g-mods`.
- `update-gunfire-reborn-vi` (`.agents/skills/update-gunfire-reborn-vi/SKILL.md`): Procedure for updating `GVi` after a Gunfire Reborn patch or applying wording overrides.
