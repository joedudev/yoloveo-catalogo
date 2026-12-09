# 🪐 YoloVeo — Private Eyewear Boutique Catalog

![Status](https://img.shields.io/badge/Status-Pending-2e7d32?style=flat-square)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![JavaScript](https://img.shields.io/badge/Vanilla_JS-F7DF1E?style=flat-square&logo=javascript&logoColor=black)
![Netlify](https://img.shields.io/badge/Netlify-00C7B7?style=flat-square&logo=netlify&logoColor=white)

> **Live Production Preview:** [yoloveo.netlify.app](https://yoloveo.netlify.app/)

An editorial, high-speed digital catalog built for **YoloVeo**, an independent eyewear frames business operating through direct personal deliveries and WhatsApp-assisted sales.

---

## 🚀 Project Overview & Business Context

The client required an online presence within a tight **7-day turnaround** to showcase 40 unique eyewear frames to prospective buyers via WhatsApp, while keeping the site completely hidden from search engines (`noindex`/`nofollow`).

Instead of over-engineering a full eCommerce platform with payment gateways, shopping carts, or a heavy CMS—none of which matched the client's personalized, in-person delivery workflow—this project implements a **pragmatic JAMstack architecture** focused on instant mobile load times, zero monthly maintenance costs, and frictionless lead conversion.

---

## 🛸 Architectural Decisions & Tech Stack

- **Vanilla HTML5 & JavaScript (ES6+):** Eliminates framework overhead, ensuring sub-second rendering on mobile networks where 95% of WhatsApp-referred traffic originates. Product cards, real-time search, category filtering, and dynamic WhatsApp deep-links are rendered cyclically from a structured JSON data source.
- **Vite + `@vitejs/plugin-legacy`:** Chosen as the build tool for instant Hot Module Replacement (HMR) during development and aggressive asset bundling/minification for production. The legacy plugin guarantees backward compatibility with older mobile browsers by compiling modern ES modules into legacy-safe bundles.
- **Tailwind CSS (CLI):** Provides utility-first styling compiled down to a minimal, purged CSS bundle. Crafted with warm wood/espresso luxury tones and editorial serif typography to elevate brand perception without a pre-existing corporate logo.
- **WebP Image Pipeline:** All 40 product photographs were extracted, compressed, and converted to `.webp` format, cutting asset weight by over 75% while preserving crisp visual detail in the interactive lightbox.

---

## 🛰️ Folder Structure

```text
yoloveo-catalogo/
├── public/
│   ├── images/          # Optimized product assets (aro-01.webp ... aro-40.webp)
│   ├── data/
│   │   └── catalogo.json # Single source of truth for SKUs, pricing, tags, and contact info
│   └── robots.txt       # Strict crawler disallow rules for search engine privacy
├── src/
│   ├── css/
│   │   └── style.css    # Tailwind directives, custom design tokens, and editorial typography
│   ├── js/
│   │   ├── app.js       # Asynchronous JSON loader, state management, and DOM card renderer
│   │   ├── filters.js   # Real-time search bar and category filters (All, Q525, Special Edition)
│   │   └── modal.js     # Interactive image lightbox and pre-filled WhatsApp URL generator
├── index.html           # Main entry point with noindex/nofollow meta tags and Google Fonts
├── vite.config.js       # Vite bundler & legacy browser compatibility configuration
└── package.json         # Dependencies and build scripts
```

---

## 🌌 Local Setup & Development Environment

### Workstation & Tooling

This project was engineered and documented using the following development environment:

- **OS:** Fedora Workstation
- **IDE:** Visual Studio Code
- **AI Workflow:** **Google Gemini** for architectural planning, code assistance, and technical documentation, paired with **GitHub Copilot** for in-editor code autocompletion.

### Running Locally

1. **Clone the repository:**

   ```bash
   git clone https://github.com/joedudev/yoloveo-catalogo.git
   cd yoloveo-catalogo
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Start the development server:**

   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   ```

---

## ☄️ Deployment & Privacy Hardening

The application is deployed as a static bundle on **Netlify's global CDN**, ensuring high availability and fast asset delivery without dedicated backend compute overhead.

- **Build Command:** `npm run build`
- **Publish Directory:** `dist`
- **Search Engine Isolation:** Protected via three layers of crawler prevention:
  1. `<meta name="robots" content="noindex, nofollow, noarchive">` in `index.html`.
  2. `User-agent: *` and `Disallow: /` in `public/robots.txt`.
  3. Server-level `X-Robots-Tag: noindex, nofollow` HTTP response headers.

---

## 👨‍🚀 Author

Developed by **Eduardo (joedudev)** — Software Developer.

- **GitHub:** [github.com/joedudev](https://github.com/joedudev)
- **Portfolio & Website:** [joedu.dev](https://joedu.dev)
