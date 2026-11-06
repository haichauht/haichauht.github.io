# Chau's AI Town: portfolio pixel isometric

Ngày: 2026-11-06 · Trạng thái: chờ duyệt

## 1. Mục tiêu

Portfolio của Huynh Thi Hai Chau (AI Application Engineer) dưới dạng một thị trấn pixel art isometric. Người xem điều khiển một nhân vật, click vào toà nhà thì nhân vật đi tới, đến nơi mở bảng thông tin project gồm Overview, Architecture và Code.

**Người xem chính:** nhà tuyển dụng và hiring manager, chủ yếu cho vị trí AI ứng dụng / performance marketing ở Hà Nội. Họ dành khoảng 1–2 phút và mở trên cả laptop lẫn điện thoại.

**Tiêu chí thành công**
- Trong 5 giây đầu, người xem thấy tên, chức danh và biết có thể click vào toà nhà.
- Một click (hoặc tap) là tới được bảng thông tin của bất kỳ project nào.
- Người không muốn chơi vẫn đọc được toàn bộ nội dung qua nút "Project list".
- Trang tải nhanh: JS và CSS sau build dưới 200KB (gzip), không tính font và file CV.
- Chạy được trên Chrome, Edge, Safari và Firefox bản hiện hành, cả desktop lẫn mobile.

## 2. Phạm vi

**Có:** một bản đồ, 7 điểm đến, nhân vật đi theo đường ngắn nhất, bảng project 3 tab, chế độ danh sách, điều khiển bằng chuột / chạm / bàn phím, deploy GitHub Pages.

**Không có ở bản này:** âm thanh, NPC, nhiều bản đồ, song ngữ, CMS, analytics, chu kỳ ngày/đêm.

## 3. Phong cách hình ảnh

- Pixel art isometric kiểu Habbo, ô lát hình thoi 32×16 pixel.
- Toàn bộ hình ảnh vẽ bằng code: khối nhà isometric dựng từ hình học có đổ bóng theo palette, còn nhân vật và chi tiết nhỏ là ma trận pixel trong code. Không dùng asset ngoài.
- Vẽ lên một canvas độ phân giải thấp, sau đó phóng to theo bội số nguyên **pixel thiết bị** với `image-rendering: pixelated`. Mỗi pixel art rộng 2 CSS px trên màn hình rộng từ 700px trở lên (được thu xuống tối thiểu khoảng 1.25 CSS px, vẫn theo bội số nguyên pixel thiết bị, để bản đồ hiện trọn), và 1 CSS px trên điện thoại (vẫn sắc nét vì mỗi pixel art phủ trọn 2–3 pixel thật của màn hình). Màn hình rất lớn được phóng to thêm nếu bản đồ vẫn vừa. Nếu màn hình đủ chỗ thì hiện toàn bộ bản đồ; nếu không, camera bám theo nhân vật và người xem có thể kéo để xem quanh.
- Biển tên toà nhà là nút HTML đặt đè lên canvas, không vẽ vào canvas, để chữ luôn đọc được ở mọi tỉ lệ và Tab/Enter hoạt động tự nhiên.
- Palette ấm, giới hạn khoảng 32 màu: cỏ xanh, đường lát màu be, nước xanh dương, mỗi toà nhà có một màu nhận diện riêng.
- Font: Pixelify Sans cho tiêu đề và nhãn, Inter cho phần chữ dài trong bảng thông tin để dễ đọc.
- Không dùng logo hay thương hiệu của VinFast, VinUni, GSoft. Dùng hình xe điện chung chung và tên project.

## 4. Bản đồ và điểm đến

Lưới 22×22 ô; toạ độ màn hình là `sx = (x − y)·16`, `sy = (x + y)·8`. Bố cục nhìn từ trên xuống (phía trên là góc xa người xem):

```
              [IR 3×3]            [VRIC 3×3]
                    \              /
   [GSoft 3×3] ──── [ViVi 4×4, quảng trường] ──── [Labs 3×3]
                    /              \
          [ViQuAD 3×3]          [Nhà của Châu 3×3]  ← nhân vật xuất phát trước cửa
```

Các ô còn lại: đường lát nối mọi cửa vào quảng trường, cỏ, cây, đèn đường, hàng rào; viền bản đồ là cây và nước. Toà nhà, cây và nước là ô chặn đường. Mỗi toà nhà có một ô cửa (entrance), và nhân vật luôn đi tới ô cửa đó.

| Điểm đến | Hình ảnh | Nội dung |
|---|---|---|
| Nhà của Châu | Nhà nhỏ có hộp thư | About, liên hệ, tải CV |
| ViVi Showroom | Showroom kính có xe điện, lớn nhất | P-053 ViVi AI Agent |
| Control Room | Toà nhà có các màn hình dashboard | Applied AI Labs |
| Research Tower | Tháp có ăng-ten | VRIC User Foundation Model |
| Doc Office | Văn phòng có chồng tài liệu | GSoft RAG Chatbot |
| Q&A Library | Thư viện có biển "?" | UIT-ViQuAD 2.0 |
| Law Court | Toà án nhỏ có cột | Information Retrieval trên văn bản luật |

