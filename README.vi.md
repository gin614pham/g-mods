# g-mods

[English](README.md) | **Tiếng Việt**

Kho lưu trữ tổng hợp các bản mod game cá nhân — chủ yếu là các bản Việt hóa và mod tiện ích — được tổ chức theo cấu trúc monorepo độc lập cho từng game.

---

## Danh sách Mod

| Game | Bản Mod | Phiên bản Game | Phiên bản Mod | Trạng thái | Tải nhanh | Hướng dẫn |
|---|---|---|---|---|---|---|
| **Gunfire Reborn** (Steam PC) | `GVi` (`#GF_GVi.xlsx`) | Season 9 (*Wonder Sigils*) · Steam Build `27305904` (2026-12-11) | `v1.0.0` | Hoàn thành (15.898 / 15.898) | [Tải `#GF_GVi.xlsx`](games/gunfire-reborn/dist/%23GF_GVi.xlsx) | [Guide (EN)](games/gunfire-reborn/README.md) · [Hướng dẫn (VI)](games/gunfire-reborn/README.vi.md) |

---

## Cấu trúc Repository

Mỗi game nằm trong một thư mục độc lập tại `games/<ten-game>/` kèm README, bộ công cụ, dữ liệu và bộ test riêng:

```text
g-mods/
├── AGENTS.md                  # Quy chuẩn toàn repo dành cho các AI agent
├── .agents/skills/            # Bộ skill hướng dẫn quy trình cho agent
├── README.md                  # Trang chủ tổng hợp (Tiếng Anh, bản chính)
├── README.vi.md               # Trang chủ tổng hợp (Tiếng Việt)
├── .gitignore                 # Quy tắc ignore dùng chung cho tất cả game
└── games/
    └── gunfire-reborn/        # Gunfire Reborn — Gói Việt hóa GVi
        ├── README.md
        ├── README.vi.md
        ├── package.json
        ├── data/
        ├── dist/#GF_GVi.xlsx
        ├── scripts/
        └── tests/
```

---

## Quy ước tổ chức

- **Độc lập theo từng game**: Mỗi thư mục game tự quản lý công cụ & môi trường riêng (Node.js, Python, C#...) để tránh xung đột.
- **File tải cho người chơi**: Các gói nhẹ (như `#GF_GVi.xlsx`) đặt sẵn trong `games/<slug>/dist/` để tải trực tiếp 1 click; các bản mod dung lượng lớn sẽ phát hành qua GitHub Releases theo tag `<ten-game>/v<phien-ban>`.
- **Quy ước commit**: Dùng Conventional Commits kèm phạm vi tên game, ví dụ `feat(gunfire-reborn): ...`, `fix(<ten-game>): ...`.

---

## Miễn trừ trách nhiệm

Toàn bộ bản mod trong kho này là sản phẩm phi thương mại do người chơi thực hiện. Bản quyền game thuộc về các nhà phát triển/phát hành tương ứng. Các file dump gốc (`raw/`) không được lưu trong repository.
