"use client";

import Link from "next/link";
import useUserStore from "@/store/userStore";
import { FaChartBar, FaHome, FaQrcode, FaSignInAlt, FaUserPlus, FaUserCircle } from "react-icons/fa";

export default function Header() {
  const user = useUserStore((state) => state.user);
  return (
    <header className="border-b border-[rgba(26,26,31,0.12)] bg-[var(--color-sky)]">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6 sm:py-4">
        <Link className="flex items-center gap-2 text-base font-semibold tracking-wide text-[var(--color-ink)] sm:text-lg" href="/">
          <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-white/70">
            <FaQrcode className="h-4 w-4" />
          </span>
          QR Manager
        </Link>
        <nav className="flex flex-wrap items-center gap-3 text-xs text-[var(--color-ink-70)] sm:gap-4 sm:text-sm">
          <Link className="inline-flex items-center gap-2 hover:text-[var(--color-ink)]" href="/">
            <FaHome className="h-3.5 w-3.5" />
            Home
          </Link>
          {user?.email ? (
            <>
              <Link className="inline-flex items-center gap-2 hover:text-[var(--color-ink)]" href="/create">
                <FaQrcode className="h-3.5 w-3.5" />
                Create
              </Link>
              <Link className="inline-flex items-center gap-2 hover:text-[var(--color-ink)]" href="/dashboard">
                <FaChartBar className="h-3.5 w-3.5" />
                Dashboard
              </Link>
              {/* Show the signed-in profile label even if the stored name is empty. */}
              <Link
                className="theme-pill inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium hover:bg-[var(--color-butter)]"
                href="/profile"
              >
                <FaUserCircle className="h-3.5 w-3.5" />
                {user?.name || "Profile"}
              </Link>
            </>
          ) : (
            <>
              <Link className="inline-flex items-center gap-2 hover:text-[var(--color-ink)]" href="/login">
                <FaSignInAlt className="h-3.5 w-3.5" />
                Log in
              </Link>
              <Link className="inline-flex items-center gap-2 hover:text-[var(--color-ink)]" href="/signup">
                <FaUserPlus className="h-3.5 w-3.5" />
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