Mỗi toà nhà có biển tên nổi phía trên. Khi di chuột qua hoặc được chọn bằng phím, toà nhà sáng viền và hiện tên.

## 5. Tương tác

- **Click / tap vào toà nhà hoặc biển tên:** tìm đường A* (4 hướng) tới ô cửa, nhân vật đi khoảng 4 ô/giây với hoạt ảnh bước 4 khung hình. Đến nơi thì mở bảng thông tin.
- **Click / tap vào ô trống đi được:** nhân vật đi tới ô đó. Ô không đi được thì tìm ô đi được gần nhất.
- **Bàn phím:** WASD hoặc phím mũi tên để đi từng ô; Tab / Shift+Tab chọn lần lượt các điểm đến; Enter để đi tới và mở; Esc đóng bảng.
- **Kéo (chuột hoặc một ngón tay)** để xem quanh bản đồ khi bản đồ không vừa màn hình; nhân vật di chuyển thì camera bám lại.
- **`prefers-reduced-motion`:** nhân vật dịch chuyển tức thì tới cửa, camera không trượt.
- **Gợi ý lần đầu:** một bong bóng chữ cạnh nhân vật, "Click a building to explore my projects". Bong bóng ẩn sau tương tác đầu tiên.

## 6. Giao diện HTML phủ trên canvas

- **Thanh trên cùng:** tên, chức danh, các nút Project list · GitHub · LinkedIn · CV (PDF).
- **Bảng project:** trên desktop là panel bên phải rộng khoảng 440px; trên điện thoại là bottom sheet cao khoảng 85%. Có nút đóng và nút "Next project". Ba tab:
  - **Overview:** tên, thời gian, vai trò (có ghi rõ team hay cá nhân), đoạn giới thiệu 2–4 câu, 2–4 con số chính, tag công nghệ.
  - **Architecture:** sơ đồ khối dựng từ dữ liệu, gồm các hàng node nối bằng mũi tên chạy từ trên xuống, kèm 2–4 ghi chú thiết kế. Hiển thị bằng HTML/CSS theo phong cách pixel (viền dày, bóng đổ cứng), đọc được ở chiều rộng 360px.
  - **Code:** danh sách link kèm một dòng mô tả, và gợi ý nên xem thư mục nào nếu có. Không có repo công khai thì ghi rõ "Source not public" kèm lý do và link GitHub profile.
- **Project list:** lớp phủ toàn màn hình chứa thẻ của cả 6 project, mỗi thẻ mở cùng bảng 3 tab như trên. Trang tự vào chế độ này khi trình duyệt không có canvas 2D hoặc khi URL có `?view=list`.
- **Deep link:** `#project/<id>` mở thẳng bảng của project đó, và cập nhật mỗi khi người xem mở một bảng. Có thể thêm tab, ví dụ `#project/vivi/architecture`. `#home` mở bảng About.

## 7. Nội dung

**Nguồn:** CV (bản `CV_HaiChau_final (1).pdf` ngày 05/11/2026) và phần facts, elevator, kiến trúc của các module `proj-*` trong sổ ôn (artifact XM13r5g1ohCWjXwHAv8gyV).

**Quy tắc:**
- Viết bằng tiếng Anh.
- Chỉ dùng thông tin đã chắc chắn. Không đưa vào các chỗ `[điền: …]`, mẹo phỏng vấn, hay câu "chuyện kể được".
- Giữ đúng cách CV nói về phạm vi:
  - ViVi: 57/57 là kết quả của nhóm; phần bạn làm là guardrails, portal backend và evaluation.
  - Labs là coursework, ghi rõ bài cá nhân hay bài nhóm.
  - VRIC chạy trên dữ liệu mô phỏng.
  - IR là bài nhóm 3 người.
- Con số dùng nguyên văn nguồn: ViVi 57/57 và $0.0016/booking; VRIC AUC 0.700→0.727 và NDCG@10 0.747→0.787; ViQuAD F1 0.80 / EM 0.64; GSoft benchmark 4 OCR engine và so sánh 5 nền tảng.

**Link code:**

| Project | Link |
|---|---|
| VRIC | github.com/haichauht/VRIC-foundation-model-ver2 |
| Applied AI Labs | Day13-K3-Observability, K3-Day08-Giadinhhoangtoc, K3-Day10-2A202601912-HuynhThiHaiChau, K3_Track1_Day17_2A202601912_HuynhThiHaiChau, K3_Track1_Day18_2A202601912_HuynhThiHaiChau, Day28_Track01_3thanhvien (đều dưới github.com/haichauht/) |
| ViVi | Track1_Day23_2A202601912_HuynhThiHaiChau (Metrics Pack), Track1_Day25_2A202601912_HuynhThiHaiChau (Pricing & GTM); repo chính của nhóm ghi "Team repo not public" |
| GSoft | "Company internal code" |
| ViQuAD, IR | "Source not public", kèm link GitHub profile |

