# CollabX

CollabX is a full-stack collaborative coding workspace. The repository keeps the existing Node.js / Express backend at the root and contains a separate React frontend in `frontend/`.

## Frontend

The frontend is a React 19 + TypeScript + Vite application with shared layouts, providers, reusable UI components and client-side routes for the landing page, authentication flows, Projects, Discover and the coding room.

```bash
cd frontend
npm install
npm run dev
```

Production build and preview:

```bash
npm run build
npm run preview
```

The frontend is currently a UI prototype: authentication, project persistence, chat, presence, voice and code execution use local demo adapters and browser storage. It is not yet wired to the backend API or Socket.IO server. See [`frontend/README.md`](frontend/README.md) and [`frontend/BUILD-STATUS.md`](frontend/BUILD-STATUS.md) before deploying or connecting real user data.

## Backend

The existing backend setup and scripts remain at the repository root. From the repository root, install dependencies and run the existing server as usual:

```bash
npm install
npm run dev
```
