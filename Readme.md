# 🧀 CheeseTalk - Modern Blogging Platform

A full-stack modern blogging platform built with the MERN stack (MongoDB, Express.js, React, Node.js). Write, share, and discover amazing stories with a beautiful, responsive interface.

## 🌐 Live Demo

**[🚀 Visit CheeseTalk →](https://blog-web-black-nine.vercel.app)**

![CheeseTalk Preview](image.png)

---

## ✨ Features

### 📝 Blog Editor
- **Rich Text Editor** - Powered by Editor.js with support for:
  - Headers & paragraphs
  - Lists (ordered & unordered)
  - Code blocks with syntax highlighting
  - Inline code
  - Blockquotes
  - Image uploads
  - Embedded content
- **Auto-save drafts** - Never lose your work
- **Cover image upload** - Beautiful banner images for your posts

### 🔐 Authentication
- **Email & Password** - Secure traditional authentication
- **Google Sign-In** - One-click authentication with Google
- **JWT Tokens** - Secure session management

### 🏠 Home Page
- **Latest blogs** - Fresh content from all users
- **Trending blogs** - Most popular posts by engagement
- **Tag filtering** - Discover content by topics
- **Infinite scroll** - Seamless content loading

### 🔍 Search
- **Blog search** - Find articles by title
- **User search** - Discover writers and creators
- **Tag search** - Explore content by categories

### 👤 User Profiles
- **Personal profile page** - Showcase your work
- **Profile customization** - Avatar, bio, and social links
- **Post statistics** - Track your posts and reads
- **Social links** - Connect YouTube, Instagram, Twitter, GitHub, Facebook, Website

### 💬 Interaction System
- **Like blogs** - Show appreciation for great content
- **Comments** - Engage with authors
- **Nested replies** - Threaded discussions
- **Real-time updates** - Instant notification of interactions

### 🔔 Notifications
- **Like notifications** - Know when someone likes your post
- **Comment notifications** - Stay updated on discussions
- **Reply notifications** - Never miss a response
- **Filter by type** - View all, likes, comments, or replies

### 📊 Dashboard
- **Manage blogs** - Edit, delete, or unpublish posts
- **View drafts** - Continue working on unfinished posts
- **Blog analytics** - See likes, comments, and reads
- **Quick actions** - Easy access to common tasks

### ⚙️ Settings
- **Edit profile** - Update your information anytime
- **Change password** - Secure account management
- **Social links** - Connect your other platforms

### 🎨 Design
- **Modern UI** - Clean and beautiful interface
- **Responsive** - Works perfectly on all devices
- **Smooth animations** - Fade-in page transitions
- **Warm theme** - Orange & yellow accent colors

---

## 🚀 How to Use

### For Readers

1. **Browse Home** - Discover latest and trending blogs on the homepage
2. **Search** - Use the search bar to find specific topics or authors
3. **Filter by Tags** - Click on tags to explore similar content
4. **Read** - Click any blog card to read the full article
5. **Interact** - Like and comment on posts you enjoy (requires login)

### For Writers

1. **Sign Up** - Create an account with email or Google
2. **Write** - Click "Write" button in the navbar to open editor
3. **Add Content** - Use the rich editor to craft your story
   - Click `+` to add blocks (headers, lists, code, images)
   - Type directly for paragraphs
4. **Upload Banner** - Click the banner area to add a cover image
5. **Publish** - Click "Publish", add tags & description, then submit
6. **Manage** - Use Dashboard to edit or delete your posts

### Dashboard Guide

| Section | Description |
|---------|-------------|
| **Blogs** | View and manage all your published posts |
| **Drafts** | Continue working on unpublished posts |
| **Notifications** | See all interactions on your content |
| **Edit Profile** | Update your bio, avatar, and links |
| **Change Password** | Update your account password |

---

## 🛠️ Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| React 18 | UI library |
| Vite | Build tool & dev server |
| React Router v6 | Client-side routing |
| Axios | HTTP client |
| Editor.js | Rich text editor |
| Tailwind CSS | Utility-first styling |
| React Hot Toast | Toast notifications |
| Framer Motion | Page animations |

### Backend
| Technology | Purpose |
|------------|---------|
| Node.js | JavaScript runtime |
| Express.js | Web framework |
| MongoDB | NoSQL database |
| Mongoose | MongoDB ODM |
| JWT | Authentication tokens |
| Firebase Admin | Google OAuth |
| Cloudinary | Image hosting |
| Multer | File upload handling |

---

## 📦 Installation

### Prerequisites
- Node.js 18+
- MongoDB database (local or Atlas)
- Cloudinary account
- Firebase project (for Google auth)

### Quick Start

1. **Clone the repository**
```bash
git clone https://github.com/yourusername/mern-blogging-website.git
cd mern-blogging-website
```

2. **Install dependencies**
```bash
# Backend
cd server
npm install

# Frontend
cd "../blogging website - frontend"
npm install
```

3. **Configure Environment Variables**

Create `.env` in `/server`:
```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_super_secret_jwt_key
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_cloudinary_key
CLOUDINARY_API_SECRET=your_cloudinary_secret
```

Create `.env` in `/blogging website - frontend`:
```env
VITE_SERVER_DOMAIN=http://localhost:3000
```

4. **Start the servers**
```bash
# Terminal 1 - Backend (from /server)
npm run dev

# Terminal 2 - Frontend (from /blogging website - frontend)
npm run dev
```

5. **Open in browser**
```
http://localhost:5173
```

---

## 📁 Project Structure

```
mern-blogging-website/
│
├── 📂 server/                      # Backend API
│   ├── 📂 controllers/             # Route handlers
│   │   ├── authController.js       # Auth logic
│   │   ├── blogController.js       # Blog CRUD
│   │   └── uploadController.js     # File uploads
│   ├── 📂 middlewares/             # Express middlewares
│   │   ├── auth.middleware.js      # JWT verification
│   │   └── multer.middleware.js    # File handling
│   ├── 📂 routes/                  # API routes
│   ├── 📂 Schema/                  # MongoDB models
│   │   ├── Blog.js
│   │   ├── User.js
│   │   ├── Comment.js
│   │   └── Notification.js
│   ├── 📂 utils/                   # Helper functions
│   └── server.js                   # Entry point
│
└── 📂 blogging website - frontend/ # React frontend
    ├── 📂 src/
    │   ├── 📂 components/          # Reusable components
    │   │   ├── navbar.component.jsx
    │   │   ├── blog-editor.component.jsx
    │   │   ├── blog-post.component.jsx
    │   │   ├── comments.component.jsx
    │   │   └── ...
    │   ├── 📂 pages/               # Page components
    │   │   ├── home.page.jsx
    │   │   ├── blog.page.jsx
    │   │   ├── editor.pages.jsx
    │   │   ├── profile.page.jsx
    │   │   └── ...
    │   ├── 📂 common/              # Utilities
    │   ├── App.jsx                 # Root component
    │   └── index.css               # Global styles
    └── index.html
```

---

## 🔗 API Reference

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/signup` | Register new user |
| `POST` | `/api/signin` | Login user |
| `POST` | `/api/google-auth` | Google OAuth |
| `POST` | `/api/change-password` | Update password |

### Blogs
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/create-blog` | Create/update blog |
| `GET` | `/api/latest-blogs` | Get latest blogs |
| `GET` | `/api/trending-blogs` | Get trending blogs |
| `GET` | `/api/search-blogs` | Search blogs |
| `GET` | `/api/blog/:blog_id` | Get single blog |
| `POST` | `/api/delete-blog` | Delete blog |

### Users
| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/get-profile/:username` | Get user profile |
| `POST` | `/api/search-users` | Search users |
| `POST` | `/api/update-profile` | Update profile |

### Interactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/like-blog` | Like/unlike blog |
| `POST` | `/api/add-comment` | Add comment |
| `POST` | `/api/get-blog-comments` | Get comments |
| `GET` | `/api/notifications` | Get notifications |

---

## 📸 Screenshots

### 🏠 Homepage
> Discover trending articles, explore popular topics, and find the latest stories

![Homepage](image.png)

### 🔍 Search & Discovery
> Find blogs and users instantly with powerful search functionality

![Search Results](image-1.png)

### 📖 Blog Reading Experience
> Clean, distraction-free reading with beautiful typography

![Blog Post](image-2.png)

### 💬 Comments & Discussions
> Engage with authors through nested comments and replies

![Comments Section](image-3.png)

### 🔐 Authentication
> Beautiful sign-in experience with email and Google authentication

![Sign In](image-4.png)

### 👤 User Profiles
> Showcase your work with personalized profile pages

![User Profile](image-5.png)

### 📊 Dashboard
> Manage all your blogs, drafts, and settings in one place

![Dashboard](image-6.png)

---

## 🎯 Roadmap

- [ ] 🌙 Dark mode toggle
- [ ] 🔖 Bookmark/save posts
- [ ] 👥 Follow system
- [ ] 📧 Email notifications
- [ ] ⏱️ Reading time estimate
- [ ] 📚 Blog series/collections
- [ ] 🔍 Advanced search filters
- [ ] 📱 PWA support

---

## 🤝 Contributing

Contributions are welcome! Here's how you can help:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- Design inspiration from Medium & Hashnode
- Icons from [Flaticon](https://www.flaticon.com)
- Fonts: Gelasio & Inter from Google Fonts

---

<p align="center">
  <b>Made with ❤️ by <a href="https://www.linkedin.com/in/adarsh1278/">Adarsh</a></b>
</p>

<p align="center">
  <a href="https://blog-web-black-nine.vercel.app">🌐 Live Demo</a> •
  <a href="#-features">✨ Features</a> •
  <a href="#-how-to-use">🚀 How to Use</a> •
  <a href="#-installation">📦 Installation</a>
</p>