
"use client";

import Link from "next/link";
import { UserButton, useUser } from "@clerk/nextjs";
import {
  FaChartBar,
  FaQrcode,
  FaSignInAlt,
  FaUserPlus,
} from "react-icons/fa";

export default function Header() {
  const { isLoaded, isSignedIn } = useUser();

  return (
    <header className="sticky top-0 z-50 border-b border-black/[0.07] bg-[#fffdf6]/90 backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-3 py-3 sm:px-8">

        {/* Brand */}
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-base font-bold tracking-tight text-[var(--color-ink)] sm:gap-2.5 sm:text-lg"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-ink)] text-white">
            <FaQrcode className="text-sm sm:text-base" />
          </span>
          QR Manager
        </Link>

        {/* Navigation */}
        <nav className="flex shrink-0 items-center gap-2 sm:gap-6">
          {isLoaded && isSignedIn ? (
            <>
              <Link
                href="/create"
                className="btn btn-primary !gap-0 !px-3 !py-2 !text-xs sm:!gap-2 sm:!px-4 sm:!text-sm"
              >
                <FaQrcode />
                <span className="hidden sm:inline">Create QR</span>
              </Link>

              <Link
                href="/dashboard"
                className="hidden items-center gap-2 text-sm font-medium text-[var(--color-ink-70)] transition-colors hover:text-[var(--color-ink)] sm:inline-flex"
              >
                <FaChartBar />
                Dashboard
              </Link>

              <UserButton />
            </>
          ) : isLoaded ? (
            <>
              <Link
                href="/sign-in"
                className="inline-flex items-center gap-2 whitespace-nowrap text-xs font-medium text-[var(--color-ink-70)] transition-colors hover:text-[var(--color-ink)] sm:text-sm"
              >
                <FaSignInAlt className="hidden sm:block" />
                Log in
              </Link>

              <Link
                href="/sign-up"
                className="btn btn-primary !gap-1.5 !px-3 !py-2 !text-xs sm:!gap-2 sm:!px-4 sm:!text-sm"
              >
                <FaUserPlus />
                Sign up
              </Link>
            </>
          ) : null}
        </nav>
      </div>
    </header>
  );
}
