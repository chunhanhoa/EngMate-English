# EngMate – Nền tảng học Tiếng Anh thông minh

Chờ xíu xiu cho trang load nha | Bạn có thể truy cập dự án tại đây nè: [EngMate](https://engmate-english.onrender.com)

### Giới thiệu
**EngMate** là một ứng dụng web học tiếng Anh hiện đại, được thiết kế để giúp người dùng cải thiện kỹ năng ngôn ngữ thông qua lộ trình cá nhân hóa, hệ thống từ vựng phong phú và các bài kiểm tra đánh giá năng lực tích hợp AI.

## Tính năng chính

###  Học tập & Rèn luyện
*   **Hệ thống Từ vựng (Vocabulary):** Học từ vựng theo chủ đề (Động vật, Đồ ăn, Công việc, Công nghệ...) với hình ảnh minh họa và âm thanh phát âm chuẩn.
*   **Ngữ pháp hệ thống (Grammar):** Các bài học ngữ pháp được phân loại theo trình độ (A1, A2, B1, B2, C1, C2) giúp người học dễ dàng theo dõi.
*   **Kiểm tra trực tuyến (Tests):** Hệ thống bài kiểm tra đa dạng (Grammar, Vocabulary, Reading) với tính năng tính điểm và thời gian làm bài real-time.
*   **Dịch thông minh (Smart Translate):** Tích hợp công cụ dịch và giải thích ngữ cảnh giúp hiểu sâu hơn về cấu trúc câu.

###  Theo dõi tiến độ
*   **Kết quả chi tiết:** Xem lại lịch sử làm bài, các câu đúng/sai và lời giải chi tiết.
*   **Thống kê học tập:** Theo dõi số lượng từ vựng đã học, bài test đã hoàn thành và điểm số trung bình qua biểu đồ trực quan.
*   **Hồ sơ cá nhân:** Quản lý thông tin, MSSV, cập nhật ảnh đại diện và trình độ hiện tại.

###  Bảo mật & Xác thực
*   **Đăng nhập đa phương thức:** Hỗ trợ đăng nhập truyền thống và đăng nhập nhanh qua **Google OAuth**.
*   **Quản lý phiên:** Sử dụng JWT và Session để đảm bảo an toàn thông tin người dùng.

## Công nghệ sử dụng
*   **Backend:** Node.js, Express.js
*   **Database:** MongoDB (Mongoose)
*   **Frontend:** HTML5, Vanilla CSS, JavaScript (ES6+), Bootstrap 5
*   **Authentication:** Passport.js (Google Strategy), JWT
*   **Deployment:** Render.com

## Triển khai (Deploy)
Dự án được cấu hình tối ưu để triển khai lên **Render.com**. Các biến môi trường (Environment Variables) cần thiết:
*   `MONGO_URI`: Chuỗi kết nối MongoDB Atlas.
*   `JWT_SECRET`: Mã bí mật để ký Token.
*   `GOOGLE_CLIENT_ID`: ID từ Google Cloud Console.
*   `GOOGLE_CLIENT_SECRET`: Secret từ Google Cloud Console.
*   `SESSION_SECRET`: Chuỗi bảo mật phiên làm việc.
*   `FRONTEND_URL`: URL của trang web sau khi deploy (VD: `https://engmate-english.onrender.com`).

### Tác giả
Chu Nhân Hòa | Nguyễn Thanh Hoàng | Nguyễn Khắc Huy | Ngô Trí Anh Vũ