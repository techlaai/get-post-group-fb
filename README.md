# 🔍 Facebook Group Scraper - Apify Controller

Công cụ giao diện web để quét dữ liệu từ các nhóm Facebook công khai thông qua dịch vụ [Apify](https://apify.com/).

![Demo Screenshot](https://via.placeholder.com/800x400?text=FB+Group+Scraper+Demo)

---

## 📋 Mục Lục

- [Tính Năng](#-tính-năng)
- [Yêu Cầu](#-yêu-cầu)
- [Cài Đặt](#-cài-đặt)
- [Hướng Dẫn Sử Dụng](#-hướng-dẫn-sử-dụng)
- [Cấu Trúc Thư Mục](#-cấu-trúc-thư-mục)
- [Lưu Ý](#-lưu-ý)

---

## ✨ Tính Năng

- ✅ Giao diện web trực quan, dễ sử dụng
- ✅ Quét bài viết từ nhiều nhóm Facebook cùng lúc
- ✅ Hỗ trợ nhiều chế độ quét (Sync, Async)
- ✅ Lọc theo thời gian, từ khóa, năm
- ✅ Hiển thị kết quả dạng Card hoặc JSON
- ✅ Lưu/Tải cấu hình để dùng lại
- ✅ Quản lý lịch sử quét từ thư mục local
- ✅ Tải xuống kết quả dưới dạng file JSON
- ✅ Giao diện tiếng Việt 100%

---

## 📦 Yêu Cầu

### Bắt buộc:
1. **Trình duyệt web hiện đại**: Chrome, Edge, Firefox (phiên bản mới nhất)
2. **Tài khoản Apify**: Đăng ký miễn phí tại [apify.com](https://apify.com/)
3. **API Token Apify**: Lấy từ trang [Settings > Integrations](https://console.apify.com/account/integrations)

### Tùy chọn (nếu muốn chạy qua server):
- Node.js v16+
- npm hoặc yarn

---

## 🚀 Cài Đặt

### Cách 1: Chạy trực tiếp (Đơn giản nhất)

Không cần cài đặt gì thêm!

1. **Tải về** hoặc clone thư mục dự án về máy.

2. **Mở file `index.html`** bằng trình duyệt:
   - Click đúp vào file `index.html`, hoặc
   - Kéo thả file vào cửa sổ trình duyệt

3. **Sẵn sàng sử dụng!**

---

### Cách 2: Chạy qua Local Server (Khuyến nghị)

Nếu bạn gặp lỗi CORS hoặc muốn trải nghiệm tốt hơn:

```bash
# 1. Cài đặt dependencies (chỉ cần chạy 1 lần)
npm install express cors

# 2. Chạy server
node server.js

# 3. Mở trình duyệt và truy cập
# http://localhost:3000
```

---

## 📖 Hướng Dẫn Sử Dụng

### Bước 1: Lấy API Token từ Apify

1. Đăng nhập vào [Apify Console](https://console.apify.com/)
2. Vào **Settings** → **Integrations**
3. Copy **Personal API Token** (bắt đầu bằng `apify_api_...`)

### Bước 2: Cấu hình và Quét

1. **Mở ứng dụng** (file `index.html` hoặc `http://localhost:3000`)

2. **Nhập Token**: Dán API Token vào ô "Mã Token Apify"

3. **Thêm Link Nhóm**:
   - Click "+ Thêm Link Nhóm"
   - Dán link nhóm Facebook công khai, ví dụ:
     ```
     https://www.facebook.com/groups/n8n.automation
     ```
   - Có thể thêm nhiều nhóm cùng lúc

4. **Tùy chỉnh (không bắt buộc)**:
   - **Chế độ chạy**: Mặc định là "Sync & Get Data"
   - **Số lượng bài**: Giới hạn số bài muốn lấy
   - **Sắp xếp**: Mới nhất, Hoạt động gần đây, Nổi bật
   - **Bộ lọc nâng cao**: Tìm theo từ khóa, năm, hoặc ngày

5. **Nhấn "🚀 Bắt Đầu Quét"**

6. **Chờ kết quả**: Thời gian phụ thuộc vào số lượng bài và tốc độ mạng

### Bước 3: Xem và Lưu Kết Quả

- **Xem dạng Card**: Hiển thị bài viết trực quan với ảnh, tên, nội dung
- **Xem dạng JSON**: Xem dữ liệu thô
- **Sao chép**: Click "📋 Sao Chép" để copy JSON
- **Tải xuống**: Click "💾 Tải Xuống" để lưu file JSON

### Bước 4: Quản Lý Lịch Sử

Để xem lại các lần quét trước:

1. Click biểu tượng **📂** ở thanh bên trái
2. Chọn thư mục `result/` (nơi bạn lưu các file JSON)
3. Các file sẽ hiển thị trong danh sách
4. Click vào file để xem lại nội dung

### Lưu/Tải Cấu Hình

- **💾 Lưu Cấu Hình**: Lưu Token, URL, các thiết lập thành file JSON
- **📤 Tải Cấu Hình**: Import file cấu hình đã lưu trước đó

---

## 📁 Cấu Trúc Thư Mục

```
get-post-group-fb/
├── index.html          # File giao diện chính
├── style.css           # CSS styling
├── script.js           # Logic JavaScript
├── server.js           # (Tùy chọn) Local server Node.js
├── README.md           # File hướng dẫn này
├── result/             # Thư mục lưu kết quả JSON
│   ├── fb_data_xxx.json
│   └── ...
└── OpenAPI 3.0.1 specification.txt  # Tài liệu API Apify
```

---

## ⚠️ Lưu Ý

### Giới hạn của Apify

- **Tài khoản miễn phí**: Có giới hạn số lần chạy và thời gian xử lý mỗi tháng
- **Nhóm công khai**: Chỉ quét được các nhóm **Public**, không quét được nhóm Private
- **Rate Limit**: Không nên chạy quá nhiều request liên tục

### Bảo mật

- **Không chia sẻ API Token** với người khác
- Token được lưu trong cấu hình dưới dạng plain text, hãy cẩn thận khi chia sẻ file config

### Trình duyệt

- Tính năng chọn thư mục (📂) chỉ hoạt động trên **Chrome, Edge** (Chromium-based browsers)
- Firefox có thể không hỗ trợ đầy đủ tính năng `webkitdirectory`

---

## 🛠️ Xử Lý Lỗi Thường Gặp

| Lỗi | Nguyên nhân | Giải pháp |
|-----|-------------|-----------|
| `401 Unauthorized` | Token sai hoặc hết hạn | Kiểm tra lại API Token |
| `400 Bad Request` | URL nhóm không hợp lệ | Kiểm tra link nhóm Facebook |
| `CORS Error` | Chạy file HTML trực tiếp | Sử dụng Local Server (Cách 2) |
| Không có kết quả | Nhóm là Private hoặc không có bài | Thử nhóm khác |

---

## 📞 Hỗ Trợ

Nếu gặp vấn đề, hãy kiểm tra:
1. API Token có đúng không
2. Link nhóm có phải nhóm công khai không
3. Kết nối internet có ổn định không

---

**Made with ❤️ for Facebook Data Scraping**
