# Tiến độ dịch — Gunfire Reborn VI Mod

_Cập nhật: 2026-12-14 23:20 (+07)_

## Tổng quan

| Hạng mục | Tiến độ |
|---|---|
| **Đợt 1 — Lối chơi** (Tướng, Vũ khí, Dòng Khắc, Cuộn Bí Thuật, Thức Tỉnh, Thiên Phú, Mùa giải) | ✅ **9.315 / 9.315 dòng (100%)** — 0 lỗi cứng |
| **Đợt 2 — UI / Thông báo / Thành tựu / Cốt truyện** | 🟡 **10 / 32 lô** (≈2.046 / 6.583 dòng) |
| **Tổng** | **11.361 / 15.898 dòng (≈71%)** |

Bản thử nghiệm `dist/#GF_ViPro.xlsx` đã build được (phần chưa dịch tạm hiện Tiếng Anh).

## Các lô Đợt 2 còn lại (22 lô)

- `05_specialtext_ui_p06`, `05_specialtext_ui_p08`
- `06_notifications_settings_p02`, `p04`, `p05`, `p06`, `p07`, `p08`, `p09`
- `07_achievements_lore_misc_p01` → `p13` (13 lô)

Đầu vào: `data/batches/phase2/<batchId>.json` → đầu ra: `data/translations/<batchId>.json`
(JSON phẳng `{ "rawKey": "bản dịch" }`, theo `data/glossary.json`).

## Cách tiếp tục khi có quota

1. Mở lại cuộc trò chuyện này (hoặc mở thư mục dự án) và nhắn: **"tiếp tục dịch Đợt 2"**.
2. Agent sẽ tự kiểm tra file nào còn thiếu bằng `data/manifest.json` và chỉ dịch các lô còn lại.
3. Sau khi xong: `npm run validate` → `npm run build -- --install`.

## Kiểm tra nhanh tiến độ bất cứ lúc nào

```powershell
npm run validate -- --allow-partial
```
