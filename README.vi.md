# g-mods

[English](README.md) | **Tiếng Việt**

Kho lưu trữ tổng hợp các bản mod game cá nhân — chủ yếu là các bản Việt hóa và mod tiện ích — được tổ chức theo cấu trúc monorepo độc lập cho từng game.

---

## Danh sách Mod

| Game | Bản Mod | Phiên bản Game | Phiên bản Mod | Trạng thái | Tải nhanh | Hướng dẫn |
|---|---|---|---|---|---|---|
| **Gunfire Reborn** (Steam PC) | `GVi` (`#GF_GVi.csv`) | Season 9 (*Wonder Sigils*) · Client `1.0.232` · Steam Build `27400355` (2026-12-15) | `v1.0.1` | Hoàn thành (15.902 / 15.902) | [Tải `#GF_GVi.csv`](games/gunfire-reborn/dist/%23GF_GVi.csv) | [Guide (EN)](games/gunfire-reborn/README.md) · [Hướng dẫn (VI)](games/gunfire-reborn/README.vi.md) |
| **PUKEY GODDESS SHOT TRICK** (Steam PC) | `z_Vietnamese_P` (`~mods`, slot `es-419`) | `v1.0.1` · Steam Build `27263398` (UE 5.6) | `v1.0.1` | Hoàn thành (1.447 / 1.447) | [`dist/` (`pak`/`utoc`/`ucas`)](games/pukey-goddess-shot-trick/dist/) | [Guide (EN)](games/pukey-goddess-shot-trick/README.md) · [Hướng dẫn (VI)](games/pukey-goddess-shot-trick/README.vi.md) |

---

## Cấu trúc Repository

Mỗi game nằm trong một thư mục độc lập tại `games/<ten-game>/` kèm README, bộ công cụ, dữ liệu và bộ test riêng:

```text
g-mods/
├── AGENTS.md                        # Quy chuẩn toàn repo dành cho các AI agent
├── .agents/skills/                  # Bộ skill hướng dẫn quy trình cho agent
├── README.md                        # Trang chủ tổng hợp (Tiếng Anh, bản chính)
├── README.vi.md                     # Trang chủ tổng hợp (Tiếng Việt)
├── .gitignore                       # Quy tắc ignore dùng chung cho tất cả game
└── games/
    ├── gunfire-reborn/              # Gunfire Reborn — Gói Việt hóa GVi
    │   ├── AGENTS.md
    │   ├── README.md
    │   ├── README.vi.md
    │   ├── package.json
    │   ├── data/
    │   ├── dist/#GF_GVi.csv
    │   ├── scripts/
    │   └── tests/
    └── pukey-goddess-shot-trick/    # PUKEY GODDESS SHOT TRICK — Bản Việt hóa IoStore
        ├── README.md
        ├── README.vi.md
        ├── package.json
        ├── data/
        ├── dist/z_Vietnamese_P.{pak,utoc,ucas}
        └── scripts/
```

---

## Quy ước tổ chức

- **Độc lập theo từng game**: Mỗi thư mục game tự quản lý công cụ & môi trường riêng (Node.js, Python, C#...) để tránh xung đột.
- **File tải cho người chơi**: Các gói nhẹ (như `#GF_GVi.csv`) đặt sẵn trong `games/<slug>/dist/` để tải trực tiếp 1 click; các bản mod dung lượng lớn sẽ phát hành qua GitHub Releases theo tag `<ten-game>/v<phien-ban>`.
- **Quy ước commit**: Dùng Conventional Commits kèm phạm vi tên game, ví dụ `feat(gunfire-reborn): ...`, `fix(<ten-game>): ...`.

---

## Miễn trừ trách nhiệm

Toàn bộ bản mod trong kho này là sản phẩm phi thương mại do người chơi thực hiện. Bản quyền game thuộc về các nhà phát triển/phát hành tương ứng. Các file dump gốc (`raw/`) không được lưu trong repository.
