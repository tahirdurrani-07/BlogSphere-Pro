# 🚀 BlogSphere Pro

A modern **Full-Stack MERN Blogging Platform** built with **React.js, Vite, Node.js, Express.js, MongoDB Atlas, JWT Authentication, and Cloudinary**.

Developed as part of a **Full Stack Web Development Internship** to demonstrate modern web development practices, secure authentication, RESTful APIs, role-based authorization, and responsive user experience.

> 🚧 **Project Status:** Under Active Development

---

# ✨ Features

## 🔐 Authentication

- User Registration
- Secure Login
- JWT Authentication
- Logout
- Protected Routes
- Update Profile
- Change Password
- Password Encryption using bcrypt

---

## 📝 Blog Management

- Create Blog Posts
- Update Posts
- Delete Posts
- View All Posts
- View Single Post
- My Posts
- Draft & Published Posts
- Category Support
- Tag Support
- View Counter

---

## ❤️ User Interaction

- Like / Unlike Posts
- Bookmark Posts
- Add Comments
- Update Comments
- Delete Comments
- View Comments

---

## 🔍 Search & Discovery

- Search Posts
- Trending Posts
- Category Filtering
- Tag Filtering

---

## ☁️ Media Upload

- Cloudinary Image Upload
- Secure Image Validation
- Multer File Upload
- Image Optimization

---

## 🔒 Security

- JWT Authentication
- Protected Routes
- Role-Based Authorization (RBAC)
- Request Validation
- Centralized Error Handling
- MongoDB Injection Protection
- Helmet Security Headers
- Secure Password Hashing

---

# 🛠 Tech Stack

## Frontend

- React.js
- Vite
- Tailwind CSS
- React Router DOM
- Axios

## Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- JWT
- bcrypt
- Multer
- Cloudinary

## API Testing

- Postman

## Version Control

- Git
- GitHub

---

# 📂 Project Structure

```text
BlogSphere-Pro/
│
├── client/
│
├── server/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── services/
│   ├── uploads/
│   ├── utils/
│   ├── validators/
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── package.json
├── .gitignore
└── README.md
```

---

# ⚙️ Installation

## 1️⃣ Clone Repository

```bash
git clone https://github.com/your-username/BlogSphere-Pro.git
```

---

## 2️⃣ Install Dependencies

### Backend

```bash
cd server
npm install
```

### Frontend

```bash
cd client
npm install
```

---

## 3️⃣ Configure Environment Variables

Create a `.env` file inside the **server** folder.

```env
PORT=5000

MONGO_URI=your_mongodb_connection_string

JWT_SECRET=your_secret_key
JWT_EXPIRE=7d

CLIENT_URL=http://localhost:5173

CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 4️⃣ Run Backend

```bash
cd server
npm run dev
```

---

## 5️⃣ Run Frontend

```bash
cd client
npm run dev
```

---

Backend runs on

```text
http://localhost:5000
```

Frontend runs on

```text
http://localhost:5173
```

---

# 📬 API Endpoints

## Authentication

```http
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
```

---

## Users

```http
GET    /api/users/profile
PUT    /api/users/profile
PUT    /api/users/change-password
GET    /api/users/bookmarks
GET    /api/users/dashboard
```

---

## Posts

```http
GET     /api/posts
POST    /api/posts
GET     /api/posts/:id
PUT     /api/posts/:id
DELETE  /api/posts/:id
```

---

## Comments

```http
GET     /api/posts/:id/comments
POST    /api/posts/:id/comments
PUT     /api/comments/:id
DELETE  /api/comments/:id
```

---

## Other Features

```http
PUT     /api/posts/:id/like
PUT     /api/posts/:id/bookmark
PATCH   /api/posts/:id/views

GET     /api/posts/search
GET     /api/posts/trending
GET     /api/posts/category/:category
GET     /api/posts/tag/:tag
GET     /api/posts/my-posts
```

---

# 🧪 API Testing

All REST APIs have been tested successfully using **Postman**.

### Tested Modules

- Authentication
- Users
- Posts
- Comments
- Likes
- Bookmarks
- Search
- Categories
- Tags
- Trending
- Views

---

# 📸 Project Preview

🚧 Screenshots will be added in future updates.

---

# 🚀 Upcoming Features

- Email Verification
- Forgot Password
- Rich Text Editor
- Admin Dashboard
- Notifications
- Reading History
- Performance Optimization
- Advanced Search
- Analytics Dashboard

---

# 🎯 Learning Objectives

This project demonstrates practical implementation of:

- Full-Stack MERN Development
- RESTful API Design
- JWT Authentication
- CRUD Operations
- MongoDB Relationships
- Secure Backend Development
- Cloud Image Storage
- Role-Based Authorization
- Responsive UI Development

---

# 👨‍💻 Developer

**Tahir Ullah Khan**

Computer Science Student — UET Mardan

Full Stack MERN Developer

---

# ⭐ Support

If you like this project, consider giving it a **Star ⭐** on GitHub.

---

# 📄 License

This project is developed for educational and internship purposes.