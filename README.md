

# QR Manager

Production-ready guide for the QR Manager application — a lightweight Next.js App Router application that creates, manages and serves QR codes. Data is persisted in MongoDB and authentication uses JWTs stored in HttpOnly cookies.

## Features

- Create, edit, download and manage QR codes
- User authentication (signup/login) with JWT cookie
- Minimal server-side usage for auth-protected pages and initial data prefetch

## Requirements

- Node.js 18+ (tested with 18/20)
- MongoDB instance (Atlas or self-hosted)

## Environment variables

Create a `.env.local` (or set environment vars in your host) with:

```
MONGODB_URI=mongodb+srv://user:pass@cluster.example/mydb
JWT_SECRET=your-strong-secret
NEXT_PUBLIC_BASE_URL=http://localhost:3000 # optional, used for absolute URLs
PORT=3000 # optional
```

Security notes:
- Use a strong `JWT_SECRET` and do not commit it.
- When deploying, ensure cookies are set with `HttpOnly`, `Secure`, `SameSite=Strict` (or `Lax` depending on needs), and that your site runs over HTTPS.

## Install & Run (Local)

Install dependencies:

```bash
npm install
```

Run dev server:

```bash
npm run dev
```

Build and start for production:

```bash
npm run build
npm start
```

## Deployment

Vercel:
- Set the environment variables in your Vercel project settings (`MONGODB_URI`, `JWT_SECRET`, `NEXT_PUBLIC_BASE_URL`).
- Deploy the repo; App Router is supported out of the box.

Docker (simple example):

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
ENV NODE_ENV=production
CMD ["npm","start"]
```

When running the container, pass environment variables (`MONGODB_URI`, `JWT_SECRET`) and use an external volume for persistent data if necessary.

## Architecture & Key Decisions

- Next.js App Router with a pragmatic server/client split:
	- Server-side page wrappers are used only for protected routes (`/dashboard`, `/create`, `/profile`) to perform authentication checks and to prefetch initial data where it improves UX and avoids client-side loading flashes.
	- All interactive UI (forms, modals, canvas rendering, toasts) are implemented as client components for responsive behavior and simpler development.
- Authentication flow:
	- API routes under `src/app/api/auth/*` perform `login`, `signup`, and `logout` and set JWT cookie.
	- `src/lib/auth.js` contains token sign/verify helpers.
	- `src/lib/session.js` provides a server-side helper to read and verify the current user from the cookie.

## Important files

- `src/lib/auth.js` — JWT helpers (signToken/verifyToken)
- `src/lib/session.js` — server helper to obtain current user
- `src/lib/qr.js` — QR create/list helpers
- `src/app/api/auth/*` — authentication API routes
- `src/app/api/qr/route.js` — QR API (create, list)
- `src/app/dashboard/page.js` — server shell for dashboard (auth + prefetch)
- `src/app/dashboard/DashboardClient.js` — client UI for managing QRs
- `src/app/create/CreateQrForm.js` — client form to create QRs

## API Endpoints (summary)

- `POST /api/auth/login` — credentials -> sets JWT cookie
- `POST /api/auth/signup` — create user -> sets JWT cookie
- `GET  /api/auth/me` — returns current user info if cookie valid
- `POST /api/qr` — create a QR for authenticated user
- `GET  /api/qr` — list user's QRs (authenticated)

Refer to the source in `src/app/api` for request/response details.

## Linting, Tests & CI

- ESLint is configured; run checks locally with:

```bash
npm exec eslint -- .
```

- Add CI steps to run `npm ci`, `npm run build`, and `npm exec eslint -- .` on pull requests.

## Logging, Monitoring, Backups

- Configure MongoDB backups (Atlas provides automatic backups).
- Add server-side error logging (Sentry/Datadog) in `src/app/api/*` and server pages for production reliability.

## Maintenance & Cleanup Suggestions

- If you decide to fully rely on server-side sessions, consider removing or consolidating these client helpers: `src/components/UserHydrator.js`, `src/hooks/useProtectedRoute.js`, `src/store/userStore.js`.
- Keep `JWT_SECRET` rotation strategy in mind — rotating secrets requires reissuing session tokens.

## Troubleshooting

- "Unauthorized" responses: ensure `JWT_SECRET` matches the secret used to sign tokens and that the `Set-Cookie` is present in responses.
- Database connection issues: confirm `MONGODB_URI` is correct and reachable from the deployment environment.

## Contributing

1. Fork the repo and create a feature branch.
2. Run `npm install` and implement changes.
3. Ensure linting passes and tests (if added) succeed.
4. Open a PR with a clear description and testing steps.

---

README last updated: May 13, 2026


