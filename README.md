# QR Manager

A Next.js App Router application for creating, managing, editing, and tracking QR codes. MongoDB stores QR records and visit analytics, while Clerk provides authentication.

## Features

- Create and edit QR codes with custom colors and rendering options
- Generate short redirect links
- Download QR images
- Track scans, devices, countries, and recent visits
- Restrict QR management and analytics to the authenticated owner

## Requirements

- Node.js 20.9 or newer
- MongoDB
- A Clerk application

## Environment Variables

Configure these values in `.env.local` for local development and in the deployment environment:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=<clerk-publishable-key>
CLERK_SECRET_KEY=<clerk-secret-key>
IPINFO_TOKEN=<optional-ipinfo-token>
```

Configure the Clerk sign-in and sign-up URLs as `/sign-in` and `/sign-up`.

## Install and Run

```bash
npm install
npm run dev
```

Production build:

```bash
npm run lint
npm run build
npm start
```

## API Overview

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/qr` | Create a QR code |
| `GET` | `/api/qr` | Retrieve the current user's QR codes |
| `PUT` | `/api/qr/:id` | Update a QR code |
| `DELETE` | `/api/qr/:id` | Delete a QR code |
| `GET` | `/api/qr/:id?days=30` | Retrieve analytics for a QR code |
| `GET` | `/r/:id` | Record a scan and redirect |

Analytics support `days=7`, `days=30`, and `days=90`.

## Production Notes

- Never commit `.env.local` or service credentials.
- Use HTTPS and configure MongoDB access restrictions and backups.
- Configure server-side monitoring and error tracking.
- Analytics can store IP addresses, user agents, referrers, and approximate location data; add an appropriate privacy policy and retention policy.
