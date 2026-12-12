<div align="center">

# ✍️ Blog Platform with Comments

### A full-stack blogging platform where users register, publish posts and discuss them in comments.

![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)
![Express](https://img.shields.io/badge/Express-4.x-000000?logo=express)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-FB015B?logo=jsonwebtokens)
![REST](https://img.shields.io/badge/API-RESTful-orange)
![License](https://img.shields.io/badge/License-MIT-blue)

</div>

---

## 📑 Table of Contents
- [Overview](#-overview) · [Features](#-features) · [Tech Stack](#-tech-stack) · [Architecture](#-architecture)
- [Project Structure](#-project-structure) · [Getting Started](#-getting-started) · [Demo Accounts](#-demo-accounts)
- [API Reference](#-api-reference) · [Database Schema](#-database-schema) · [Permissions](#-permissions-matrix)
- [Security](#-security) · [Learning Outcomes](#-learning-outcomes) · [Roadmap](#-roadmap) · [Author](#-author)

## 🌟 Overview
This project is a complete **content-management style blogging platform**. Anyone can read posts; registered users can write, edit and delete their own posts, join the conversation through comments, and track their performance from a personal **author dashboard**.

> **Task goal:** Learn full-stack development with content management features and user interaction.

## ✨ Features

| Area | What you can do |
|---|---|
| 🔐 **Authentication** | Register, login, JWT sessions, hashed passwords |
| 📝 **Post management** | Create, edit and delete posts with tags |
| 💬 **Comments** | Comment on any post, delete your own (or comments on your posts) |
| 🔎 **Discovery** | Live search and tag filtering |
| 📊 **Author dashboard** | Bento-style stats, comments-per-post chart, latest comments, post table |
| 👁 **Engagement** | View counter and comment count on every post |
| 🛡️ **Moderation** | Admin role can remove any post or comment |
| 🎨 **UI** | Editorial "paper & ink" theme with bold outlines and hard shadows |

### 📊 Dashboard highlights
- Three colour-coded stat tiles: **Posts**, **Total views**, **Comments received**
- Pure CSS bar chart showing which posts spark the most discussion
- Feed of the latest comments on your posts, linked to the post
- One-click edit and delete from the post table

## 🧰 Tech Stack
| Layer | Technology |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JavaScript (hash-based single page app) |
| Backend | Node.js, Express.js (REST APIs) |
| Database | MongoDB with Mongoose ODM |
| Auth | JSON Web Tokens, bcryptjs |
| Tooling | dotenv, cors, Git & GitHub |

## 🏗️ Architecture
```mermaid
flowchart LR
  A[Browser<br/>HTML · CSS · JS] -->|REST + JWT| B[Express API]
  B --> C[Auth middleware]
  C --> D[(MongoDB)]
  B -->|serves| A
```

## 📂 Project Structure
```
├── server.js              # Entry point, middleware, static hosting
├── src/
│   ├── models.js          # User, Post, Comment schemas
│   ├── routes.js          # Auth, posts, comments, dashboard APIs
│   └── seed.js            # Demo users, posts and comments
├── public/
│   ├── index.html         # Feed, post view, editor (SPA)
│   ├── dashboard.html     # Author dashboard
│   ├── css/style.css
│   └── js/                # common.js, app.js, dashboard.js
├── .env.example
└── package.json
```

## 🚀 Getting Started
**Prerequisites:** Node.js 18+ and MongoDB (local or Atlas)

```bash
git clone https://github.com/kamali07official-jpg/<your-repo-name>.git
cd <your-repo-name>
npm install
cp .env.example .env     # edit values if needed
npm run seed             # optional demo data
npm start
```
Open **http://localhost:5000** · Dashboard: **/dashboard.html**

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection | `mongodb://127.0.0.1:27017/blog_platform` |
| `JWT_SECRET` | Token signing secret | long random string |

## 🔑 Demo Accounts
| Role | Email | Password |
|---|---|---|
| Author | `author@demo.com` | `Demo@123` |
| Reader | `reader@demo.com` | `Demo@123` |

## 📡 API Reference
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | – | Create account |
| POST | `/api/auth/login` | – | Login, returns JWT |
| GET | `/api/posts` | – | List posts (`?search=&tag=`) |
| GET | `/api/posts/:id` | – | Post with comments (+1 view) |
| POST | `/api/posts` | ✅ | Create post |
| PUT | `/api/posts/:id` | Owner/Admin | Edit post |
| DELETE | `/api/posts/:id` | Owner/Admin | Delete post and its comments |
| POST | `/api/posts/:id/comments` | ✅ | Add comment |
| DELETE | `/api/comments/:id` | Owner/Post owner/Admin | Delete comment |
| GET | `/api/dashboard` | ✅ | Author stats, posts, recent comments |

## 🗄️ Database Schema
```mermaid
erDiagram
  USER ||--o{ POST : writes
  USER ||--o{ COMMENT : posts
  POST ||--o{ COMMENT : has
  USER { string name string email string password string role }
  POST { string title string content array tags number views }
  COMMENT { string text }
```

## 🔒 Permissions Matrix
| Action | Guest | User | Admin |
|---|:--:|:--:|:--:|
| Read posts and comments | ✅ | ✅ | ✅ |
| Write a post / comment | ❌ | ✅ | ✅ |
| Edit or delete own post | ❌ | ✅ | ✅ |
| Delete comments on own post | ❌ | ✅ | ✅ |
| Delete anyone's post or comment | ❌ | ❌ | ✅ |

## 🛡️ Security
- Passwords hashed with **bcrypt**
- **JWT**-protected routes with ownership checks on the server
- All user text is **HTML-escaped** before rendering (XSS safe)
- Regex input is escaped in search to prevent ReDoS-style injection

## 🎓 Learning Outcomes
- Designing a REST API with authentication and authorization
- Modelling related data (users, posts, comments) in MongoDB
- Building a single page UI without a framework
- Implementing ownership-based permissions and an analytics dashboard

## 🔮 Roadmap
- Rich text / Markdown editor and cover images
- Likes and bookmarks, nested replies
- Pagination and email notifications

## 👩‍💻 Author

**Developed by Kamali Rathinamoorthi**

[![GitHub](https://img.shields.io/badge/GitHub-kamali07official--jpg-181717?logo=github)](https://github.com/kamali07official-jpg)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Kamali%20Rathinamoorthi-0A66C2?logo=linkedin)](https://www.linkedin.com/in/kamali-rathinamoorthi-040783440)

Built as part of a **Thiranex** Skill Development & Future Tech task.

---
<div align="center">⭐ Enjoyed this project? Give it a star!</div>
