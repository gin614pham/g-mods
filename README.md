# g-mods

**English** | [Tiếng Việt](README.vi.md)

A personal collection of game mods — primarily Vietnamese localization packs and quality-of-life mods — organized as a modular per-game monorepo.

---

## Mods Catalog

| Game | Mod | Game Version | Mod Version | Status | Quick Download | Documentation |
|---|---|---|---|---|---|---|
| **Gunfire Reborn** (Steam PC) | `GVi` (`#GF_GVi.csv`) | Season 9 (*Wonder Sigils*) · Client `1.0.232` · Steam Build `27400355` (2026-12-15) | `v1.0.1` | Complete (15,902 / 15,902) | [Download `#GF_GVi.csv`](games/gunfire-reborn/dist/%23GF_GVi.csv) | [Guide (EN)](games/gunfire-reborn/README.md) · [Hướng dẫn (VI)](games/gunfire-reborn/README.vi.md) |
| **PUKEY GODDESS SHOT TRICK** (Steam PC) | `z_Vietnamese_P` (`~mods`, `es-419` slot) | `v1.0.1` · Steam Build `27263398` (UE 5.6) | `v1.0.1` | Complete (1,447 / 1,447) | [`dist/` (`pak`/`utoc`/`ucas`)](games/pukey-goddess-shot-trick/dist/) | [Guide (EN)](games/pukey-goddess-shot-trick/README.md) · [Hướng dẫn (VI)](games/pukey-goddess-shot-trick/README.vi.md) |

---

## Repository Structure

Each game lives in its own self-contained folder under `games/<game-slug>/` with its own README, tooling, dependencies, and tests:

```text
g-mods/
├── AGENTS.md                        # Repository-wide standards for AI coding agents
├── .agents/skills/                  # Reusable step-by-step agent skills
├── README.md                        # Repository catalog (English, primary)
├── README.vi.md                     # Repository catalog (Vietnamese)
├── .gitignore                       # Shared ignore rules across all games
└── games/
    ├── gunfire-reborn/              # Gunfire Reborn — GVi Vietnamese Language Extension Pack
    │   ├── AGENTS.md
    │   ├── README.md
    │   ├── README.vi.md
    │   ├── package.json
    │   ├── data/
    │   ├── dist/#GF_GVi.csv
    │   ├── scripts/
    │   └── tests/
    └── pukey-goddess-shot-trick/    # PUKEY GODDESS SHOT TRICK — Vietnamese IoStore Mod
        ├── README.md
        ├── README.vi.md
        ├── package.json
        ├── data/
        ├── dist/z_Vietnamese_P.{pak,utoc,ucas}
        └── scripts/
```

---

## Conventions

- **Per-game isolation**: Every game folder manages its own toolchain (Node.js, Python, C#, etc.) independently.
- **Releases & heavy assets**: Lightweight text/pack mods (like `#GF_GVi.csv`) are kept under `games/<slug>/dist/` for direct download; larger binary packs are distributed via GitHub Releases tagged as `<game-slug>/v<version>`.
- **Commit naming**: Conventional Commits scoped by game, e.g. `feat(gunfire-reborn): ...`, `fix(<game>): ...`.

---

## Disclaimer

All mods in this repository are non-commercial, fan-made creations. All game copyrights and trademarks belong to their respective owners. Raw game dumps (`raw/`) are excluded from version control.
