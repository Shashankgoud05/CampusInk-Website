# CampusInk Website

**Scan. Upload. Print.** — *Your documents. Any printer. One scan.*

An interactive 3D product launch website for **CampusInk**, a universal smart printing ecosystem that transforms any compatible Windows computer and printer into a QR-connected printing station without requiring a mobile app.

## Tech Stack

- **React 18 + TypeScript + Vite**
- **Three.js + React Three Fiber + Drei + Postprocessing**
- **Custom GLSL Shaders** (Holographic scanlines & animated data streams)
- **GSAP + Framer Motion + Lenis Smooth Scrolling**
- **Tailwind CSS + Lucide React Icons**

## Installation & Local Development

```bash
npm install
npm run dev
```

## Production Build & Preview

```bash
npm run build
npm run preview
```

## Integrating the Windows Desktop Installer

1. Place the compiled Windows 64-bit installer at:
   `public/downloads/CampusInk-Setup.exe`
2. Update `src/config/downloads.ts`:
   - Set `downloadAvailable: true`
   - Update `currentVersion`, `installerFileSize`, `releaseDate`, and `sha256Checksum`

## Deployment (Netlify & Vercel)

- **Netlify**: Includes `netlify.toml` with SPA fallback and `/assets/*` cache headers.
- **Vercel**: Includes `vercel.json` with SPA rewrites.
- **Environment Variables**: Copy `.env.example` to `.env.local` if connecting optional backend services.
