# CollabX — unified React frontend

A React + TypeScript + Vite implementation that brings the four supplied CollabX experiences into one routed application:

- Marketing landing page (`/`)
- Login, three-step signup, forgot-password and reset-password (`/login`, `/signup`, `/forgot`, `/reset`)
- Projects dashboard and public Discover (`/projects`, `/discover`)
- Collaborative coding room (`/room/:roomId`)

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm 10+

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite. To produce a production build:

```bash
npm run build
npm run preview
```

## Demo behavior and production integration

This package is a frontend prototype. Authentication, project persistence, code execution, presence, chat and voice are simulated locally; no production server, WebSocket transport, real audio transport, OAuth provider, email delivery or sandboxed code runner is included. Demo user identity and projects are stored in browser `localStorage`; signup drafts are stored in `sessionStorage`, and passwords are never persisted. Replace the adapters in `src/services/demoServices.ts` and the local providers with real API/auth/realtime services before production deployment.

A room link is routable in the current browser and the demo workspace persists locally. Cross-device collaboration and real authorization require a backend.

## Architecture

```text
src/
  app/                 App router and providers
  components/
    layouts/           Marketing, auth, dashboard and workspace shells
    shared/            Logo, search, theme toggle, user menu and reveal helper
    ui/                Buttons, badges, avatars, dialogs, drawers and spinner
  data/                Demo collaborators and starter projects
  hooks/               Shared reveal observer
  pages/               Landing, auth, projects/discover and room experiences
  services/            Replaceable demo auth and room adapters
  styles/              Shared tokens, global styles and page-specific styles
  types/               Shared TypeScript domain types
public/assets/         Extracted source hero video, poster and background art
reference/             Original HTML prototypes and supplied design/spec documents
```

## Design-system implementation

The app uses the supplied CollabX v1.0 tokens (blue action accent, neutral surfaces, Host Grotesk / Funnel Display / Spline Sans Mono), shared primitives, centralized theme/toast/auth/project providers, and responsive breakpoints at 480, 768, 900, 1024 and 1280px. Motion follows the supplied two-tier guidance: app transitions stay within the 360ms / 8px limit; marketing reveals have a larger but capped entrance.

## Keyboard shortcuts

- Room: `Ctrl`/`⌘` + `Enter` runs the active file.
- Room: `M` toggles microphone mute (and joins demo voice the first time).
- Project search: `/` is displayed as a discoverability hint; focus the search field to type.

## Notes

- The public testimonials are intentionally omitted because the supplied copy marks them as templates, not real quotes.
- The 5 language options and the six-person voice capacity are reflected in the UI copy; code runs are simulated, not executed by a real language runtime.
