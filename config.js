window.CONFIG = {
  // {} = máy chủ signaling công cộng miễn phí của PeerJS (không cam kết hoạt động).
  // Tự chạy: { host:'ten-mien.com', port:443, path:'/', secure:true }. null = tắt.
  peer: {},
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
  // Địa chỉ backend trả về JSON iceServers có TURN với mật khẩu TẠM THỜI (tùy chọn).
  iceUrl: ''
};