**Nhà của Châu:** phần summary viết lại từ CV, học vấn, 4 nhóm kỹ năng, email, điện thoại, LinkedIn, GitHub, nút tải CV.

## 8. Kiến trúc code

Vite + TypeScript, không dùng game engine hay framework UI. Các module:

| Module | Trách nhiệm | Phụ thuộc |
|---|---|---|
| `content/profile.ts`, `content/projects.ts` | Dữ liệu thuần, có kiểu `Profile`, `Project` | không |
| `engine/iso.ts` | Đổi toạ độ ô ↔ màn hình, tìm ô dưới con trỏ | không |
| `engine/pathfinding.ts` | A* trên lưới chặn/không chặn | không |
| `engine/pixels.ts` | Ma trận pixel + palette → canvas phụ (cache) | DOM canvas |
| `world/map.ts` | Lưới ô, footprint toà nhà, ô cửa, vật trang trí | `iso` |
| `world/buildings.ts` | Vẽ từng loại toà nhà | `pixels`, `iso` |
| `world/character.ts` | Trạng thái nhân vật, đi theo path, chọn khung hoạt ảnh | `pathfinding` |
| `render/renderer.ts` | Canvas độ phân giải thấp, camera, sắp xếp chiều sâu, phóng to | `world/*` |
| `input/input.ts` | Chuột / chạm / bàn phím → lệnh (`goTo`, `select`, `pan`) | `iso` |
| `ui/panel.ts`, `ui/diagram.ts`, `ui/hud.ts`, `ui/list.ts` | Lớp HTML phủ trên canvas | `content/*` |
| `main.ts` | Nối các module, vòng lặp `requestAnimationFrame`, deep link | tất cả |

**Kiểu dữ liệu chính:**

```ts
type Project = {
  id: 'vivi' | 'labs' | 'vric' | 'gsoft' | 'viquad' | 'ir';
  building: BuildingKind;
  title: string; subtitle: string; period: string; role: string;
  summary: string;                         // 2–4 câu
  highlights: { value: string; label: string }[];   // 2–4 mục
  stack: string[];
  architecture: { rows: { nodes: { label: string; detail?: string }[] }[]; notes: string[] };
  links: { label: string; url: string; note: string }[];
  codeNote?: string;                       // bắt buộc khi links rỗng
};
```

Vòng lặp chỉ vẽ lại khi có thay đổi (nhân vật đi, camera trượt, hover). Khi đứng yên thì không tốn CPU.

## 9. Xử lý lỗi và trường hợp biên

- Không có canvas 2D, hoặc lỗi khi khởi tạo: chuyển sang Project list.
- Font chưa tải xong: dùng font hệ thống, bố cục không bị vỡ.
- Click ra ngoài bản đồ: không làm gì.
- Click vào toà nhà khi nhân vật đang đi: đổi đích, tính lại đường từ ô hiện tại.
- Đổi kích thước cửa sổ hoặc xoay màn hình: tính lại tỉ lệ phóng to và camera.
- Deep link sai id: mở bản đồ bình thường.

## 10. Kiểm thử

**Vitest:**
- `iso`: đổi qua lại ô ↔ màn hình cho ra đúng ô ban đầu; tìm đúng ô dưới con trỏ ở rìa hình thoi.
- `pathfinding`: tìm đường ngắn nhất, đi vòng qua ô chặn, trả về `null` khi không tới được, path rỗng khi đích là ô hiện tại.
- `map`: mọi ô cửa đều tới được từ điểm xuất phát; footprint các toà nhà không chồng nhau; mỗi project có đúng một toà nhà.
- `content`:
  - Không còn chuỗi `[điền`, `TODO`, `TBD`.
  - Mỗi project có summary, 2–4 highlight, ít nhất 2 hàng kiến trúc, và có link hoặc `codeNote`.
  - Mọi URL bắt đầu bằng `https://` (riêng `mailto:` và `tel:` ở profile).

**Kiểm tra trực quan:** chụp màn hình bằng trình duyệt headless ở 1440×900 và 390×844. Xem bản đồ, bảng ViVi ở từng tab và Project list.

**Build:** `vite build` không có lỗi kiểu, và kích thước gzip nằm trong ngân sách ở mục 1.

## 11. Triển khai

- Repo git riêng tại `C:\Users\YOGA\portfolio`.
- Có workflow GitHub Actions deploy lên GitHub Pages.
- File CV đặt ở `public/Huynh-Thi-Hai-Chau-CV.pdf`.
- Tạo repo GitHub, push và bật Pages là các bước công khai ra ngoài, nên phải hỏi chủ tài khoản trước.
