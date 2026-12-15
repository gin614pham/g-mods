# Gunfire Reborn — Gói Ngôn Ngữ Tiếng Việt (`GVi`)

[← Tất cả Mod (`g-mods`)](../../README.vi.md) | [English](README.md) | **Tiếng Việt**

Gói mở rộng ngôn ngữ Tiếng Việt (**Language Extension Pack** — `#GF_GVi.csv`) cho tựa game **Gunfire Reborn (Steam PC)**, xây dựng theo cơ chế ngôn ngữ tùy chỉnh chính thức của nhà phát hành (`StreamingAssets/language/`).

Toàn bộ **15.902 chuỗi văn bản** (`13.853 NormalText` + `2.049 SpecialText`) được dịch mới hoàn toàn từ **nguồn đối chiếu 2 chiều Tiếng Trung gốc (ZH) + Tiếng Anh (EN)**, đi kèm bảng thuật ngữ khóa cứng, bộ kiểm lỗi tự động và công cụ đóng gói thuần Node.js (không cần thư viện ngoài).

## Phiên bản & Tương thích

| Thông tin | Chi tiết |
|---|---|
| **Phiên bản Mod** | `v1.0.1` (2026-12-16) |
| **Phiên bản Game hỗ trợ** | **Season 9 — Wonder Sigils (Huyền Phù Tạo Hóa)** · Client `1.0.232` · Steam Build ID `27400355` (Bản vá 2026-12-15, AppID `1217060`) |
| **Nền tảng** | Steam PC |
| **Độ phủ** | **15.902 / 15.902 dòng** (`13.853 NormalText` + `2.049 SpecialText`, đủ 16 Tướng) |
| **Tên gói trong game** | `GVi` (`#GF_GVi.csv`, UTF-8 BOM — đảm bảo nạp đủ 100% cả `NormalText` và giao diện `SpecialText`) |

---

