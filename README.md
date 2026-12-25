# Smart Transfer

Chuyển tệp trực tiếp giữa hai thiết bị bằng WebRTC. GitHub Pages chỉ chứa giao diện; việc ghép nối do máy chủ signaling PeerJS đảm nhận.

## Triển khai GitHub Pages
1. Tạo repository mới (Public) trên GitHub.
2. Add file → Upload files, kéo toàn bộ **nội dung bên trong** thư mục `smart-transfer` (giữ thư mục `css`, `js`).
3. Settings → Pages → Deploy from a branch → `main` → `/ (root)` → Save.
4. Đợi vài phút, mở liên kết `https://<tên>.github.io/<repo>/`. Bật "Enforce HTTPS" nếu có (camera bắt buộc HTTPS).

## Cách dùng
Máy cũ: Gửi → chọn tệp → Tạo mã. Máy mới: Nhận → quét QR hoặc nhập mã → máy cũ bấm đồng ý → chọn tệp → Nhận → Lưu.

## Backend (`js/config.js`)
- Mặc định dùng PeerJS Cloud miễn phí: không cần cài đặt, nhưng không cam kết ổn định.
- Tự chạy: `npx peer --port 9000` trên máy chủ có Node.js, đặt sau reverse proxy HTTPS, rồi sửa `peer: {host, port: 443, path: '/', secure: true}`.
- STUN chỉ giúp tìm đường. Mạng di động, mạng công ty có thể cần TURN (tự chạy coturn hoặc thuê, thường giới hạn băng thông/tính phí). Đặt `iceUrl` tới backend cấp mật khẩu tạm thời. Không ghi mật khẩu TURN cố định vào mã công khai.

## Lỗi thường gặp
- Không kết nối: kiểm tra mạng, thử cùng Wi-Fi, tắt VPN, hoặc cấu hình TURN.
- Camera không mở: cấp quyền trong trình duyệt; không dùng trình duyệt trong ứng dụng chat.
- Trang trắng/thiếu chức năng: kiểm tra đủ thư mục và truy cập được cdn.jsdelivr.net.

## Giới hạn
- Giữ cả hai trang mở và màn hình sáng. Không hỗ trợ tạm dừng/tiếp tục.
- Tệp nhận được giữ trong bộ nhớ trình duyệt trước khi lưu; tệp rất lớn (vài GB) có thể thất bại, nhất là trên iPhone. ZIP tốn thêm bộ nhớ.
- Mọi tệp được kiểm tra dung lượng; tệp đến 200 MB kiểm thêm SHA-256.
- Giới hạn 5 lần nhập sai/phút chỉ thực hiện phía trình duyệt, không chống được tấn công chủ ý; vì vậy máy gửi phải xác nhận thiết bị nhận.
- Chưa có: ngôn ngữ Nhật, Hàn, Trung; PWA; ảnh thu nhỏ/xem trước ở máy nhận; File System Access API.

## Kiểm thử
**Chưa kiểm thử trường hợp nào** (Android, iPhone, máy tính, khác mạng, tệp lớn, mất kết nối). Hãy thử với vài tệp nhỏ trước.
