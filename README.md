# 📝 Blog API - RESTful API with Authentication & Authorization

Một RESTful API đầy đủ tính năng cho hệ thống **Blog cá nhân**, xây dựng bằng **Node.js + Express + MongoDB**. Người dùng có thể đăng ký, đăng nhập, viết bài, sửa/xóa bài viết, upload ảnh, tìm kiếm và phân trang.

## ✨ Tính năng chính
- 🔐 **Authentication** bằng JWT (JSON Web Token)
- 🛡️ **Authorization** phân quyền User / Admin
- 📝 **CRUD** bài viết đầy đủ (Create, Read, Update, Delete)
- 📷 **Upload ảnh** bài viết bằng Multer
- 🔍 **Tìm kiếm** toàn văn (full-text search) theo title, content, tags
- 📄 **Phân trang** (pagination) cho danh sách bài viết
- ✅ **Validation** input bằng Joi
- 🚦 **Rate Limiting** chống spam API
- 🧱 **Cấu trúc 3 lớp** (Controller → Service → Model)

## 🏗️ Cấu trúc 3 lớp (3-Layer Architecture)

```
Request → Routes → Controllers → Services → Models → MongoDB
```

| Layer | Vai trò |
|---|---|
| **Routes / Controllers** | Xử lý HTTP request/response, điều hướng, gọi middleware (Auth, Upload) |
| **Services** | Logic nghiệp vụ lõi (validation, xử lý dữ liệu), độc lập với HTTP |
| **Models** | Tương tác trực tiếp với MongoDB thông qua Mongoose schema |

### Lợi ích:
- **Bảo trì dễ dàng:** Sửa business logic ở Service mà không ảnh hưởng Controller
- **Tái sử dụng:** Service có thể gọi từ nhiều nơi khác nhau
- **Test đơn giản:** Có thể test từng layer riêng biệt

## 📂 Cấu trúc dự án

```
blog-api/
├── src/
│   ├── config/
│   │   └── db.js                 # Kết nối MongoDB
│   ├── controllers/
│   │   ├── auth.controller.js    # Xử lý đăng ký, đăng nhập
│   │   └── post.controller.js    # Xử lý CRUD bài viết
│   ├── middlewares/
│   │   ├── auth.middleware.js    # JWT verify + phân quyền
│   │   ├── error.middleware.js   # Global error handler
│   │   └── upload.middleware.js  # Multer upload ảnh
│   ├── models/
│   │   ├── User.js               # Schema User (username, email, password, role)
│   │   └── Post.js               # Schema Post (title, content, author, tags, imageUrl)
│   ├── routes/
│   │   ├── index.js              # Mount tất cả routes
│   │   ├── auth.routes.js        # /api/auth/*
│   │   └── post.routes.js        # /api/posts/*
│   ├── services/
│   │   ├── auth.service.js       # Logic đăng ký, đăng nhập
│   │   └── post.service.js       # Logic CRUD, tìm kiếm, phân trang
│   ├── utils/
│   │   └── validation.js         # Joi validation schemas
│   ├── seed.js                   # Script tạo tài khoản admin
│   └── app.js                    # Entry point - khởi tạo Express server
├── public/uploads/                # Thư mục lưu ảnh upload
├── .env                           # Biến môi trường
├── .gitignore
├── package.json
├── Postman_collection.json        # Postman collection để test API
└── README.md
```

## ⚙️ Yêu cầu môi trường
- **Node.js** >= 16
- **MongoDB** đang chạy (Local hoặc MongoDB Atlas)

## 🚀 Cài đặt và Chạy

### 1. Clone repository
```bash
git clone https://github.com/<your-username>/blog-api.git
cd blog-api
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình biến môi trường
Tạo file `.env` ở thư mục gốc (hoặc chỉnh sửa file có sẵn):
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/blog-api
JWT_SECRET=super_secret_jwt_key_here
JWT_EXPIRE=7d
```

### 4. Tạo tài khoản Admin mặc định
```bash
node src/seed.js
```

### 5. Chạy server
```bash
# Môi trường phát triển (hot reload)
npm run dev

# Môi trường production
npm start
```

Server sẽ chạy tại: `http://localhost:5000`

## 👤 Tài khoản có sẵn

### Admin (tạo bằng `node src/seed.js`)
| Field | Value |
|---|---|
| Username | `admin` |
| Email | `admin@blog.com` |
| Password | `admin123` |
| Role | `admin` |

> **Lưu ý:** Admin có quyền xóa/sửa bài viết của **bất kỳ** người dùng nào. User thường chỉ sửa/xóa bài của chính mình.

---

## 📡 API Endpoints

### 🔐 Auth

#### `POST /api/auth/register` — Đăng ký tài khoản
**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "pandora",
    "email": "pandora@example.com",
    "password": "123456"
  }'
```
**Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```

---

#### `POST /api/auth/login` — Đăng nhập
**Request:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "pandora@example.com",
    "password": "123456"
  }'
```
**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6..."
}
```

---

### 📝 Posts

#### `GET /api/posts` — Lấy tất cả bài viết (có phân trang)
**Request:**
```bash
curl http://localhost:5000/api/posts?page=1&limit=10
```
**Response (200):**
```json
{
  "success": true,
  "posts": [
    {
      "_id": "64a...",
      "title": "Hello Node.js",
      "content": "Nội dung bài viết",
      "author": {
        "_id": "64a...",
        "username": "pandora",
        "email": "pandora@example.com"
      },
      "imageUrl": "no-photo.jpg",
      "tags": ["Node.js", "Express"],
      "createdAt": "2026-03-28T15:00:00.000Z",
      "updatedAt": "2026-03-28T15:00:00.000Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "pages": 1
  }
}
```

