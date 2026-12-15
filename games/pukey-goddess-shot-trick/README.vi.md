# PUKEY GODDESS SHOT TRICK — Bản Việt Hóa (`z_Vietnamese_P`)

[← Tất cả Mod (`g-mods`)](../../README.vi.md) | [English](README.md) | **Tiếng Việt**

Bản Việt hóa hoàn chỉnh cho **PUKEY GODDESS SHOT TRICK (Steam PC)**, đóng gói dưới dạng mod Unreal Engine 5 IoStore (`~mods`) không chỉnh sửa file gốc của game.

Toàn bộ **1.447 dòng text** trong cả **17 file `DA_LocalizeTextData_*.uasset`** được dịch trực tiếp từ nguyên bản **tiếng Nhật (`ja`)** sang tiếng Việt và gắn vào mục ngôn ngữ **`es-419`** (`Español (Latinoamérica)`) — giữ nguyên vẹn cả **Tiếng Anh (`en`)** lẫn **Tiếng Nhật (`ja`)**, đồng thời tận dụng bộ font Latinh mặc định của game (`NotoSerif-Black` + `Oswald-Medium` / `MiSans-Demibold`, hỗ trợ đủ 134/134 ký tự tiếng Việt có dấu) và cơ chế xuống dòng chuẩn theo khoảng trắng. Tên mục `es-419` trong menu Cài đặt ngôn ngữ được đổi thành **`Tiếng Việt`**.

## Phiên bản & Tương thích

| Mục | Thông tin |
|---|---|
| **Phiên bản Mod** | `v1.0.1` (2026-12-15) |
| **Phiên bản Game hỗ trợ** | **`v1.0.1`** (`1.0.1.3088`) · Steam Build ID `27263398` · AppID `4150720` (Unreal Engine 5.6 IoStore) |
| **Nền tảng** | Steam PC |
| **Độ phủ** | **1.447 / 1.447 dòng** trên toàn bộ 17 bảng text (`UI`, `System`, `Event`, `Battle`, `BarTalk`, `Bar_Femme`, `Bar_Souls`, `SoulsSkill`, `Trick`, `FamRule`, `Item`, `Drink`, `Help`, `Past`, `EndingCall`, `Trophy`, `DEMO`) |
| **Mục ngôn ngữ sử dụng** | `es-419` (hiển thị là **`Tiếng Việt`** trong phần Ngôn ngữ) |
| **File Mod** | `dist/z_Vietnamese_P.pak`, `dist/z_Vietnamese_P.utoc`, `dist/z_Vietnamese_P.ucas` (~1,75 MB) |

---

## Hướng dẫn cài đặt (Dành cho người chơi)

> Không cần cài Node.js hay biên dịch gì thêm — chỉ cần tải 3 file trong thư mục `dist/`.

1. **Tắt game PUKEY GODDESS SHOT TRICK** nếu đang mở.
2. Tải đủ cả **3 file** trong [`dist/`](dist/):
   - `z_Vietnamese_P.pak`
   - `z_Vietnamese_P.utoc`
   - `z_Vietnamese_P.ucas`
   *(Bắt buộc có đủ cả 3 file cùng tên — Unreal Engine 5 IoStore chỉ nạp `.utoc`/`.ucas` khi có file `.pak` đi kèm.)*
