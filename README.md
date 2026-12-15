# g-mods

**English** | [Tiếng Việt](README.vi.md)

A personal collection of game mods — primarily Vietnamese localization packs and quality-of-life mods — organized as a modular per-game monorepo.

---

## Mods Catalog

| Game | Mod | Game Version | Mod Version | Status | Quick Download | Documentation |
|---|---|---|---|---|---|---|
| **Gunfire Reborn** (Steam PC) | `GVi` (`#GF_GVi.xlsx`) | Season 9 (*Wonder Sigils*) · Steam Build `27305904` (2026-12-11) | `v1.0.0` | Complete (15,898 / 15,898) | [Download `#GF_GVi.xlsx`](games/gunfire-reborn/dist/%23GF_GVi.xlsx) | [Guide (EN)](games/gunfire-reborn/README.md) · [Hướng dẫn (VI)](games/gunfire-reborn/README.vi.md) |

---

## Repository Structure

Each game lives in its own self-contained folder under `games/<game-slug>/` with its own README, tooling, dependencies, and tests:

```text
g-mods/
├── AGENTS.md                  # Repository-wide standards for AI coding agents
├── .agents/skills/            # Reusable step-by-step agent skills
├── README.md                  # Repository catalog (English, primary)
├── README.vi.md               # Repository catalog (Vietnamese)
├── .gitignore                 # Shared ignore rules across all games
└── games/
    └── gunfire-reborn/        # Gunfire Reborn — GVi Vietnamese Language Extension Pack
        ├── README.md
        ├── README.vi.md
        ├── package.json
        ├── data/
        ├── dist/#GF_GVi.xlsx
        ├── scripts/
        └── tests/
```

---

## Conventions

- **Per-game isolation**: Every game folder manages its own toolchain (Node.js, Python, C#, etc.) independently.
- **Releases & heavy assets**: Lightweight text/pack mods (like `#GF_GVi.xlsx`) are kept under `games/<slug>/dist/` for direct download; larger binary packs are distributed via GitHub Releases tagged as `<game-slug>/v<version>`.
- **Commit naming**: Conventional Commits scoped by game, e.g. `feat(gunfire-reborn): ...`, `fix(<game>): ...`.

---

## Disclaimer

All mods in this repository are non-commercial, fan-made creations. All game copyrights and trademarks belong to their respective owners. Raw game dumps (`raw/`) are excluded from version control.
