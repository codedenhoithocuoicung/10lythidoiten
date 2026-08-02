# Trạm luyện thi Vật lý — Hướng dẫn đưa lên GitHub (10-15 phút, làm 1 lần)

Đây là trang web tĩnh (HTML/CSS/JS thuần) — **không cần cài phần mềm, không cần biết code**, chỉ cần kéo-thả file.

## Bước 1 — Tạo tài khoản GitHub
Vào https://github.com/signup, đăng ký bằng email (miễn phí).

## Bước 2 — Tạo repository (kho chứa code)
1. Sau khi đăng nhập, bấm dấu **+** góc trên phải → **New repository**.
2. Đặt tên, ví dụ: `luyen-thi-ly`.
3. Chọn **Public** (để bạn bè xem được).
4. Bấm **Create repository**.

## Bước 3 — Tải file lên
1. Trong trang repo vừa tạo, bấm **Add file → Upload files**.
2. Kéo cả 4 file: `index.html`, `style.css`, `data.js`, `app.js` vào khung upload.
3. Bấm **Commit changes** ở dưới cùng.

## Bước 4 — Bật GitHub Pages (biến thành địa chỉ web thật)
1. Vào tab **Settings** của repo → mục **Pages** (menu bên trái).
2. Ở **Branch**, chọn `main` (hoặc `master`) → thư mục `/ (root)` → **Save**.
3. Đợi khoảng 1 phút, trang sẽ load lại và hiện dòng chữ xanh:
   `Your site is live at https://<tên-tài-khoản>.github.io/luyen-thi-ly/`
4. Copy link đó — gửi cho bạn bè là họ mở được luôn, trên điện thoại hay máy tính đều được.

## Cập nhật đề mới sau này
Mỗi khi mình (Claude) soạn thêm chuyên đề mới, mình sẽ gửi bạn 1 file `.json`.
Cách nạp vào web đã có sẵn 2 lựa chọn:
- **Nhanh, riêng máy bạn:** mở web → bấm "Nạp đề mới" ở trang chủ → chọn file `.json` đó. Chỉ hiện trên máy/trình duyệt bạn vừa nạp.
- **Vĩnh viễn, ai cũng thấy:** nhắn mình dán nội dung câu hỏi thẳng vào `data.js`, rồi bạn upload đè lại đúng như Bước 3 (Add file → Upload files → chọn `data.js` mới → Commit).

## Lưu ý quan trọng về dữ liệu
- Điểm số, lịch sử làm bài, XP leo hạng được lưu **trong trình duyệt của từng người** (localStorage) — không đồng bộ giữa các thiết bị, không ai nhìn thấy điểm của ai.
- Muốn làm bài trên cả điện thoại lẫn máy tính và thấy chung 1 lịch sử → cần thêm một dịch vụ đồng bộ (bước nâng cấp sau, không bắt buộc).

## Nếu trang bị lỗi sau khi đưa lên
Gửi mình xem ảnh chụp lỗi hoặc mô tả — vì toàn bộ code đã được kiểm thử bằng trình duyệt thật trước khi giao, nhiều khả năng chỉ là bước upload thiếu file hoặc chưa bật đúng Pages ở Bước 4.
