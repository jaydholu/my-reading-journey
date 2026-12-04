# My Reading Journey

> Your personal companion for tracking, rating, and organizing your reading life.

![Version](https://img.shields.io/badge/version-5.2.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Python](https://img.shields.io/badge/python-3.11+-blue)
![Node](https://img.shields.io/badge/node-18+-green)

---

## Overview

**My Reading Journey** is a full-stack web application that helps readers track every book they read, rate and review them, manage a wishlist, view reading statistics, and import/export their data. Built with a FastAPI backend and a React + Tailwind CSS frontend, it's designed to be fast, beautiful, and fully responsive on every device.

---

## Project Structure

```
my-reading-journey/
├── backend/                  # FastAPI Python backend
│   ├── app/
│   │   ├── api/routes/       # Auth, books, users, wishlist, data
│   │   ├── core/             # Config, database, security, email
│   │   ├── models/           # Pydantic models
│   │   ├── schemas/          # Request/response schemas
│   │   └── utils/            # File handlers, validators
│   ├── migrations/           # DB migration scripts
│   ├── main.py               # FastAPI app entry point
│   └── requirements.txt
│
├── frontend/                 # React + Vite frontend
│   ├── src/
│   │   ├── api/              # Axios API clients
│   │   ├── components/       # Reusable UI components
│   │   │   ├── books/        # BookCard, BookForm, StarRating, …
│   │   │   ├── common/       # Button, Input, Modal, SearchBar, Hero, …
│   │   │   └── data/         # ImportBooks, ExportBooks
│   │   ├── context/          # Auth & Theme context
│   │   ├── hooks/            # Custom React hooks (useBooks, …)
│   │   ├── layouts/          # RootLayout (Navbar + Footer)
│   │   ├── pages/            # Route-level page components
│   │   ├── router/           # React Router config
│   │   └── utils/            # Formatters, validators, constants
│   └── package.json
│
├── .gitignore
└── README.md
```

---

## Features

| Feature | Description |
|---|---|
| **Book Tracking** | Add, edit, and delete books with rich metadata (title, author, genre, ISBN, publisher, language, format, page count) |
| **Ratings & Reviews** | Half-star precision star ratings and personal review notes |
| **Favorites** | Mark books as favorites and browse them on a dedicated page |
| **Wishlist** | Manage books you plan to read — set priority (1–5), price, acquisition type, and notes |
| **Wishlist: Duplicate Detection** | Warns you when adding a book that already exists; lets you update the existing entry or add anyway (useful for different language editions) |
| **Wishlist: Find Duplicates** | Scan your entire wishlist and resolve duplicate entries in one place |
| **Statistics** | Books read, pages read, average rating, genre breakdown, monthly reading trends |
| **Search & Filter** | Search by title, author, or genre; filter by status, genre, language, format, rating range, and favorites |
| **Export** | Export your library to JSON or CSV, with selective sections |
| **Import** | Import books from JSON or CSV files |
| **Cover Images** | Upload book covers (Cloudinary CDN) |
| **Remember Me** | Login persists across browser restarts when "Remember me" is checked; session-only otherwise |
| **Dark Mode** | Full light/dark theme with warm "Reading Room" palette (terracotta + cream) |
| **Self-hosted Fonts** | Source Serif 4 and Source Sans 3 via `@fontsource` — no Google Fonts dependency |
| **Mobile Responsive** | Fully responsive on all screen sizes; search + filter layout adapts on mobile |
| **Auth** | JWT-based auth with email verification, password reset, and profile management |

---

## Quick Start

### Prerequisites

- Python 3.12.6 (or 3.11+)
- Node.js 18+
- MongoDB (local or Atlas)
- Cloudinary account (for image uploads)
- Gmail account (for transactional emails)

### 1. Clone the repository

```bash
git clone https://github.com/jaydholu/my-reading-journey.git
cd my-reading-journey
```

### 2. Set up the Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # Fill in your credentials
uvicorn main:app --reload --port 8000
```

### 3. Set up the Frontend

```bash
cd frontend
npm install
cp .env.example .env            # Set VITE_API_URL
npm run dev
```

The app will be available at **http://localhost:3000** with the API at **http://localhost:8000**.

---

## Environment Variables

### Backend `.env`

```env
SECRET_KEY=your-super-secret-key
MONGODB_URI=mongodb+srv://...
MONGODB_DBNAME=myreadingjourney
MONGODB_USER=your-db-user
MONGODB_PASSWORD=your-db-password

MAIL_USERNAME=your@gmail.com
MAIL_PASSWORD=your-app-password
MAIL_FROM=your@gmail.com
MAIL_SERVER=smtp.gmail.com
MAIL_PORT=587

CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
CLOUDINARY_URL=cloudinary://...

FRONTEND_URL=http://localhost:3000
```

### Frontend `.env`

```env
VITE_APP_NAME=My Reading Journey
VITE_APP_VERSION=5.2.0
VITE_API_URL=http://localhost:8000/api/v1
VITE_AUTH_URL=http://localhost:8000/api/v1/auth
VITE_BOOKS_URL=http://localhost:8000/api/v1/books
VITE_WISHLIST_URL=http://localhost:8000/api/v1/wishlist
FRONTEND_URL=http://localhost:5173
```

---

## Tech Stack

### Backend
- **FastAPI** — High-performance async Python web framework
- **MongoDB** + **Motor** — Async NoSQL database driver
- **Cloudinary** — Image storage & CDN
- **FastAPI-Mail** — Transactional email
- **python-jose** — JWT authentication
- **Passlib + bcrypt** — Password hashing
- **Pydantic v2** — Data validation & serialisation

### Frontend
- **React 18** — UI framework
- **React Router 6** — Client-side routing
- **Tailwind CSS 3** — Utility-first styling
- **Framer Motion** — Page & component animations
- **Axios** — HTTP client with JWT interceptor
- **@fontsource** — Self-hosted Bitter, Source Serif Pro, Source Serif 4, Source Sans 3 & Parkinsans
- **date-fns** — Date formatting
- **Lucide React** — Icon library
- **Vite** — Build tool & dev server

---

## Pages & Routes

| Route | Page | Description |
|---|---|---|
| `/` | Home / Landing | Library grid for logged-in users; landing page for guests |
| `/add-book` | Add Book | Full-page form to add a book to your library |
| `/books/:id` | View Book | Book detail — cover, metadata, review, timeline |
| `/books/:id/edit` | Edit Book | Edit all book fields |
| `/favorites` | Favorites | Books marked as favorite |
| `/wishlist` | Wishlist | Books you plan to read; search, sort, Find Duplicates |
| `/wishlist/add` | Add to Wishlist | Dedicated page for adding a wishlist book |
| `/import` | Import | Upload a JSON or CSV file to bulk-add books |
| `/export` | Export | Download your library data |
| `/settings` | Settings | Profile, password, appearance, data management |
| `/about` | About | App information |
| `/login` | Login | Email + password with Remember Me |
| `/signup` | Sign Up | Register a new account |
| `/forgot-password` | Forgot Password | Trigger a password-reset email |
| `/reset-password/:token` | Reset Password | Set a new password via token |
| `/verify-email` | Verify Email | Email address confirmation |

---

## API Overview

Base URL: `/api/v1`

| Group | Endpoints |
|---|---|
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `POST /auth/refresh`, `GET /auth/verify-email/:token`, `POST /auth/forgot-password`, `POST /auth/reset-password/:token` |
| **Books** | `GET /books`, `POST /books`, `GET /books/:id`, `PUT /books/:id`, `DELETE /books/:id`, `PATCH /books/:id/favorite`, `POST /books/:id/cover-image`, `GET /books/:id/next` |
| **Books: Extras** | `GET /books/favorites`, `GET /books/stats` |
| **Wishlist** | `GET /wishlist`, `POST /wishlist`, `GET /wishlist/:id`, `PUT /wishlist/:id`, `DELETE /wishlist/:id`, `POST /wishlist/:id/move-to-library` |
| **Users** | `GET /users/me`, `PUT /users/me`, `POST /users/me/picture`, `PUT /users/me/password`, `DELETE /users/me/delete` |
| **Data** | `GET /data/export/selective`, `GET /data/export/json`, `GET /data/export/csv`, `POST /data/import` |

Interactive docs: **http://localhost:8000/docs**

---

## Design

The app uses a "Reading Room" visual theme:

- **Typefaces**: Bitter & Source Serif 4 (headings, book titles) · Parkinsans & Source Sans 3 (body, UI)
- **Accent colour**: Terracotta `#C8773D` — warm, editorial, easy on the eyes
- **Neutrals**: Warm cream (`dark-50`) → warm ink (`dark-950`) scale
- **Secondary**: Sage green for "currently reading" / success states
- Both light and dark mode use the same token set — dark mode flips the neutral scale

---

## Roadmap

- [x] "Reading Room" redesign — serif fonts, terracotta accent, warm neutrals
- [x] Self-hosted fonts via `@fontsource` (no Google Fonts)
- [x] Mobile-responsive search bar and filter layout
- [x] Wishlist: duplicate detection + Find Duplicates scanner
- [x] Wishlist: dedicated Add Book page (replaces modal)
- [x] Remember Me (localStorage vs sessionStorage)
- [x] Export filename uses logged-in username
- [ ] Reading challenges & goal tracking
- [ ] Book recommendations
- [ ] Social sharing
- [ ] Backend README + Frontend README

---

## License

MIT © 2026 [Jay Dholu](https://jaydholu.in/)

---

## Contact

- Mail: [jaydholu92@gmail.com](mailto:jaydholu92@gmail.com)
- GitHub: [jaydholu](https://github.com/jaydholu)
- LinkedIn: [jaydholu](https://linkedin.com/in/jaydholu)
- Instagram: [\_jaydholu\_](https://instagram.com/_jaydholu_)
- Twitter (X): [@jay_dholu](https://x.com/jay_dholu)
