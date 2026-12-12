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

## Danh mục lựa chọn minh chứng theo đặc thù đơn vị

- Mỗi tiêu chí trong `danh_muc_tt57.json` có trường `luaChonMinhChung`: tên minh chứng, các ý yêu cầu đáp ứng (1a = Mức 1 ý a), cấp, đặc thù đơn vị phù hợp, dạng minh chứng, nguồn.
- Nguồn "Thông tư" là gợi ý nguyên văn Phụ lục II; nguồn "Đề xuất" là minh chứng bổ sung để tham khảo, không phải quy định.
- Sửa danh mục ở `nguon/lua_chon_minh_chung.txt`, rồi chạy `python3 nguon/tao_lua_chon_mc.py`: công cụ kiểm tra gợi ý Thông tư khớp nguyên văn, mọi ý có ít nhất 2 lựa chọn và có lựa chọn dùng cho mọi đơn vị, rồi ghi vào `danh_muc_tt57.json`.
- Trên giao diện (tab Tiêu chí), đánh dấu đặc thù của trường để hiện thêm lựa chọn phù hợp; lựa chọn được lưu trên trình duyệt. Nút "Nộp theo mẫu này" điền sẵn biểu mẫu nộp; ý đáp ứng được ghi vào cột Ghi chú dạng `Đáp ứng ý 1.1: 1a 2b` để đánh dấu ý đã có minh chứng.
