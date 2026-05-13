
# QR Manager

Lightweight Next.js app to create, manage and share QR codes. Uses MongoDB for persistence and JWT cookies for authentication.

## Quick start

- Install dependencies:

```bash
npm install
```

- Run development server:

```bash
npm run dev
```

- Build for production:

```bash
npm run build
npm start
```

## Scripts

- `dev`: Next.js development server
- `build`: Build production assets
- `start`: Start production server
- `lint`: Run ESLint checks

## Environment

Create a `.env.local` with at least:

```
MONGODB_URI=<your-mongodb-uri>
JWT_SECRET=<your-jwt-secret>
```

## Architecture & Decisions

This project uses the Next.js App Router. Design choices made in this repository:

- Minimal server-side usage: only protected pages (`/dashboard`, `/create`, `/profile`) use server-side page wrappers to perform authentication checks and (when useful) prefetch initial data. All interactive UI (forms, modals, editing) stays in client components.
- Authentication: JWT stored in an HttpOnly cookie via the API routes. Server-side helpers read this cookie and verify the token for redirects and prefetching.

Why this split?

- Server pages are used where they provide practical value (auth gates, initial data fetch). The rest of the app remains client-side to keep development simple and interactive behavior straightforward.

## Key files

- `src/lib/auth.js` — JWT sign/verify helpers.
- `src/lib/session.js` — server helper to read current user from cookie.
- `src/lib/qr.js` — QR creation and listing helpers.
- `src/app/api/auth/*` — login, signup, logout, me endpoints.
- `src/app/api/qr/route.js` — QR create/list API.
- `src/app/dashboard/page.js` — server-side dashboard shell (auth + prefetch).
- `src/app/dashboard/DashboardClient.js` — client UI for managing QR codes.
- `src/app/create/CreateQrForm.js` — client form for creating QRs.

## Running & Development notes

- The app expects a running MongoDB instance reachable at `MONGODB_URI`.
- To debug authentication flows, inspect the `Set-Cookie` header from the `/api/auth/login` and `/api/auth/signup` responses.

## Linting

- Run ESLint for touched files with:

```
npm exec eslint -- <file...>
```

## Cleanup suggestions

- The project contains a few client-side auth helpers (`UserHydrator.js`, `useProtectedRoute.js`, `userStore.js`) that can be removed or consolidated if you fully embrace server-side session handling. They are retained for backward compatibility and development convenience.

## Contributing

Feel free to open issues or PRs. If you change the authentication approach or move more pages server-side, update `src/lib/session.js` and the relevant page wrappers.

---

README generated on May 13, 2026.