---

#### `GET /api/posts/:id` — Lấy chi tiết bài viết
**Request:**
```bash
curl http://localhost:5000/api/posts/64a1b2c3d4e5f6a7b8c9d0e1
```
**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e1",
    "title": "Hello Node.js",
    "content": "Nội dung bài viết",
    "author": {
      "_id": "64a...",
      "username": "pandora",
      "email": "pandora@example.com"
    },
    "imageUrl": "no-photo.jpg",
    "tags": ["Node.js", "Express"],
    "createdAt": "2026-03-28T15:00:00.000Z"
  }
}
```

---

#### `POST /api/posts` — Tạo bài viết mới ⚠️ *Yêu cầu Auth*
**Request (JSON):**
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Bài viết đầu tiên",
    "content": "Nội dung bài viết của tôi",
    "tags": ["Node.js", "Express"]
  }'
```
**Request (form-data với ảnh):**
```bash
curl -X POST http://localhost:5000/api/posts \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -F "title=Bài viết có ảnh" \
  -F "content=Nội dung bài viết" \
  -F "tags=Node.js, Express" \
  -F "image=@/path/to/image.jpg"
```
**Response (201):**
```json
{
  "success": true,
  "data": {
    "_id": "64a...",
    "title": "Bài viết đầu tiên",
    "content": "Nội dung bài viết của tôi",
    "author": "64a...",
    "imageUrl": "no-photo.jpg",
    "tags": ["Node.js", "Express"],
    "createdAt": "2026-03-28T15:00:00.000Z"
  }
}
```

---

#### `PUT /api/posts/:id` — Sửa bài viết ⚠️ *Chỉ chủ bài hoặc Admin*
**Request:**
```bash
curl -X PUT http://localhost:5000/api/posts/64a1b2c3d4e5f6a7b8c9d0e1 \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Tiêu đề đã sửa",
    "content": "Nội dung đã cập nhật",
    "tags": ["Updated"]
  }'
```
**Response (200):**
```json
{
  "success": true,
  "data": {
    "_id": "64a1b2c3d4e5f6a7b8c9d0e1",
    "title": "Tiêu đề đã sửa",
    "content": "Nội dung đã cập nhật",
    "tags": ["Updated"]
  }
}
```

---

#### `DELETE /api/posts/:id` — Xóa bài viết ⚠️ *Chỉ chủ bài hoặc Admin*
**Request:**
```bash
curl -X DELETE http://localhost:5000/api/posts/64a1b2c3d4e5f6a7b8c9d0e1 \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```
**Response (200):**
```json
{
  "success": true,
  "data": {}
}
```

---

#### `GET /api/posts/my-posts` — Lấy bài viết của tôi ⚠️ *Yêu cầu Auth*
**Request:**
```bash
curl http://localhost:5000/api/posts/my-posts \
  -H "Authorization: Bearer <YOUR_JWT_TOKEN>"
```
**Response (200):**
```json
{
  "success": true,
  "posts": [...],
  "pagination": { "page": 1, "limit": 10, "total": 2, "pages": 1 }
}
```

---

#### `GET /api/posts/search` — Tìm kiếm bài viết
**Request:**
```bash
# Tìm theo keyword
curl "http://localhost:5000/api/posts/search?q=Node"

# Tìm theo tag
curl "http://localhost:5000/api/posts/search?tag=Express"

# Kết hợp
curl "http://localhost:5000/api/posts/search?q=Node&tag=Express"
```
**Response (200):**
```json
{
  "success": true,
  "count": 2,
  "data": [
    {
      "_id": "64a...",
      "title": "Hello Node.js",
      "content": "...",
      "tags": ["Node.js", "Express"]
    }
  ]
}
```

---

## ❌ Error Responses

API trả về lỗi dưới dạng JSON thống nhất:

```json
{ "error": "Error message here" }
```

| Status Code | Ý nghĩa |
|---|---|
| `400` | Validation error / Bad request |
| `401` | Chưa đăng nhập / Token không hợp lệ |
| `403` | Không có quyền (không phải chủ bài / admin) |
| `404` | Không tìm thấy resource |
| `500` | Lỗi server |

---

## 🧪 Test bằng Postman
Import file `Postman_collection.json` vào Postman để test nhanh tất cả endpoints.

## 😓 Khó khăn gặp phải
- **Error Handling chung cho Mongoose & Joi:** Phải chuẩn hóa nhiều format lỗi (CastError, ValidationError, Joi error, duplicate key) vào chung một response format JSON `{ error: "message" }` thông qua global error middleware.
- **Routing Overlap (`/:id` và `/search`, `/my-posts`):** Express match route từ trên xuống, nên `/:id` phải đặt cuối cùng để tránh bị "nuốt" các route cụ thể như `/search` hay `/my-posts`.
- **Upload ảnh kết hợp JSON body:** Khi dùng `multer` (form-data) thì không đọc được JSON body bình thường, cần xử lý riêng hai trường hợp.

## 📦 Dependencies
| Package | Mô tả |
|---|---|
| `express` | Web framework |
| `mongoose` | MongoDB ODM |
| `jsonwebtoken` | Tạo và verify JWT token |
| `bcryptjs` | Hash password |
| `multer` | Upload file |
| `joi` | Validation input |
| `cors` | Cross-Origin Resource Sharing |
| `dotenv` | Biến môi trường |
| `express-rate-limit` | Chống spam API |
| `nodemon` | Hot reload khi phát triển |
