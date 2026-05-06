
import Link from "next/link";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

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
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-12 px-6 py-16">
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-semibold text-neutral-600">
            Fast launch for QR-driven growth
          </div>
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
              Smart QR links with instant analytics.
            </h1>
            <p className="text-base text-neutral-600 sm:text-lg">
              Create QR codes that stay editable, generate short links instantly,
              and see real-time scan analytics like total scans, unique visitors,
              and top locations.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              className="rounded bg-black px-5 py-3 text-sm font-semibold text-white"
              href="/create"
            >
              Create your first QR
            </Link>
            <Link
              className="rounded border border-neutral-300 px-5 py-3 text-sm font-semibold"
              href="/dashboard"
            >
              View analytics demo
            </Link>
          </div>
          {userName ? <LogoutButton /> : (
            <div className="flex gap-3 text-sm">
              <Link className="text-neutral-600 hover:text-black" href="/login">
                Log in
              </Link>
              <Link className="text-neutral-600 hover:text-black" href="/signup">
                Sign up
              </Link>
            </div>
          )}
        </div>
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">QR Campaign Snapshot</span>
              <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-500">
                Last 7 days
              </span>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
                <p className="text-xs text-neutral-500">Total scans</p>
                <p className="mt-2 text-2xl font-semibold">12,480</p>
              </div>
              <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
                <p className="text-xs text-neutral-500">Unique users</p>
                <p className="mt-2 text-2xl font-semibold">8,932</p>
              </div>
              <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
                <p className="text-xs text-neutral-500">Top city</p>
                <p className="mt-2 text-2xl font-semibold">Berlin</p>
              </div>
            </div>
            <div className="space-y-3 text-sm text-neutral-600">
              <div className="flex items-center justify-between">
                <span>qr.co/launch</span>
                <span className="font-semibold text-neutral-900">4,210 scans</span>
              </div>
              <div className="flex items-center justify-between">
                <span>qr.co/retail</span>
                <span className="font-semibold text-neutral-900">3,104 scans</span>
              </div>
              <div className="flex items-center justify-between">
                <span>qr.co/event</span>
                <span className="font-semibold text-neutral-900">2,567 scans</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Auto short URLs</h2>
          <p className="mt-2 text-sm text-neutral-600">
            Every QR includes a branded short link you can update without
            reprinting.
          </p>
        </div>
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Live scan analytics</h2>
          <p className="mt-2 text-sm text-neutral-600">
            Track scan count, devices, locations, and peak hours in one view.
          </p>
        </div>
        <div className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Team-ready dashboard</h2>
          <p className="mt-2 text-sm text-neutral-600">
            Organize campaigns, tag QR codes, and share insights instantly.
          </p>
        </div>
      </section>
    </main>
  );
}
