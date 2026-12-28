# Montaherul Islam — Obsidian Cyber-Architect Portfolio

Awwwards-style personal portfolio for **Montaherul Islam**, Full Stack Web Developer
from Chattogram, Bangladesh. Deep matte-black glassmorphism, electric cyan & violet
accents, a 3D glass server core, an interactive CLI terminal, and scroll-linked
animations throughout.

## Stack

- **React + Vite + TypeScript**
- **Tailwind CSS v4** (custom glassmorphism, film-grain, spotlight-border utilities)
- **Three.js / React Three Fiber / drei** — lazy-loaded 3D hero with an error-boundary fallback
- **Framer Motion + Lenis** — animations and buttery smooth scrolling
- **Lucide** icons (+ Feather brand icons for GitHub/LinkedIn)
- Fonts: Space Grotesk / Syne (display), Inter (body), JetBrains Mono (code)

## Run locally

```bash
npm install
npm run dev        # http://localhost:5173
```

Production build:

```bash
npm run build      # type-checks (tsc) then builds to dist/
npm run preview
```

## Structure

```text
src/
├── components/   Navbar, Hero (+3D), Terminal, About, Projects, Timeline,
│                 Certificates, Skills, Contact, shared SpotCard/SectionHeading
│   └── admin/    section editors + shared form fields + ConfirmModal
├── context/      PortfolioContext.tsx — seed ↔ localStorage sync, import/export/reset
├── data/         portfolio.json — the single source of truth for all site content
├── hooks/        useNow.ts — live Asia/Dhaka (UTC+6) clock
├── lib/          scroll.ts — Lenis-aware anchor scrolling
├── pages/admin/  AdminLogin.tsx, AdminDashboard.tsx  (/admin, /admin/dashboard)
├── types/        portfolio.ts — PortfolioData & friends
├── utils/        auth.ts — Web Crypto SHA-256 password check + session helpers
└── index.css     Tailwind v4 theme + custom utilities (grain, glass, spotlight)
public/images/    portrait + certificate photos (extracted from the previous site)
```

## Key interactions

- **Terminal (`>_`)** in the navbar / hero — try `help`, `about`, `skills`, `projects`, `contact`, `clear` (↑/↓ history supported)
- **3D Server Core** — frosted-glass cube, circuit nodes, orbiting `C# / .NET 8 / SQL / React / AI` badges; follows the mouse, scales down on mobile
- **Projects** — category filters + slide-over case-study drawer (Problem · Architecture · Stack · Features)
- **Skills** — rotating 3D tag sphere; category pills (or the cards below) highlight matching nodes in cyan
- **Contact** — one-click copy email with toast, validated form that opens the visitor’s mail app

## Editing content — client-side CMS (`/admin`)

No backend, no database. All content (hero, about, projects, experience,
certificates, skills, contact, appearance) lives in **`src/data/portfolio.json`**
and is managed at runtime by `PortfolioContext`:

1. On load, the site reads `localStorage["portfolio_data_v1"]`; if absent it uses the seed JSON.
2. Every edit in `/admin` updates React state and is written straight back to `localStorage`.
3. **Export `portfolio.json`** downloads the current JSON — replace `src/data/portfolio.json`
   in the repo and redeploy to publish edits for all visitors. **Import JSON** loads a file back,
   and **Reset to Default** restores the seed (with a confirmation modal).

### Admin access

- Route: **`/admin`** (also type `admin` in the `>_` terminal on the homepage).
- Password → SHA-256 hash via Web Crypto (`src/utils/auth.ts`), compared against
  **`VITE_ADMIN_PASSWORD_HASH`** in `.env` — the plaintext password is never in code.
  Session lives in `sessionStorage`, so closing the tab locks the panel again.
- Default seed password: **`admin123`** (hash in `.env.example`). Change it before publishing:

  ```bash
  node -e "console.log(require('crypto').createHash('sha256').update('YOUR_PASSWORD').digest('hex'))"
  # put the output in .env as VITE_ADMIN_PASSWORD_HASH=…  (and in your host's env vars)
  ```

- Hosts (Vercel/Netlify): add the same env var in the project settings. `.env` itself is gitignored.

Images live in `public/images/` (`portrait.jpg`, `certCse.jpg`, `certCyber.jpg`, `certIeee.jpg`, `certThesis.jpg`); the admin can also upload images, stored as base64 inside the JSON.

## Deploy

Push to GitHub and deploy as a static Vite site (Vercel / Netlify / GitHub Pages):
build command `npm run build`, output directory `dist`.
