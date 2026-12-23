import Link from "next/link";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth/auth";
import { FaArrowRight, FaChartLine, FaLink, FaPen } from "react-icons/fa";

// Decorative QR-style pattern (1 = filled square).
const QR_PATTERN = [
  "111111101",
  "100001100",
  "101101111",
  "101101001",
  "101101110",
  "100001010",
  "111111011",
  "000000001",
  "101110110",
];

// Sample bar heights (%) for the preview chart.
const BARS = [35, 50, 42, 68, 55, 80, 100,80];

const FEATURES = [
  {
    icon: FaPen,
    title: "Edit anytime",
    text: "Change the destination without reprinting your QR.",
    tint: "rgba(150, 226, 255, 0.45)",
  },
  {
    icon: FaLink,
    title: "Short links",
    text: "Every QR gets a clean short link automatically.",
    tint: "rgba(255, 240, 166, 0.7)",
  },
  {
    icon: FaChartLine,
    title: "Scan analytics",
    text: "See scans, devices and countries at a glance.",
    tint: "rgba(255, 164, 58, 0.25)",
  },
];

function QrGlyph() {
  return (
    <svg viewBox="0 0 9 9" className="h-14 w-14" shapeRendering="crispEdges">
      {QR_PATTERN.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "1" ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill="#1a1a1f" />
          ) : null
        )
      )}
    </svg>
  );
}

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

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-16 px-4 py-10 sm:px-6 sm:py-20">
      {/* Hero */}
      <section className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-7">
          <div className="space-y-4">
            <h1 className="text-4xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-6xl">
              QR codes you can{" "}
              <span className="rounded-2xl bg-[var(--color-butter)] px-2">
                edit anytime.
              </span>
            </h1>
            <p className="max-w-md text-base text-[var(--color-ink-70)] sm:text-lg">
              Create a QR, get a short link, and change where it points whenever
              you like.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link className="btn btn-primary" href="/create">
              Create a QR
              <FaArrowRight className="h-4 w-4" />
            </Link>
            <Link className="btn btn-secondary" href="/dashboard">
              Dashboard
            </Link>
          </div>

          {userName ? (
            <p className="text-sm text-[var(--color-ink-70)]">
              Signed in as {userName}
            </p>
          ) : (
            <p className="text-sm text-[var(--color-ink-70)]">
              <Link className="font-semibold text-[var(--color-ink)] underline underline-offset-4" href="/login">
                Log in
              </Link>{" "}
              or{" "}
              <Link className="font-semibold text-[var(--color-ink)] underline underline-offset-4" href="/signup">
                sign up
              </Link>{" "}
              to save your QR codes.
            </p>
          )}
        </div>

        {/* Sample preview */}
        <div className="theme-card rounded-3xl p-6">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-[rgba(26,26,31,0.12)] bg-white p-2">
              <QrGlyph />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-[var(--color-ink)]">qr.co/launch</p>
              <p className="text-sm text-[var(--color-ink-70)]">Spring campaign</p>
            </div>
            <span className="theme-pill rounded-full px-3 py-1 text-xs font-semibold">
              Sample
            </span>
          </div>

          <div className="mt-6 flex items-end justify-between gap-6">
            <div>
              <p className="text-4xl font-semibold text-[var(--color-ink)]">12,480</p>
              <p className="text-sm text-[var(--color-ink-70)]">scans in the last 7 days</p>
            </div>
            <div className="flex h-20 items-end gap-1.5" aria-hidden="true">
              {BARS.map((h, i) => (
                <div
                  key={i}
                  className="w-3 rounded-t-md"
                  style={{
                    height: `${h}%`,
                    background:
                      i === BARS.length - 1
                        ? "var(--color-orange)"
                        : "var(--color-sky)",
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="grid gap-8 sm:grid-cols-3">
        {FEATURES.map(({ icon: Icon, title, text, tint }) => (
          <div key={title} className="space-y-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{ background: tint }}
            >
              <Icon className="h-5 w-5 text-[var(--color-ink)]" />
            </div>
            <h2 className="text-lg font-semibold text-[var(--color-ink)]">{title}</h2>
            <p className="text-sm text-[var(--color-ink-70)]">{text}</p>
          </div>
        ))}
      </section>
    </main>
  );
}