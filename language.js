const TEXT = {
 title:['Chuyển dữ liệu dễ dàng','Move your data easily'],
 sub:['Chuyển ảnh, video, âm thanh và tệp giữa các thiết bị.','Send photos, videos, audio and files between devices.'],
 send:['Gửi dữ liệu','Send data'],recv:['Nhận dữ liệu','Receive data'],
 sendD:['Gửi dữ liệu từ thiết bị này sang thiết bị khác.','Send from this device to another.'],
 recvD:['Nhận dữ liệu từ thiết bị khác.','Receive from another device.'],
 feat:['✓ Kết nối nhanh ✓ Bảo vệ dữ liệu ✓ Không cần tài khoản ✓ Nhiều thiết bị','✓ Quick connect ✓ Protected data ✓ No account ✓ Cross-device'],
 privacy:['Quyền riêng tư: tệp truyền qua WebRTC được mã hóa, không lưu trên máy chủ. Máy chủ kết nối chỉ thấy thông tin mạng như địa chỉ IP. Trang chỉ đọc tệp bạn chọn, không thể lấy danh bạ, tin nhắn hay ứng dụng (hãy dùng công cụ chuyển dữ liệu của hệ điều hành). Không xóa tệp gốc.','Privacy: files travel over encrypted WebRTC and are not stored on a server. The connection server sees network details such as IP addresses. Only files you choose are read; contacts, messages and apps are out of reach (use your OS transfer tool). Originals are never deleted.'],
 drop:['Kéo thả tệp vào đây hoặc chọn từ thiết bị','Drop files here or choose from your device'],
 upload:['Tải lên','Add files'],folder:['Chọn thư mục','Choose folder'],remove:['Xóa mục đã chọn','Remove selected'],create:['Tạo mã kết nối','Create code'],
 waiting:['Chờ thiết bị nhận','Waiting for receiver'],scanOr:['Quét mã QR hoặc nhập mã kết nối trên thiết bị mới.','Scan the QR or enter the code on the new device.'],
 copy:['Sao chép mã','Copy code'],copied:['Đã sao chép','Copied'],regen:['Tạo lại mã','New code'],cancel:['Hủy phiên','Cancel session'],
 expires:['Mã còn hiệu lực','Code expires in'],allow:['Cho phép thiết bị này kết nối?','Allow this device to connect?'],
 scan:['Quét mã kết nối','Scan the code'],scanD:['Đặt mã QR của thiết bị gửi vào bên trong khung hình.','Place the sender’s QR inside the frame.'],
 openCam:['Mở camera','Open camera'],closeCam:['Đóng camera','Close camera'],flip:['Đổi camera','Switch camera'],or:['— hoặc —','— or —'],connect:['Kết nối','Connect'],
 selectAll:['Chọn tất cả','Select all'],unselect:['Bỏ chọn tất cả','Unselect all'],all:['Tất cả','All'],image:['Ảnh','Photos'],video:['Video','Videos'],audio:['Âm thanh','Audio'],doc:['Tài liệu','Documents'],
 get:['Nhận dữ liệu','Receive'],pickHint:['Hãy chọn ít nhất một tệp','Select at least one file'],
 files:['tệp','files'],from:['Đã kết nối với','Connected to'],left:['Còn lại','Remaining'],elapsed:['Đã dùng','Elapsed'],
 ok:['Chuyển dữ liệu thành công!','Transfer complete!'],partial:['Hoàn tất, có tệp lỗi','Finished with errors'],failed:['Lỗi','Failed'],
 save:['Lưu','Save'],zip:['Lưu tất cả (ZIP)','Save all (ZIP)'],retry:['Thử lại tệp lỗi','Retry failed'],more:['Chuyển thêm dữ liệu','Transfer more'],home:['Về trang chủ','Home'],
 eNone:['Chưa có dữ liệu được chọn.','No files selected.'],eCode:['Mã sai, đã hết hạn hoặc thiết bị gửi đã rời trang.','Wrong or expired code, or the sender left.'],
 eLock:['Sai quá nhiều lần. Vui lòng đợi 1 phút.','Too many attempts. Wait 1 minute.'],eExp:['Mã đã hết hạn. Hãy tạo lại.','Code expired. Create a new one.'],
 eNet:['Không thể kết nối. Kiểm tra mạng và thử lại (mạng khác nhau có thể cần TURN).','Cannot connect. Check the network and retry (different networks may need TURN).'],
 eLost:['Kết nối đã bị ngắt.','Connection lost.'],eCam:['Không mở được camera. Hãy cấp quyền camera trong cài đặt trình duyệt hoặc nhập mã.','Camera unavailable. Allow it in browser settings or enter the code.'],
 eBack:['Chưa kết nối dịch vụ (backend chưa cấu hình hoặc không tải được).','Service not connected (backend not configured or not loaded).'],
 eSave:['Không thể lưu. Có thể thiết bị không đủ bộ nhớ; hãy lưu từng tệp.','Cannot save. Memory may be low; save files one by one.'],
 sure:['Hủy phiên hiện tại?','Cancel the current session?']
};
let lang;
try { lang = localStorage.getItem('lang'); } catch {}
if (!['vi','en'].includes(lang)) lang = navigator.language.startsWith('en') ? 'en' : 'vi';
const L = k => TEXT[k]?.[lang === 'en' ? 1 : 0] ?? k;
function translate() {
  document.documentElement.lang = lang;
  document.querySelectorAll('[data-t]').forEach(e => e.textContent = L(e.dataset.t));
}
