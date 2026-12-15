# Gunfire Reborn — Bản Mod Việt Hóa Chuẩn (`GVi`)

Bản mod **Tiếng Việt chuẩn hóa** cho tựa game **Gunfire Reborn (Steam PC)**, được xây dựng theo cơ chế **Gói mở rộng ngôn ngữ chính thức (Language Extension Pack)** của nhà phát hành Duoyi.

Toàn bộ **15.898 chuỗi văn bản** trong game (từ 16 Tướng, Vũ khí, Dòng Khắc, Cuộn Bí Thuật, Thức Tỉnh, Thiên Phú, Mùa giải cho đến giao diện, thông báo, thành tựu và cốt truyện) đều được dịch lại mới hoàn toàn từ **nguồn đối chiếu 2 chiều Tiếng Trung gốc (ZH) + Tiếng Anh (EN)**, nhằm khắc phục triệt để các lỗi khó hiểu của bản Tiếng Việt mặc định trong game.

---

## Mục lục
- [Tại sao nên dùng bản mod GVi?](#tại-sao-nên-dùng-bản-mod-gvi)
- [Hướng dẫn cài đặt nhanh (Cho người chơi)](#hướng-dẫn-cài-đặt-nhanh-cho-người-chơi)
- [Quy chuẩn thuật ngữ (Glossary)](#quy-chuẩn-thuật-ngữ-glossary)
- [Cấu trúc dự án](#cấu-trúc-dự-án)
- [Tùy chỉnh câu dịch theo ý riêng](#tùy-chỉnh-câu-dịch-theo-ý-riêng)
- [Cập nhật bản dịch khi game ra Season / DLC mới](#cập-nhật-bản-dịch-khi-game-ra-season--dlc-mới)
- [Lệnh phát triển & Kiểm thử](#lệnh-phát-triển--kiểm-thử)

---

## Tại sao nên dùng bản mod GVi?

- **An toàn 100% — Không cần BepInEx hay can thiệp file game**: Sử dụng cơ chế `#GF_XXX.xlsx` chính thức của Gunfire Reborn. Chơi thoải mái cả Solo, Co-op với bạn bè lẫn ghép trận công khai mà **không lo anti-cheat** hay lỗi sau bản vá.
- **Chính xác cơ chế game tuyệt đối (Đối chiếu 2 chiều ZH + EN)**: Nhiều lỗi dịch sai cơ chế, nhầm chỉ số, lọt chữ Hán hay dịch tối nghĩa ở bản Tiếng Việt gốc (và thậm chí một số chỗ lỗi của bản Tiếng Anh) đã được rà soát và sửa chuẩn theo bản Tiếng Trung gốc của Duoyi.
- **Thuật ngữ nhất quán toàn cục**: Khóa cứng bảng thuật ngữ tại [`data/glossary.json`](data/glossary.json), giữ gọn 1 dạng duy nhất dễ đọc khi build đồ trong trận.
- **Hiển thị Tiếng Việt sắc nét, không lỗi thẻ**: Tự động gắn thẻ font `<font="Sarabun-Regular SDF">` đúng từng dòng cần dấu Tiếng Việt, giữ nguyên 100% biến động (`{0}`, `$Var`, `(n)`), thẻ màu `<color>`, icon `<sprite>` và tooltip `<link>`.
- **Bộ công cụ thuần Node.js (0 thư viện ngoài)**: Không cần `npm install` nặng nề, chỉ cần Node.js >= 20 là chạy kiểm lỗi và build `.xlsx` trong chưa tới 1 giây.

---

## Hướng dẫn cài đặt nhanh (Cho người chơi)

> Bạn **không cần** cài Node.js hay tải cả mã nguồn — chỉ cần đúng 1 file **`#GF_GVi.xlsx`**!

1. **Đóng game Gunfire Reborn** (lưu ý: không mở bất kỳ file `.xlsx` nào trong thư mục ngôn ngữ khi game đang chạy).
2. Tải file **`dist/#GF_GVi.xlsx`** từ repository này (nhấn vào file [`dist/#GF_GVi.xlsx`](dist/%23GF_GVi.xlsx) → chọn **Download raw file**).
3. Chép file `#GF_GVi.xlsx` vào thư mục ngôn ngữ của game trên Steam:
   ```text
   <Thư mục Steam>\steamapps\common\Gunfire Reborn\Gunfire Reborn_Data\StreamingAssets\language\
   ```
   *(Mẹo: Trong Steam, chuột phải vào **Gunfire Reborn** → **Manage** → **Browse local files** để mở nhanh thư mục game, rồi vào `Gunfire Reborn_Data\StreamingAssets\language\`.)*
4. Mở game **Gunfire Reborn** → vào **Settings (Cài đặt)** → **Language Extension Pack (Gói mở rộng ngôn ngữ)** → chọn **`GVi`**.
5. **Khởi động lại game** để bản dịch Tiếng Việt `GVi` có hiệu lực toàn bộ.

> **Gỡ mod bất cứ lúc nào**: Chỉ cần chọn lại ngôn ngữ mặc định trong Settings hoặc xóa file `#GF_GVi.xlsx` khỏi thư mục `StreamingAssets\language\`.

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
│   ├── template.json          # Khung 15.898 dòng + cờ wrapFont (Language,9)
│   ├── manifest.json          # Danh mục 76 lô dịch (Đợt 1 & Đợt 2)
│   ├── batches/               # Các lô nguồn đối chiếu 2 chiều ZH + EN
│   └── translations/          # 76 file JSON bản dịch Tiếng Việt (100% game)
├── dist/
│   └── #GF_GVi.xlsx           # File bản dịch hoàn chỉnh sẵn sàng cài vào game
├── scripts/
│   ├── extract.mjs            # Trích xuất & ghép nguồn 2 chiều ZH + EN
│   ├── validate.mjs           # Bộ kiểm lỗi tự động (thẻ, biến, số, sót chữ Hán)
│   ├── build.mjs              # Đóng gói #GF_GVi.xlsx / #GF_GVi.csv & cài vào Steam
│   ├── update-diff.mjs        # So sánh bản cập nhật game mới, chỉ tách các câu mới/sửa
│   └── lib/                   # Parser CSV RFC-4180, text-utils, OpenXML XLSX writer
├── tests/
│   └── pipeline.test.mjs      # Bộ unit test tự động (node --test)
└── README.md
```

---

## Tùy chỉnh câu dịch theo ý riêng

Nếu có bất kỳ tên kỹ năng hoặc mô tả nào bạn muốn đổi lại theo gu cá nhân (yêu cầu **Node.js >= 20**):

1. Tìm `rawKey` của câu đó trong thư mục `data/translations/`.
2. Mở [`data/overrides.json`](data/overrides.json) và thêm dòng:
   ```json
   {
     "inscription_desc_4801|s6diceability_desc_51301_1": "Bội số Crit +0.4x"
   }
   ```
3. Chạy lệnh biên dịch và cài thẳng vào game:
   ```powershell
   npm run build:install
   ```
   *(Hoặc `node scripts/build.mjs --install --game-dir="Đường\dẫn\tới\StreamingAssets\language"` nếu game cài ở ổ đĩa khác.)*

Mọi chỉnh sửa trong `data/overrides.json` luôn có độ ưu tiên cao nhất và **không bao giờ bị ghi đè** khi cập nhật bản vá game mới.

---

## Cập nhật bản dịch khi game ra Season / DLC mới

1. Vào game → chuyển ngôn ngữ sang **Tiếng Việt** → **Settings → Gameplay → Create translation** → copy `#GF_defaultcsv.csv` & `#GF_default.xlsx` vào `raw/vi_template/`.
2. Chuyển game sang **简体中文 (Tiếng Trung Giản Thể)** → bấm **Create translation** → copy `#GF_defaultcsv.csv` vào `raw/zh_source/`.
3. Chạy lệnh tách phần thay đổi:
   ```powershell
   npm run update-diff
   ```
   Script sẽ giữ nguyên 100% các câu không đổi + `overrides.json`, và chỉ xuất các câu mới hoặc đổi chỉ số vào `data/batches/delta/` kèm báo cáo `reports/diff-report.md`.
4. Dịch các lô trong `data/batches/delta/`, lưu vào `data/translations/`, sau đó chạy:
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
| `npm run build` | Biên dịch `dist/#GF_GVi.xlsx` và `dist/#GF_GVi.csv` |
| `npm run build:install` | Biên dịch và tự động chép `dist/#GF_GVi.xlsx` vào thư mục game trên Steam |
| `npm run update-diff` | Tạo lô dịch tăng cường (`delta`) khi game ra bản cập nhật mới |

---

## Ghi chú & Miễn trừ trách nhiệm

- Dự án này là bản dịch phi thương mại do người chơi xây dựng bằng tính năng **Language Extension Pack** chính thức của game **Gunfire Reborn** (bản quyền thuộc về Duoyi Network).
- File dump gốc (`raw/`) không được lưu trong repository.