3. Tạo thư mục `~mods` bên trong thư mục `Content\Paks\` của game rồi chép cả 3 file vào đó:
   ```text
   <Thư mục Steam>\steamapps\common\PUKEY_GODDESS_SHOT_TRICK\PUKEY_GODDESS_SHOT_TRICK\Content\Paks\~mods\
   ```
4. Mở game → **Settings / 設定** → **Language Settings / 言語設定** → chọn **`Tiếng Việt`** rồi xác nhận.

> **Gỡ cài đặt**: Xoá thư mục `~mods` (hoặc 3 file `z_Vietnamese_P.*`) là game quay về nguyên bản 100%.

---

## Quy ước Văn phong & Thuật ngữ

- **Ngôn ngữ nguồn**: Dịch trực tiếp từ **tiếng Nhật (`ja`)**, giữ trọn sắc thái gốc thay vì làm nhẹ đi như bản tiếng Anh.
- **Giọng điệu nhân vật**:
  - **Femme Soule (`ファム・スール`)**: Xưng **`em`**, gọi nhân vật chính là **`Darling`** (hoặc **`anh`**), giữ đúng nét ngọt ngào, yandere, hơi táo bạo/gợi cảm như bản Nhật.
  - **Các Linh Hồn (`Bar_Souls`) & Hồi ức / Ghi chép (`Past`, `SYS_MEMO_*`)**: Giọng trang nghiêm, u tối đậm chất Kinh Thánh / *Thần khúc*, xưng **`Ta` – `Ngươi`**.
- **Tên riêng & danh mục**: Giữ nguyên tên chuẩn bản tiếng Anh (`en`) theo [`data/glossary.json`](data/glossary.json) — bao gồm tên nhân vật/địa danh (`Femme Soule`, `Pandemonium`), 12 loại rượu (`Lucifabsinthe`, `Satavodka`, `Hellquila`, `Water`...), vật phẩm chính (`Silver Key`, `Golden Key`, `Goddess Fragment`), tên kỹ năng/mánh, tên luật và tên linh hồn; chỉ dịch phần mô tả chi tiết.
  - Ngoại lệ: **`ダレカ`** → **`Kẻ Nào Đó`**.
- **Thuật ngữ gameplay**:
  - `酩酊トリック` → **`Mánh Say Xỉn`**
  - `ファムトリック` → **`Mánh của Femme`**
  - `酔い度` → **`Tửu lượng`** (`酔い度上限` → **`Giới hạn Tửu lượng`**)
  - `残機` → **`Mạng`**

---

## Cấu trúc Dự án

```text
pukey-goddess-shot-trick/
├── data/
│   ├── glossary.json          # Bảng tra tên riêng, rượu, vật phẩm, kỹ năng, luật, linh hồn (JA -> EN)
│   ├── overrides.json         # File ghi đè câu dịch tuỳ chỉnh (ưu tiên cao nhất)
│   └── translations.json      # Toàn bộ 1.447 câu dịch tiếng Việt của 17 file
├── dist/
│   ├── z_Vietnamese_P.pak     # File pak V11 đi kèm
│   ├── z_Vietnamese_P.utoc    # File mục lục IoStore UE 5.6
│   └── z_Vietnamese_P.ucas    # File dữ liệu IoStore UE 5.6
├── scripts/
│   ├── validate.mjs           # Script kiểm tra QA tự động (key, placeholder, sót chữ Nhật, thuật ngữ)
│   └── build.mjs              # Script đóng gói 17 file DA_LocalizeTextData_* & cài vào ~mods
├── package.json
├── README.md                  # Tài liệu Tiếng Anh (bản chính)
└── README.vi.md               # Tài liệu Tiếng Việt
```

---

## Chỉnh sửa bản dịch & Đóng gói lại

Yêu cầu **Node.js >= 20**, cùng [`retoc`](https://github.com/trumank/retoc/releases) (`v0.1.5+`) và [`repak`](https://github.com/trumank/repak/releases) (`v0.2.3+`) đặt tại `tools/retoc/retoc.exe` và `tools/repak/repak.exe` (không commit lên git).

1. Giải nén 17 file `DA_LocalizeTextData_*.uasset`/`.uexp` gốc từ game vào `raw/legacy_text/` (không commit lên git):
   ```powershell
   .\tools\retoc\retoc.exe to-legacy --no-shaders -f DA_LocalizeTextData "<ThuMucGame>\PUKEY_GODDESS_SHOT_TRICK\Content\Paks" raw\legacy_text
   ```
2. Sửa trực tiếp trong [`data/translations.json`](data/translations.json) hoặc thêm câu ghi đè vào [`data/overrides.json`](data/overrides.json):
   ```json
   {
     "UI": {
       "SYS_05BTN_TTL_000": "Bắt đầu mới"
     }
   }
   ```
3. Kiểm tra và đóng gói lại:
   ```powershell
   npm run validate
   npm run build:install
   ```
   *(Có thể chỉ định đường dẫn game khác bằng `node scripts/build.mjs --install --game-dir="Duong\dan\toi\Content\Paks\~mods"`.)*

---

## Miễn trừ trách nhiệm

- Đây là bản Việt hóa phi thương mại do người chơi thực hiện. Bản quyền **PUKEY GODDESS SHOT TRICK** thuộc về Alliance Arts và WHO YOU.
- Các file tài nguyên gốc giải nén từ game (`raw/`) và công cụ nhị phân bên thứ ba (`tools/`) không được lưu trong repository.
