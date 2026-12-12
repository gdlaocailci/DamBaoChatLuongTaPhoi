# DamBaoChatLuongTaPhoi

Phần mềm tự đánh giá chất lượng giáo dục và quản lý hồ sơ công nhận trường đạt chuẩn quốc gia theo **Thông tư số 57/2026/TT-BGDĐT** (cấp tiểu học và THCS).

## Cấu trúc

| Tệp | Vai trò |
|---|---|
| `index.html`, `style.css`, `app.js`, `api.js` | Giao diện web (chạy trên GitHub Pages hoặc máy chủ tĩnh) |
| `ketnoi.js` | Cấu hình: Google Client ID, URL Web App. Không ghi mật khẩu, mã PIN, danh sách email (kho công khai) |
| `danh_muc_tt57.json` | 15 tiêu chí Phụ lục II (chép nguyên văn), minh chứng gợi ý, dữ liệu định lượng chính, yêu cầu thành phần |
| `apps-script/` | Mã máy chủ Google Apps Script gắn với tệp Google Sheets của nhà trường |
| `tests/kiem_thu_quy_tac.js` | Kiểm thử quy tắc kết luận, cấp mã minh chứng, rà soát, tổng hợp số liệu (`node tests/kiem_thu_quy_tac.js`) |

## Triển khai

1. Bằng tài khoản Google của nhà trường, tạo bảng tính mới; mở Tiện ích mở rộng > Apps Script; tạo 4 tệp `Code.gs`, `Api.gs`, `DanhMuc.gs`, `Sidebar.html` với nội dung trong thư mục `apps-script/`.
2. Tải lại bảng tính, chọn trình đơn **Kiểm định TT57 > Cài đặt lần đầu**. Điền trang `CAU_HINH` (tên trường, ID sổ điện tử, `GOOGLE_CLIENT_ID`), trang `PHAN_QUYEN` (email, vai trò, tiêu chí phân công). Chọn **Khai báo năm học** cho năm hiện hành và các năm học trước cần nhập bổ sung.
3. Trong Apps Script: Triển khai > Tùy chọn triển khai mới > Ứng dụng web; Thực thi với tư cách: Tôi; Ai có quyền truy cập: Bất kỳ ai. Sao chép URL `/exec` vào `WEB_APP_URL` trong `ketnoi.js`.
4. Trong Google Cloud Console, thêm địa chỉ trang web (ví dụ `https://gdlaocailci.github.io`) vào "Authorized JavaScript origins" của OAuth Client ID.

Máy chủ xác thực từng yêu cầu bằng ID token Google và phân quyền theo trang `PHAN_QUYEN`; chỉ đọc sổ điện tử của nhà trường, không ghi.
