# Gunfire Reborn — Mod Tiếng Việt Chuẩn Hóa (`#GF_ViPro.xlsx`)

Gói ngôn ngữ tùy chỉnh (**Language Extension Pack**) chính thức dành cho **Gunfire Reborn (Steam PC)**, được dịch lại hoàn toàn từ **nguồn đối chiếu 2 chiều Tiếng Trung gốc (ZH) + Tiếng Anh (EN)** nhằm khắc phục tình trạng dịch tối nghĩa, nhầm chỉ số, lệch thuật ngữ và sót chữ Hán của bản Tiếng Việt mặc định.

## Điểm nổi bật
- **An toàn 100% — Không dùng BepInEx / DLL hook**: Sử dụng tính năng **Language Extension Pack** chính thức của nhà phát hành, chơi thoải mái cả Solo lẫn Co-op / ghép trận công khai.
- **Thuật ngữ nhất quán bằng Glossary khóa cứng** (`data/glossary.json`): Giữ gọn các thuật ngữ game quen thuộc (`Crit`, `Lucky Shot`, `AoE`, `Stack`, `Cooldown`...) và thống nhất toàn bộ tên cơ chế, nguyên tố, hiệu ứng.
- **Tự động bảo toàn font & định dạng game**: Tự động gắn thẻ `<font="Sarabun-Regular SDF">` đúng từng dòng cần dấu Tiếng Việt, kiểm lỗi tự động 100% biến số `{0}`/`(n)`, thẻ `<color>`, `<sprite>` và chống sót chữ Hán.
- **Dễ cập nhật khi game ra Season/DLC mới**: Bộ công cụ thuần **Node.js (không cần cài thư viện ngoài)** hỗ trợ `update-diff` giữ nguyên toàn bộ câu đã dịch và bản chỉnh tay cá nhân.

---

## Cách cài đặt bản mod (cho bạn bè / người chơi)

1. Đóng game **Gunfire Reborn** (và không mở file `.xlsx` nào trong thư mục ngôn ngữ của game).
2. Tải file **`#GF_ViPro.xlsx`** và chép vào thư mục:
   ```text
   <Thư mục Steam>\steamapps\common\Gunfire Reborn\Gunfire Reborn_Data\StreamingAssets\language\
   ```
3. Mở game → vào **Settings (Cài đặt)** → **Language Extension Pack** → chọn **`ViPro`** → khởi động lại game là xong!

---

## Quy trình phát triển & Cập nhật sau bản vá game (Yêu cầu Node.js >= 20)

| Lệnh | Chức năng |
|---|---|
| `npm test` | Chạy bộ kiểm thử tự động cho parser CSV, validator và OpenXML `.xlsx` |
| `npm run extract` | Trích xuất & ghép nguồn 2 chiều từ `raw/vi_template/` + `raw/zh_source/` |
| `npm run validate` | Kiểm lỗi tự động toàn bộ bản dịch & xuất báo cáo `reports/qa-report.md` |
| `npm run build` | Biên dịch `dist/#GF_ViPro.xlsx` và `dist/#GF_ViPro.csv` |
| `npm run build -- --install` | Biên dịch và tự động copy thẳng vào thư mục game trên Steam |
| `npm run build -- --phase1-preview --install` | Biên dịch bản thử nghiệm Đợt 1 (phần chưa dịch tự fallback sang Tiếng Anh) |
| `npm run update-diff` | Khi game ra Season/DLC mới: giữ nguyên câu cũ, chỉ xuất các lô câu mới/thay đổi |

### Tự chỉnh sửa câu dịch theo ý thích
Mở file `data/overrides.json` và thêm cặp `"rawKey": "Câu dịch bạn muốn"` rồi chạy lại `npm run build -- --install`. Mọi nội dung trong `overrides.json` luôn có độ ưu tiên cao nhất và không bao giờ bị ghi đè khi cập nhật.
