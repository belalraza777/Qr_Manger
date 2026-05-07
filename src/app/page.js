
import Link from "next/link";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import { FaArrowRight, FaBolt, FaChartLine, FaCheckCircle, FaLink, FaQrcode, FaUsers } from "react-icons/fa";

export default async function Home() {
  // Read the auth cookie on the server.
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  let userName = null;

  if (token) {
    try {
      const payload = verifyToken(token);
      userName = payload?.name || payload?.email || null;
    } catch (error) {
      userName = null;
    }
  }

  // Product landing content with auth links.
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-4 py-10 sm:px-6 sm:py-16">
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(26,26,31,0.18)] bg-white/70 px-3 py-1 text-xs font-semibold text-[var(--color-ink-70)]">
            <FaBolt className="h-3.5 w-3.5 text-[var(--color-orange)]" />
            Fast launch for QR-driven growth
          </div>
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-5xl">
              Smart QR links for faster sharing.
            </h1>
            <p className="text-base text-[var(--color-ink-70)] sm:text-lg">
              Create QR codes that stay editable, generate short links instantly,
              and keep destinations organized in one place.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/create">
              Create your first QR
              <FaArrowRight className="h-4 w-4" />
            </Link>
            <Link className="btn btn-secondary" href="/dashboard">
              View dashboard
            </Link>
          </div>
          <div className="flex flex-wrap gap-4 text-sm text-[var(--color-ink-70)]">
            <span className="inline-flex items-center gap-2">
              <FaCheckCircle className="h-4 w-4 text-[var(--color-orange)]" />
              Fast QR creation
            </span>
            <span className="inline-flex items-center gap-2">
              <FaCheckCircle className="h-4 w-4 text-[var(--color-orange)]" />
              Editable destinations
            </span>
            <span className="inline-flex items-center gap-2">
              <FaCheckCircle className="h-4 w-4 text-[var(--color-orange)]" />
              Branded short links
            </span>
          </div>
          {!userName ? (
            <div className="flex gap-3 text-sm">
              <Link className="text-[var(--color-ink-70)] hover:text-[var(--color-ink)]" href="/login">
                Log in
              </Link>
              <Link className="text-[var(--color-ink-70)] hover:text-[var(--color-ink)]" href="/signup">
                Sign up
              </Link>
            </div>
          ) : null}
        </div>
        <div className="theme-card rounded-3xl p-6 opacity-60 blur-[1.5px]">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-ink)]">
                <FaQrcode className="h-4 w-4" />
                QR Campaign Snapshot
              </span>
              <span className="theme-pill rounded-full px-3 py-1 text-xs">Last 7 days</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(150,226,255,0.3)] p-4">
                <p className="text-xs text-[var(--color-ink-70)]">Total scans</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">12,480</p>
              </div>
              <div className="rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(255,240,166,0.6)] p-4">
                <p className="text-xs text-[var(--color-ink-70)]">Unique users</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">8,932</p>
              </div>
              <div className="rounded-2xl border border-[rgba(26,26,31,0.08)] bg-[rgba(255,164,58,0.25)] p-4">
                <p className="text-xs text-[var(--color-ink-70)]">Top city</p>
                <p className="mt-2 text-2xl font-semibold text-[var(--color-ink)]">Berlin</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-[var(--color-ink-70)]">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <FaLink className="h-3.5 w-3.5" />
                  qr.co/launch
                </span>
                <span className="font-semibold text-[var(--color-ink)]">4,210 scans</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <FaLink className="h-3.5 w-3.5" />
                  qr.co/retail
                </span>
                <span className="font-semibold text-[var(--color-ink)]">3,104 scans</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2">
                  <FaLink className="h-3.5 w-3.5" />
                  qr.co/event
                </span>
                <span className="font-semibold text-[var(--color-ink)]">2,567 scans</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="theme-card rounded-3xl p-6 opacity-60 blur-[1.5px]">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(150,226,255,0.45)]">
            <FaLink className="h-5 w-5 text-[var(--color-ink)]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-ink)]">Auto short URLs</h2>
          <p className="mt-2 text-sm text-[var(--color-ink-70)]">
            Every QR includes a branded short link you can update without
            reprinting.
          </p>
        </div>
        <div className="theme-card rounded-3xl p-6 opacity-60 blur-[1.5px]">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(255,240,166,0.65)]">
            <FaChartLine className="h-5 w-5 text-[var(--color-ink)]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-ink)]">Live scan analytics</h2>
          <p className="mt-2 text-sm text-[var(--color-ink-70)]">
            Track scan count, devices, locations, and peak hours in one view.
          </p>
        </div>
        <div className="theme-card rounded-3xl p-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[rgba(255,164,58,0.25)]">
            <FaUsers className="h-5 w-5 text-[var(--color-ink)]" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-[var(--color-ink)]">Team-ready dashboard</h2>
          <p className="mt-2 text-sm text-[var(--color-ink-70)]">
            Organize campaigns, tag QR codes, and share insights instantly.
          </p>
        </div>
      </section>
    </main>
  );
}
