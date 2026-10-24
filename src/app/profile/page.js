"use client";

import Link from "next/link";
import useUserStore from "@/store/userStore";
import { FaSignInAlt, FaUserPlus } from "react-icons/fa";
import LogoutButton from "@/components/LogoutButton";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";

export default function ProfilePage() {
  useProtectedRoute();
  const user = useUserStore((state) => state.user);

  // First letter of the name (or email) for the avatar.
  const initial = (user?.name || user?.email || "?").charAt(0).toUpperCase();

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6 sm:py-16">
      <h1 className="text-3xl font-semibold tracking-tight text-[var(--color-ink)]">
        Profile
      </h1>

      <section className="theme-card rounded-3xl p-6 sm:p-8">
        {user ? (
          <div className="flex flex-col items-center gap-6 text-center sm:flex-row sm:text-left">
            <div
              className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full border border-[rgba(26,26,31,0.18)] text-3xl font-semibold text-[var(--color-ink)]"
              style={{ background: "var(--color-butter)" }}
              aria-hidden="true"
            >
              {initial}
            </div>

            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-xl font-semibold text-[var(--color-ink)]">
                {user.name || "No name set"}
              </p>
              <p className="break-all text-sm text-[var(--color-ink-70)]">
                {user.email}
              </p>
            </div>

            <LogoutButton />
          </div>
        ) : (
          <div className="space-y-5">
            <p className="text-[var(--color-ink-70)]">
              Log in to see your account.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link className="btn btn-primary" href="/login">
                <FaSignInAlt className="h-4 w-4" />
                Log in
              </Link>
              <Link className="btn btn-secondary" href="/signup">
                <FaUserPlus className="h-4 w-4" />
                Sign up
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}