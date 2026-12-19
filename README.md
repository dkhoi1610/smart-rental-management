# NhàTrọPro — Ứng dụng Web Quản lý Nhà trọ Thông minh

Đề tài môn Lập trình Web: **Xây dựng ứng dụng web quản lý nhà trọ** tích hợp đầy đủ **14 phân hệ nghiệp vụ**, **7 chức năng nâng cao**, và **5 tính năng Trí tuệ nhân tạo (AI)**.

## 1. Hướng dẫn cài đặt & chạy ứng dụng

Ứng dụng được xây dựng bằng HTML5, CSS3 và JavaScript thuần (Zero-dependency, lưu trữ dữ liệu qua `localStorage`), không cần cài đặt server hay build tools phức tạp:

1. Tải hoặc clone mã nguồn về máy.
2. Mở trực tiếp file `index.html` bằng trình duyệt bất kỳ (Chrome, Edge, Firefox, Safari).
3. Hoặc chạy qua Live Server / `npx serve .` để truy cập qua HTTP.

## 2. Tài khoản Demo theo Phân quyền

| Vai trò | Tên đăng nhập | Mật khẩu | Quyền hạn |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin` | `123` | Toàn quyền hệ thống + Quản lý tài khoản & phân quyền |
| **Chủ nhà trọ** | `chutro` | `123` | Quản lý khu trọ, phòng, hợp đồng, điện nước, hóa đơn, thu chi, AI |
| **Người thuê trọ** | `nguoithue` | `123` | Xem phòng, hợp đồng, điện nước, hóa đơn, báo sự cố, thông báo |

## 3. Cấu trúc thư mục

- `index.html`: Giao diện chính (Đăng nhập/Đăng ký/Khôi phục MK, Cổng tìm phòng công khai, Dashboard & 14 phân hệ).
- `styles.css`: Thiết kế giao diện hiện đại, responsive tự động cho điện thoại và hỗ trợ in/xuất PDF (`@media print`).
- `data.js`: Bộ dữ liệu mẫu đầy đủ (Khu trọ, Phòng trọ, Hợp đồng sắp hết hạn, Điện nước tăng >30%, Thu chi 6 tháng, Sự cố, Tài sản...).
- `app.js`: Xử lý toàn bộ nghiệp vụ 14 phân hệ, phân quyền RBAC, biểu đồ SVG, xuất Excel/PDF và 5 tính năng AI.
- `ERD.md`: Tài liệu thiết kế cơ sở dữ liệu và sơ đồ thực thể – liên kết (ERD).
