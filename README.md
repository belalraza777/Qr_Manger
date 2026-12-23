# QR Manager

A Next.js App Router application for creating, managing, and serving QR codes. QR data is stored in MongoDB, and Clerk manages authentication and sessions.

## Features

- Create, edit, download, and manage QR codes
- Sign in and sign up with Clerk
- Scan analytics for QR codes

## Requirements

- Node.js 20.9+
- MongoDB instance (Atlas or self-hosted)
- Clerk application

## Environment variables

Configure these values in `.env.local` for local development and in your deployment environment:

```
MONGODB_URI=mongodb+srv://user:pass@cluster.example/mydb
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your-clerk-publishable-key
CLERK_SECRET_KEY=your-clerk-secret-key
NEXT_PUBLIC_BASE_URL=http://localhost:3000
PORT=3000
```

Configure Clerk's sign-in and sign-up URLs as `/sign-in` and `/sign-up`. Never commit Clerk keys.

## Install and run

```bash
npm install
npm run dev
```

Build and run for production:

```bash
npm run build
npm start
```

## Deployment

For Vercel, configure `MONGODB_URI`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`, and `NEXT_PUBLIC_BASE_URL` in the project settings.

## Authentication and data ownership

- `src/proxy.js` uses Clerk middleware to protect the dashboard and QR creation pages; QR API handlers enforce authentication and ownership and return JSON errors.
- Sign-in and sign-up pages are provided by Clerk at `/sign-in` and `/sign-up`.
- QR API handlers verify the Clerk session server-side and store the Clerk user ID as the QR owner.
- Clerk's `UserButton` in the header provides account and profile controls.
- Existing QR records owned by the former custom-auth accounts are not migrated. They remain in MongoDB, and existing public short links continue to redirect, but those records are not accessible to new Clerk accounts.

## Important files

- `src/proxy.js` — Clerk middleware and protected-route matcher
- `src/app/sign-in/[[...sign-in]]/page.js` — Clerk sign-in UI
- `src/app/sign-up/[[...sign-up]]/page.js` — Clerk sign-up UI
- `src/app/api/qr/route.js` — create and list QR API
- `src/lib/qr/qr.js` — QR persistence and analytics
- `src/lib/database/mongodb.js` — MongoDB connection

## Linting and build

```bash
npm run lint
npm run build
```

Configure MongoDB backups and server-side error monitoring before production deployment.
