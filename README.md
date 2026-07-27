<div align="center">

# ✨ Connectify

### The ultimate digital luxury social media platform

Real-time-style feeds &nbsp;•&nbsp; Stories &nbsp;•&nbsp; Reels &nbsp;•&nbsp; DMs &nbsp;•&nbsp; AI-powered everything

[![React](https://img.shields.io/badge/React-19-149eca?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Express](https://img.shields.io/badge/Express-4.21-000000?logo=express&logoColor=white)](https://expressjs.com/)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Gemini_API-AI_Powered-8e5cf0?logo=googlegemini&logoColor=white)](https://ai.google.dev/)

**[🌐 Live Demo](https://connectify.ai.studio)**

</div>

<br>

## 📖 About

Connectify is a full-stack, Instagram-style social media platform combining feeds, stories, reels, and direct messaging with a built-in **Gemini AI assistant** — all wrapped in a dark, glassmorphic "digital luxury" aesthetic.

Scaffolded and iterated on with **Google AI Studio**.

> ⚠️ **Data persistence:** the backend currently stores everything **in-memory**. Data resets on every server restart. See [Roadmap](#️-roadmap) for the plan to fix this.

<br>

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Demo Accounts](#-demo-accounts)
- [API Reference](#-api-reference)
- [Roadmap](#️-roadmap)
- [License](#-license)

<br>

## 🌟 Features

<table>
<tr>
<td width="50%" valign="top">

### 🔐 Authentication
- Email/password signup & login (bcrypt-hashed)
- JWT sessions, 7-day expiry
- Google OAuth login
- Protected routes via token middleware

### 📰 Feed & Content
- Home feed with likes & comments
- Stories bar · Reels view · Explore grid
- Create-post modal

### 💬 Messaging
- Conversations list with unread counts
- Send / delete / react to messages
- Typing-status indicator
- Per-conversation settings

</td>
<td width="50%" valign="top">

### 🤖 AI Assistant (Gemini)
- AI caption generator
- AI hashtag suggestions
- AI toxicity / spam detection
- AI-powered smart search
- Safe fallback replies if no API key is set

### 👥 Social Graph
- Follow / unfollow, follow requests
- Followers / following, remove follower
- Block, unblock, report
- Privacy settings & search

### 🛠️ Extras
- Notification drawer · Profile analytics
- Settings view · Admin dashboard (role-gated)
- Custom cursor & easter eggs

</td>
</tr>
</table>

<br>

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 19 · TypeScript |
| **Backend** | Express (via `server.ts`, Vite middleware in dev) |
| **Build** | Vite 6 |
| **Styling** | Tailwind CSS 4 |
| **Auth** | JWT (`jsonwebtoken`) + `bcryptjs` |
| **AI** | `@google/genai` (Gemini API) |
| **Icons / Animation** | lucide-react · motion (Framer Motion) · canvas-confetti |
| **Runtime** | tsx (dev) → esbuild bundle → Node (prod) |
| **Tooling** | Google AI Studio |

<br>

## 📁 Project Structure

```
connectify/
├── server.ts                      # Express entry — API routes, AI endpoints, serves the SPA
├── metadata.json                  # AI Studio app metadata
├── .env.example                   # Environment variable template
├── server/
│   ├── controllers/                # auth · posts · users · follow · messages
│   ├── routes/                     # Express routers
│   └── middleware/authMiddleware.ts
└── src/
    ├── App.tsx                     # Root component — navigation, modals, data fetching
    ├── types/index.ts
    ├── data/mockData.ts
    ├── context/                    # AuthContext · ThemeContext
    └── components/
        ├── auth/ · feed/ · explore/ · reels/
        ├── chat/ · profile/ · settings/ · admin/
        ├── modals/ · common/ · easter/
```

<br>

## 🚀 Getting Started

### Prerequisites
![Node.js](https://img.shields.io/badge/Node.js-18%2B-339933?logo=node.js&logoColor=white)

### 1. Clone & install
```bash
git clone https://github.com/afnan7671/connectify.git
cd connectify
npm install
```

### 2. Configure environment
```bash
cp .env.example .env.local
```

| Variable | Description |
|---|---|
| `GEMINI_API_KEY` | Your Gemini API key — powers all `/api/ai/*` routes. Falls back to safe defaults if unset. |
| `APP_URL` | Hosted URL of the app (auto-injected on Cloud Run/AI Studio). |
| `JWT_SECRET` | **Recommended.** Secret for signing session tokens — set your own in any real deployment. |

> 🔒 `.env.local` is already git-ignored. Never commit real API keys or secrets — only `.env.example` with placeholders.

### 3. Run in development
```bash
npm run dev
```
Opens at **http://localhost:3000**

### 4. Build for production
```bash
npm run build
npm run start
```

<br>

## 🔑 Demo Accounts

| Role | Email | Password |
|---|---|---|
| 👑 Admin | `alex@connectify.io` | `password123` |
| 🛡️ Moderator | `marcus@connectify.io` | `password123` |
| 👤 User | `sarah@connectify.io` | `password123` |

Or sign up a new account — new users get the `user` role by default.

<br>

## 🔌 API Reference

<details>
<summary><strong>Click to expand endpoint list</strong></summary>

<br>

| Method | Endpoint | Auth | Description |
|---|---|:---:|---|
| `POST` | `/api/auth/signup` | – | Register a new user |
| `POST` | `/api/auth/login` | – | Log in |
| `GET` | `/api/auth/me` | ✅ | Get current user |
| `GET` | `/api/posts` | – | Get feed posts |
| `POST` | `/api/posts` | ✅ | Create a post |
| `POST` | `/api/posts/:id/like` | ✅ | Toggle like |
| `GET` | `/api/users/:username` | – | Get public profile |
| `POST` | `/api/users/:targetUserId/follow` | ✅ | Follow a user |
| `GET` | `/api/messages/conversations` | ✅ | List conversations |
| `POST` | `/api/messages` | ✅ | Send a message |
| `POST` | `/api/ai/caption` | – | AI caption generator |
| `POST` | `/api/ai/hashtags` | – | AI hashtag suggestions |
| `POST` | `/api/ai/toxic-check` | – | AI toxicity/spam check |
| `POST` | `/api/ai/smart-search` | – | AI search summary + topics |
| `GET` | `/api/health` | – | Health check |

Protected routes need an `Authorization: Bearer <token>` header with the JWT from login/signup.

</details>

<br>

## 🗺️ Roadmap

- [ ] Replace in-memory storage with a persistent database
- [ ] Require a strong `JWT_SECRET` env var — remove the hardcoded fallback
- [ ] Rotate/remove demo account passwords for non-demo deployments
- [ ] Add real file/image upload storage
- [ ] WebSocket-based real-time messaging & typing indicators
- [ ] Rate limiting on auth and AI endpoints

<br>

## 📄 License

Add your preferred license here (e.g. MIT).

<br>

<div align="center">

Built with React, TypeScript, Express, Tailwind CSS, and Google Gemini — via Google AI Studio

</div>
