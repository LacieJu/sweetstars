SWEETSTARS — HƯỚNG DẪN TRIỂN KHAI
1. Giải nén. Mở index.html để xem dữ liệu mẫu. Để chạy online hãy dùng VS Code Live Server hoặc GitHub Pages.
2. Tạo project riêng tại https://supabase.com/dashboard (khuyến nghị không dùng chung project tranh bá).
3. SQL Editor > New query > dán toàn bộ setup.sql > Run một lần.
4. Authentication > Users > Add user > Create new user; nhập email và mật khẩu mạnh, xác nhận email nếu có tùy chọn. Sao chép UUID của user.
5. SQL Editor > New query > chạy: insert into public.ss_admins(user_id) values ('UUID-CUA-ADMIN'); (thay UUID thật). Tắt đăng ký công khai trong Auth settings nếu không cần.
6. Project URL và Publishable key lấy từ Connect hoặc Settings > API Keys; điền config.js. Không dùng secret/service_role key.
7. Tạo public repository sweetstars tại GitHub. Upload các file trong thư mục SweetStars (không upload nguyên thư mục lồng); giữ index.html ở root. setup.sql và README.txt không cần đưa lên hosting. Settings > Pages > Deploy from a branch > main > /(root) > Save.
8. Mở URL GitHub Pages được hiển thị; admin tại cùng URL + /admin.html. Đăng nhập, chỉnh nội dung, bấm Lưu & công bố. Ảnh tải lên Storage (tối đa 5 MB/ảnh); lưu bút duyệt riêng. Chỉ đăng ảnh có quyền công khai.
9. Kiểm thử: mở cửa sổ ẩn danh, gửi lời nhắn, xác nhận chưa xuất hiện; admin duyệt; tải lại trang công khai, xác nhận xuất hiện. Sửa thông báo rồi kiểm tra từ cửa sổ khác. Kiểm tra người không có quyền không thể sửa nội dung.
Lưu ý: dữ liệu mẫu không phải dữ liệu thật. Chưa kiểm thử với Supabase thật. Sổ lưu bút công khai chưa có CAPTCHA/rate limit; cần bổ sung trước khi quảng bá rộng. Ảnh công khai; xóa mục không xóa file trong Storage. Video chưa hỗ trợ tải trực tiếp. Chỉ một admin chỉnh nội dung tại một thời điểm để tránh ghi đè. Sao lưu ss_content thường xuyên. Nếu thêm admin khác, lặp bước 4–5.
