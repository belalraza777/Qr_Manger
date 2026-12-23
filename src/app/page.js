
import Link from "next/link";
import { auth } from "@clerk/nextjs/server";
import {
  FaArrowRight,
  FaChartLine,
  FaLink,
  FaPen,
  FaQrcode,
} from "react-icons/fa";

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

const BARS = [35, 50, 42, 68, 55, 80, 65, 100];

const FEATURES = [
  {
    icon: FaPen,
    title: "Edit anytime",
    text: "Update your destination whenever you need. No need to reprint your QR code.",
  },
  {
    icon: FaLink,
    title: "Short links",
    text: "Get a clean, shareable short link automatically with every QR code.",
  },
  {
    icon: FaChartLine,
    title: "Scan analytics",
    text: "Understand your audience with scan statistics, devices and locations.",
  },
];

function QrGlyph() {
  return (
    <svg
      viewBox="0 0 9 9"
      className="h-24 w-24"
      shapeRendering="crispEdges"
      aria-label="Sample QR code"
    >
      {QR_PATTERN.flatMap((row, y) =>
        [...row].map((cell, x) =>
          cell === "1" ? (
            <rect
              key={`${x}-${y}`}
              x={x}
              y={y}
              width="1"
              height="1"
              fill="#1a1a1f"
            />
          ) : null
        )
      )}
    </svg>
  );
}

export default async function Home() {
  const { userId } = await auth();

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-col gap-24 px-5 py-12 sm:px-8 sm:py-20">

      {/* Hero */}
      <section className="grid items-center gap-12 lg:grid-cols-2">

        <div className="space-y-7">
          <span className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/70 px-4 py-2 text-xs font-semibold tracking-wider text-[var(--color-ink)]">
            <span className="h-2 w-2 rounded-full bg-green-500" />
            SMART QR MANAGEMENT
          </span>

          <div className="space-y-5">
            <h1 className="max-w-xl text-4xl font-bold leading-[1.12] tracking-tight text-[var(--color-ink)] sm:text-5xl lg:text-6xl">
              One QR code.
              <br />
              Endless possibilities.
            </h1>

            <p className="max-w-lg text-base leading-7 text-[var(--color-ink-70)] sm:text-lg">
              Create dynamic QR codes that you can edit, share and track
              anytime. No reprinting required.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/create" className="btn btn-primary">
              Create your QR
              <FaArrowRight className="text-xs" />
            </Link>

            <Link href="/dashboard" className="btn btn-secondary">
              View dashboard
            </Link>
          </div>

          <p className="text-sm text-[var(--color-ink-70)]">
            {userId ? (
              "Welcome back! Your QR workspace is ready."
            ) : (
              <>
                New here?{" "}
                <Link
                  href="/sign-up"
                  className="font-semibold text-[var(--color-ink)] underline underline-offset-4"
                >
                  Create a free account
                </Link>
              </>
            )}
          </p>
        </div>

        {/* Product Preview */}
        <div className="theme-card w-full rounded-3xl p-5 sm:p-7">

          <div className="flex items-center justify-between border-b border-black/5 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-butter)]">
                <FaQrcode className="text-lg" />
              </div>
              <div>
                <h2 className="font-semibold text-[var(--color-ink)]">
                  QR Overview
                </h2>
                <p className="text-xs text-[var(--color-ink-70)]">
                  Your campaign performance
                </p>
              </div>
            </div>

            <span className="theme-pill rounded-full px-3 py-1 text-xs font-semibold">
              Sample
            </span>
          </div>

          {/* QR Details */}
          <div className="mt-6 flex items-center gap-4 rounded-2xl bg-[#fffdf6] p-4">
            <div className="rounded-xl border border-black/10 bg-white p-2">
              <QrGlyph />
            </div>

            <div className="min-w-0 flex-1 space-y-2">
              <p className="truncate font-semibold text-[var(--color-ink)]">
                Spring Campaign
              </p>
              <p className="truncate text-sm text-[var(--color-ink-70)]">
                qr.co/launch
              </p>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-green-700">
                <span className="h-2 w-2 rounded-full bg-green-500" />
                Active
              </span>
            </div>
          </div>

          {/* Stats */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-[#f5faff] p-4">
              <p className="text-xs text-[var(--color-ink-70)]">
                Total scans
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                12,480
              </p>
              <p className="mt-1 text-xs font-medium text-green-700">
                +18.6% this week
              </p>
            </div>

            <div className="rounded-2xl bg-[#fff9ec] p-4">
              <p className="text-xs text-[var(--color-ink-70)]">
                Countries reached
              </p>
              <p className="mt-2 text-2xl font-bold tracking-tight text-[var(--color-ink)] sm:text-3xl">
                24
              </p>
              <p className="mt-1 text-xs text-[var(--color-ink-70)]">
                Global audience
              </p>
            </div>
          </div>

          {/* Chart */}
          <div className="mt-5 rounded-2xl border border-black/5 p-4">
            <div className="mb-5 flex items-center justify-between">
              <p className="text-sm font-semibold text-[var(--color-ink)]">
                Scan activity
              </p>
              <span className="text-xs text-[var(--color-ink-70)]">
                Last 7 days
              </span>
            </div>

            <div className="flex h-20 items-end justify-between gap-2">
              {BARS.map((height, index) => (
                <div key={index} className="flex h-full flex-1 items-end">
                  <div
                    className={`w-full rounded-t-md ${
                      index === BARS.length - 1
                        ? "bg-[var(--color-orange)]"
                        : "bg-[var(--color-sky)]"
                    }`}
                    style={{ height: `${height}%` }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between text-xs text-[var(--color-ink-70)]">
            <span>Dynamic QR preview</span>
            <span>Sample data</span>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="space-y-10">
        <div className="max-w-xl space-y-3">
          <p className="text-xs font-bold tracking-[0.18em] text-orange-700">
            BUILT FOR SIMPLICITY
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-[var(--color-ink)] sm:text-4xl">
            Everything you need.
            <br />
            Nothing you don't.
          </h2>

          <p className="text-sm leading-7 text-[var(--color-ink-70)]">
            Simple tools to create, manage and understand your QR codes.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div
              key={title}
              className="rounded-2xl border border-black/10 bg-white/80 p-6 transition-shadow hover:shadow-lg"
            >
              <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-butter)]">
                <Icon className="text-lg text-[var(--color-ink)]" />
              </div>

              <h3 className="mb-2 font-semibold text-[var(--color-ink)]">
                {title}
              </h3>

              <p className="text-sm leading-7 text-[var(--color-ink-70)]">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-[var(--color-ink)] p-8 sm:flex-row sm:items-center sm:p-12">
        <div className="max-w-lg space-y-3">
          <h2 className="text-2xl font-bold text-white sm:text-3xl">
            Ready to create your first QR?
          </h2>
          <p className="text-sm leading-7 text-white/65">
            Start creating smart, editable QR codes in just a few clicks.
          </p>
        </div>

        <Link href="/create" className="btn btn-primary shrink-0">
          Get started
          <FaArrowRight className="text-xs" />
        </Link>
      </section>
    </main>
  );
}
