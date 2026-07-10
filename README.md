# 🎬 Flixor

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15.1.6-black?logo=next.js" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-blue?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Redux_Toolkit-2.5-764ABC?logo=redux&logoColor=white" alt="Redux Toolkit" />
</p>

<p align="center">
  A movie browsing app built with <b>Next.js 15</b>, <b>TypeScript</b>, and <b>Tailwind CSS</b>, powered by the
  <b>TMDB API</b>. Browse popular movies, filter by genre, search titles, watch trailers, and save your
  favorites for later.
</p>

<p align="center">
  <a href="https://intern-intelligence-movieapps.vercel.app/"><b>🌐 Live Demo</b></a>
</p>

---

## 🚀 Features

- 🏠 **Home Feed** — A featured movie hero section (with trailer playback) plus a grid of popular movies.
- 🎭 **Genre Filtering** — Filter the popular movies list by genre, pulled live from TMDB.
- 🔍 **Live Search** — Search for movies by title directly from the navbar.
- 🎬 **Movie Detail Page** — Dedicated page per movie with overview, rating, runtime, genres, and YouTube trailers.
- ❤️ **Saved Movies** — Save movies to a personal list, backed by Redux Toolkit and persisted in `localStorage`, so your list survives a page refresh.
- 📝 **Blog Page** — A searchable list of movie-style blog posts sourced from TMDB data.
- ℹ️ **About & Contact Pages** — Additional static/informational pages with a contact form.
- 📱 **Responsive UI** — Built with Tailwind CSS, with animated UI touches via Framer Motion and Headless UI.

---

## 🛠️ Tech Stack

| Category | Technology |
|---|---|
| Framework | [Next.js 15](https://nextjs.org/) (App Router + Pages Router for the movie detail route) |
| UI Library | [React 19](https://react.dev/) |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| Styling | [Tailwind CSS](https://tailwindcss.com/), `tailwind-scrollbar-hide` |
| State Management | [Redux Toolkit](https://redux-toolkit.js.org/) + `react-redux` |
| UI Components | [Headless UI](https://headlessui.com/), [Lucide React](https://lucide.dev/) icons |
| Animation | [Framer Motion](https://www.framer.com/motion/) |
| HTTP Client | [Axios](https://axios-http.com/) / native `fetch` |
| Data Source | [The Movie Database (TMDB) API](https://www.themoviedb.org/documentation/api) |
| Linting | ESLint (`eslint-config-next`) |
| Deployment | [Vercel](https://vercel.com/) |

---

## 📦 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 18.x or later
- npm

### Installation

```bash
# Clone the repository
git clone https://github.com/Gultekinn/InternIntelligence_movieapps.git

# Navigate into the project directory
cd InternIntelligence_movieapps

# Install dependencies
npm install
```

### Running Locally

```bash
npm run dev
```

The app uses Turbopack in dev mode. Open [http://localhost:3000](http://localhost:3000) to see it running.

### Build for Production

```bash
npm run build
npm run start
```

### Lint

```bash
npm run lint
```

---

## ⚠️ A note on the TMDB API key

The current codebase calls the TMDB API with the key hardcoded directly in several files (`src/app/page.tsx`, `src/components/Navbar.tsx`, `src/components/Card.tsx`, `src/components/Product.tsx`, `src/components/SavedMovies.tsx`, `src/pages/movie/[id].tsx`, `src/app/blog/page.tsx`).

Since this repo is public, it's strongly recommended to:

1. Get your own key from [themoviedb.org](https://www.themoviedb.org/settings/api).
2. Move it into an environment variable instead of hardcoding it:
   ```bash
   # .env.local
   NEXT_PUBLIC_TMDB_API_KEY=your_api_key_here
   ```
3. Reference it in the code as `process.env.NEXT_PUBLIC_TMDB_API_KEY` and make sure `.env.local` stays out of version control (it's ignored by the default Next.js `.gitignore`).

This avoids exposing a shared key publicly and follows standard practice for public repositories.

---

## 📁 Project Structure

```
InternIntelligence_movieapps/
├── public/                       # Static assets (SVG icons, etc.)
├── src/
│   ├── app/                      # App Router pages
│   │   ├── page.tsx              # Home page (featured movie, popular movies, genres)
│   │   ├── layout.tsx            # Root layout (Navbar, Footer, Redux Provider)
│   │   ├── about/page.tsx        # About page
│   │   ├── blog/page.tsx         # Blog page
│   │   └── contact/page.tsx      # Contact page
│   ├── pages/
│   │   ├── movie/[id].tsx        # Movie detail page (Pages Router)
│   │   └── api/hello.ts          # Example API route
│   ├── components/
│   │   ├── Navbar.tsx            # Top nav with live search
│   │   ├── Footer.tsx            # Footer
│   │   ├── Card.tsx              # Movie card component
│   │   ├── Product.tsx           # Movie listing/section component
│   │   └── SavedMovies.tsx       # Saved-movies grid with trailer modal
│   ├── redux/
│   │   ├── store.ts              # Redux store configuration
│   │   ├── Providers.tsx         # Redux Provider wrapper
│   │   └── savedMoviesSlice.ts   # Saved movies slice (add/remove, localStorage sync)
│   └── styles/                   # Module CSS files
├── tailwind.config.ts
├── next.config.ts
└── tsconfig.json
```

---

## 📚 Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)
- [TMDB API Documentation](https://developer.themoviedb.org/docs)

---

## 🌐 Live Demo

👉 **[intern-intelligence-movieapps.vercel.app](https://intern-intelligence-movieapps.vercel.app/)**

---


---