## Mục lục
- [Hướng dẫn cài đặt (Cho người chơi)](#hướng-dẫn-cài-đặt-cho-người-chơi)
- [Quy chuẩn thuật ngữ (Glossary)](#quy-chuẩn-thuật-ngữ-glossary)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Tùy chỉnh câu dịch theo ý riêng](#tùy-chỉnh-câu-dịch-theo-ý-riêng)
- [Cập nhật bản dịch khi game ra Season / DLC mới](#cập-nhật-bản-dịch-khi-game-ra-season--dlc-mới)
- [Lệnh phát triển & Kiểm thử](#lệnh-phát-triển--kiểm-thử)
- [Ghi chú & Miễn trừ trách nhiệm](#ghi-chú--miễn-trừ-trách-nhiệm)

---

## Hướng dẫn cài đặt (Cho người chơi)

> Không cần cài Node.js hay tải cả mã nguồn — bạn chỉ cần đúng 1 file **`#GF_GVi.csv`**.

1. **Đóng game Gunfire Reborn** (không mở bất kỳ file `.csv`/`.xlsx` nào trong thư mục `language` bằng Excel khi game đang chạy).
2. Tải file [`dist/#GF_GVi.csv`](dist/%23GF_GVi.csv) (nhấn vào file → chọn **Download raw file**).
3. Chép `#GF_GVi.csv` vào thư mục ngôn ngữ của game trên Steam (xóa file `#GF_GVi.xlsx` cũ nếu từng cài trước đó):
   ```text
   <Thư mục Steam>\steamapps\common\Gunfire Reborn\Gunfire Reborn_Data\StreamingAssets\language\
   ```
   *(Mẹo: Trong Steam, chuột phải vào **Gunfire Reborn** → **Manage** → **Browse local files**, rồi mở `Gunfire Reborn_Data\StreamingAssets\language\`.)*
4. Mở **Gunfire Reborn** → **Settings (Cài đặt)** → **Language Extension Pack (Gói mở rộng ngôn ngữ)** → chọn **`GVi`**.
5. **Khởi động lại game** để bản dịch có hiệu lực toàn bộ.

> **Gỡ mod**: Chọn lại ngôn ngữ mặc định trong Settings hoặc xóa file `#GF_GVi.csv` khỏi `StreamingAssets\language\`.

---

## Quy chuẩn thuật ngữ (Glossary)

Toàn bộ bản dịch tuân thủ bảng thuật ngữ khóa cứng tại [`data/glossary.json`](data/glossary.json):

| Nhóm | Quy chuẩn áp dụng |
|---|---|
| **16 Tướng (Hán-Việt chuẩn ZH)** | Thái Tử, Ngao Ô, Thanh Yến, Lôi Lạc, Đào, Thiên Tuế, Hành Giả, Ly, Tử Hào, Tiểu Cửu, Mặc Hưu, Lẫm, Thương Giác, Du Du, Lũng, Lãng Dao |
| **Chỉ số & Chiến đấu** | Bạo kích (`Crit`), Bội số Crit (`CritX`), Lucky Shot, Tốc độ bắn (`RoF`), Đạn (`Projectile`), Xuyên thấu (`Piercing`), Sát thương cơ bản (`Base DMG`), Sát thương cuối (`Final/Total DMG`), Sát thương chuẩn (`True DMG`), Tầng (`Stack`), Hồi chiêu (`Cooldown`) |
| **Nguyên tố & Phản ứng** | Lửa / Thiêu Đốt (`Burning`), Ăn Mòn (`Corrosion/Decay`), Sét / Giật Điện (`Shock`), Bùng Nổ (`Combustion`), Thao Túng (`Manipulation`), Chướng Khí (`Miasma`) |
| **Hệ thống cốt lõi** | Cuộn Bí Thuật (`Occult Scroll`), Cuộn Nguyền Rủa (`Cursed Scroll`), Thức Tỉnh (`Ascension`), Chén Vàng (`Golden Goblet`), Thiên Phú (`Talent`), Chúc Phúc Linh Hồn (`Spiritual Blessing`), Liên Kết Linh Hồn (`Spiritual Link`), Dòng Khắc (`Inscription`), Song Tử (`Gemini`), Tinh Hồn (`Soul Essence`), Xu Đồng (`Copper`) |

---

## Cấu trúc dự án

```text
gunfire-reborn-vi-mod/
├── data/
│   ├── glossary.json          # Bảng thuật ngữ khóa cứng
│   ├── overrides.json         # Các câu chỉnh tay cá nhân (ưu tiên cao nhất)
│   ├── template.json          # Khung 15.902 dòng + cờ wrapFont (Language,9)
│   ├── manifest.json          # Danh mục 76 lô dịch (Đợt 1 & Đợt 2)
│   ├── batches/               # Các lô nguồn đối chiếu 2 chiều ZH + EN
│   └── translations/          # Kho file JSON bản dịch Tiếng Việt (100% game)
├── dist/
│   └── #GF_GVi.csv            # File bản dịch hoàn chỉnh sẵn sàng cài vào game (UTF-8 BOM)
├── scripts/
│   ├── extract.mjs            # Trích xuất & ghép nguồn 2 chiều ZH + EN
│   ├── validate.mjs           # Bộ kiểm lỗi tự động (thẻ, biến, số, sót chữ Hán)
│   ├── build.mjs              # Đóng gói #GF_GVi.csv / #GF_GVi.xlsx & cài vào Steam
│   ├── update-diff.mjs        # Tách các câu mới/sửa khi game có bản cập nhật
│   └── lib/                   # Parser CSV RFC-4180, text-utils, OpenXML XLSX writer
├── tests/
│   └── pipeline.test.mjs      # Bộ unit test tự động (node --test)
├── README.md                  # Tài liệu chính (Tiếng Anh)
└── README.vi.md               # Tài liệu Tiếng Việt
```

---

## Tùy chỉnh câu dịch theo ý riêng

Yêu cầu **Node.js >= 20** (không cần cài thư viện ngoài):

1. Tìm `rawKey` của câu cần sửa trong `data/translations/`.
2. Thêm vào [`data/overrides.json`](data/overrides.json):
   ```json
   {
     "inscription_desc_4801|s6diceability_desc_51301_1": "Bội số Crit +0.4x"
   }
   ```
3. Biên dịch và cài thẳng vào game:
   ```powershell
   npm run build:install
   ```
   *(Hoặc chỉ định thư mục game khác bằng `node scripts/build.mjs --install --game-dir="Đường\dẫn\tới\StreamingAssets\language"`.)*

Mọi nội dung trong `data/overrides.json` luôn có độ ưu tiên cao nhất và được giữ nguyên qua các lần cập nhật game.

---

## Cập nhật bản dịch khi game ra Season / DLC mới

1. Trong game, chuyển ngôn ngữ sang **Tiếng Việt** → **Settings → Gameplay → Create translation** → copy `#GF_defaultcsv.csv` và `#GF_default.xlsx` vào `raw/vi_template/`.
2. Chuyển game sang **简体中文 (Tiếng Trung Giản Thể)** → bấm **Create translation** → copy `#GF_defaultcsv.csv` vào `raw/zh_source/`.
3. Chạy lệnh tách phần thay đổi:
   ```powershell
   npm run update-diff
   ```
   Các câu không đổi và `overrides.json` được giữ nguyên; chỉ các câu mới hoặc thay đổi được xuất sang `data/batches/delta/` cùng báo cáo `reports/diff-report.md`.
4. Dịch các lô delta vào `data/translations/`, sau đó chạy:
   ```powershell
   npm run validate
   npm run build:install
   ```

---

## Lệnh phát triển & Kiểm thử

| Lệnh | Chức năng |
|---|---|
| `npm test` | Chạy bộ unit test tự động (`node --test`) cho CSV, validator và OpenXML `.xlsx` |
| `npm run extract` | Trích xuất & ghép nguồn 2 chiều từ `raw/vi_template/` và `raw/zh_source/` |
| `npm run validate` | Kiểm lỗi toàn cục 100% bản dịch và xuất báo cáo `reports/qa-report.md` |
| `npm run build` | Biên dịch `dist/#GF_GVi.csv` (UTF-8 BOM) và `dist/#GF_GVi.xlsx` |
| `npm run build:install` | Biên dịch và tự động chép `dist/#GF_GVi.csv` vào thư mục game trên Steam |
| `npm run update-diff` | Tạo lô dịch tăng cường (`delta`) khi game ra bản cập nhật mới |

---

## Ghi chú & Miễn trừ trách nhiệm

- Đây là bản dịch phi thương mại do người chơi xây dựng bằng tính năng **Language Extension Pack** chính thức của **Gunfire Reborn** (bản quyền thuộc về Duoyi Network).
- File dump gốc (`raw/`) không được lưu trong repository.
