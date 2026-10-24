# QR Manager

QR Manager is a full-stack QR code management application built with Next.js and MongoDB. Create customized QR codes, manage their destination URLs, and track scan activity through an analytics dashboard.

## Features

### QR Code Management
- Create QR codes for HTTP and HTTPS URLs.
- Add optional titles to identify your QR codes.
- Customize foreground and background colors.
- Configure QR width, margin, scale, and error-correction level.
- View, edit, and delete saved QR codes.
- Download high-resolution QR codes as PNG images.
- Use short redirect URLs so destinations can be updated without replacing existing QR codes.
- Track lifetime scan counts.

### QR Analytics
- View analytics for individual QR codes.
- Filter analytics by the last 7, 30, or 90 days.
- Track total scans, estimated unique visitors, and detected bot visits.
- Visualize daily scan activity using area charts.
- View scan distribution by device type.
- Explore scans by country.
- Review the 20 most recent visits.
- Collect available browser, operating system, device, language, referrer, IP, and location information.

Analytics are recorded when visitors open an active QR redirect URL. Device information is extracted from the request's user-agent. IP-based geolocation uses IPinfo when configured and available.

### Authentication and Security
- User registration and login using email and password.
- Password hashing with bcrypt.
- JWT-based authentication stored in an HttpOnly cookie.
- User-specific QR management and analytics access.
- Server-side validation of destination URLs and QR customization settings.

## Tech Stack

- **Framework:** Next.js 16 App Router
- **Frontend:** React 19, Tailwind CSS
- **Database:** MongoDB and Mongoose
- **Authentication:** JSON Web Tokens and bcryptjs
- **QR generation:** `qrcode` and `next-qrcode`
- **Charts:** Recharts
- **Notifications:** React Hot Toast
- **Icons:** React Icons
- **Device detection:** `ua-parser-js`
- **Geolocation:** IPinfo API (optional)
- **State management:** Zustand

## Requirements

- Node.js 20.9 or newer
- npm
- MongoDB Atlas or a self-hosted MongoDB instance

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/belalraza777/Qr_Manger.git
cd Qr_Manger
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env.local` file in the project root:

```env
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>/<database>
JWT_SECRET=replace-with-a-strong-random-secret

# Optional: enables IP-based location analytics
IPINFO_TOKEN=your-ipinfo-token
```

Keep your real credentials private. Never commit `.env.local` or expose server secrets through client-side environment variables.

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Build the application for production |
| `npm start` | Start the production server |
| `npm run lint` | Run ESLint |
| `npm run seed` | Run the project's seed script |

## API Overview

The application uses Next.js App Router route handlers for its backend APIs.

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/signup` | Register a new user |
| `POST` | `/api/auth/login` | Log in and create a session |
| `POST` | `/api/qr` | Create a QR code |
| `GET` | `/api/qr` | Retrieve the current user's QR codes |
| `PUT` | `/api/qr/:id` | Update a QR code |
| `DELETE` | `/api/qr/:id` | Delete a QR code |
| `GET` | `/api/qr/:id?days=30` | Retrieve analytics for a QR code |
| `GET` | `/r/:id` | Record a scan and redirect to the destination |

The analytics endpoint supports `days=7`, `days=30`, and `days=90`. If no supported period is supplied, it defaults to 30 days.

QR management and analytics endpoints require an authenticated user. Analytics are restricted to QR codes owned by that user.

## Analytics Data Notes

- The selected date range applies to summary statistics, daily scans, device breakdowns, and country breakdowns.
- The recent-visits list displays the latest 20 visits and is independent of the selected summary period.
- Unique visitors are estimated using distinct available IP addresses; they do not represent verified individual identities.
- Geolocation depends on a public visitor IP and a working IPinfo configuration.
- Local and private IP addresses cannot be publicly geolocated.
- Lifetime scan counts and detailed visit records are stored separately.

## Project Structure

```text
src/
├── app/
│   ├── api/
│   │   ├── auth/                 # Authentication endpoints
│   │   └── qr/                   # QR management and analytics APIs
│   ├── dashboard/
│   │   └── analytics/[id]/       # QR analytics dashboard
│   ├── create/                   # QR creation page
│   ├── profile/                  # Profile page
│   └── r/[id]/                   # Short URL redirect handler
├── components/                   # Reusable UI components
├── events/
│   ├── emitter.js                # Analytics event emitter
│   └── analytics.listener.js     # Visit analytics listener
├── hooks/                        # Reusable React hooks
└── lib/
    ├── models/                   # MongoDB models
    ├── analytics.js              # Visit persistence
    ├── auth.js                   # Authentication helpers
    ├── mongodb.js                # Database connection
    ├── qr.js                     # QR management and analytics
    └── visitor.js                # Device and geolocation utilities
```

## Production Deployment

The application can be deployed to a Next.js-compatible hosting provider, such as Vercel.

1. Import the GitHub repository into your hosting provider.
2. Configure `MONGODB_URI` and `JWT_SECRET` as server-side environment variables.
3. Configure `IPINFO_TOKEN` if you want IP-based location enrichment.
4. Deploy the application.
5. Test registration, login, QR creation, redirects, and analytics in the deployed environment.

Use HTTPS in production. Authentication cookies should be appropriately secured for the deployment environment.

Because analytics can store IP addresses, user-agent information, referrers, and approximate location data, ensure that your data collection and privacy disclosures meet your requirements.

## Contributing

1. Create a feature branch for your changes.
2. Follow the existing project structure and coding conventions.
3. Run `npm run lint` and `npm run build`.
4. Test the affected features before submitting a pull request.
5. Include a clear summary of your changes.

---

**Repository:** [belalraza777/Qr_Manger](https://github.com/belalraza777/Qr_Manger)
