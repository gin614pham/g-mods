---
description: Technical constraints, locked translation rules, and verification steps for the Gunfire Reborn Vietnamese mod (GVi).
---

# Gunfire Reborn (`GVi`) — Scoped Agent Rules

## 1. Technical Invariants (DO NOT BREAK)
- **Official Language Extension Pack**: Outputs `#GF_GVi.csv` (UTF-8 with BOM — **primary install format**) and `#GF_GVi.xlsx` (reference) for `<Steam>\steamapps\common\Gunfire Reborn\Gunfire Reborn_Data\StreamingAssets\language\`. Never introduce BepInEx/DLL hooks.
  - **CRITICAL `.csv` vs `.xlsx` quirk**: Gunfire Reborn's in-game `.xlsx` loader applies `NormalText` but skips `SpecialText` UI overrides (causing menus like `Video` and `On -> Trên` to fall back to default text). Its officially supported UTF-8 BOM `.csv` loader applies **100% of both `NormalText` and `SpecialText`**. Always keep UTF-8 BOM (`\uFEFF`) in `scripts/lib/csv.mjs` and deploy `#GF_GVi.csv` via `--install`.
- **Zero external npm dependencies**: All scripts in `scripts/` use pure Node.js >= 20 built-ins (`node:fs`, `node:path`, `node:zlib`, `node:test`). Keep it zero-dependency.
- **Font wrapping (`Language,9`)**:
  - NEVER put `<font="Sarabun-Regular SDF">...</font>` inside `data/translations/*.json` or `data/overrides.json`.
  - `scripts/build.mjs` automatically wraps each row strictly according to `row.wrapFont` in `data/template.json` (14,665 wrapped / 1,233 plain-text).
- **Native OpenXML `.xlsx` format**:
  - `scripts/lib/xlsx-writer.mjs` replicates Gunfire Reborn's `DocumentFormat.OpenXml` format: sheet `Language`, `A1="Language: "`, `B1="9"`, `t="str"` cells with ASCII quotes doubled (`""`) inside `<x:v>`. Do not replace with a library that strips `x:` namespaces or alters quote escaping without in-game testing.
- **Newlines**: Always use literal `\n` (`\\n` in JSON strings), never raw unescaped newlines.
- **Never edit `.xlsx` while Gunfire Reborn is running**: Check `Get-Process 'Gunfire Reborn'` before running `npm run build:install`.

## 2. Locked Translation Style (`data/glossary.json`)
- Always cross-check **ZH (original Simplified Chinese)** + **EN**; prioritize ZH for mechanic accuracy.
- **16 Heroes MUST use locked Sino-Vietnamese names**:
  Thái Tử, Ngao Ô, Thanh Yến, Lôi Lạc, Đào, Thiên Tuế, Hành Giả, Ly, Tử Hào, Tiểu Cửu, Mặc Hưu, Lẫm, Thương Giác, Du Du, Lũng, Lãng Dao.
- **Single-form concise terms** (no redundant parenthetical English clutter inside descriptions):
  Bạo kích, Bội số Crit, Lucky Shot, Tốc độ bắn, Đạn (never "Đạn Tên Lửa"), Xuyên thấu, Sát thương cơ bản / cuối / chuẩn, Tầng, Hồi chiêu, Thiêu Đốt, Ăn Mòn, Giật Điện, Bùng Nổ, Thao Túng, Chướng Khí, Cuộn Bí Thuật, Thức Tỉnh, Chúc Phúc Linh Hồn, Liên Kết Linh Hồn, Dòng Khắc, Song Tử, Tinh Hồn, Xu Đồng.
- Follow `bracketTerms` in `data/glossary.json` verbatim for all `[Term]` references.
- Preserve every Unity/game tag (`<color>`, `</color=#...>`, `<b>`, `<u>`, `<br>`, `<size>`, `<space>`, `<cspace>`, `<link="...">`, `<sprite ...>`, `<mainskill>`, `<grenskill>`, `<fastmove>`, `<weaponskill>`) and every placeholder (`{0}`, `%s`, `(n)`, `$VarName`) verbatim.

## 3. Required Verification Commands
Run from `games/gunfire-reborn/` before every commit:
```powershell
npm test
npm run validate
npm run build
```
- `npm test` must pass 100%.
- `npm run validate` must report **0 hard errors** and **100% coverage** (unless explicitly doing a `--phase1-preview` build).
- Do not modify `data/overrides.json` unless the user specifically requests a manual wording override.
