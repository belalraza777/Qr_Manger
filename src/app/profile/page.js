"use client";

import Link from "next/link";
import useUserStore from "@/store/userStore";
import { FaEnvelope, FaSignInAlt, FaUserCircle, FaUserPlus } from "react-icons/fa";
import LogoutButton from "@/components/LogoutButton";
import { useProtectedRoute } from "@/hooks/useProtectedRoute";

export default function ProfilePage() {
  useProtectedRoute();
  const user = useUserStore((state) => state.user);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 px-4 py-10 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-70)]">Account</p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">Profile</h1>
        <p className="text-sm text-[var(--color-ink-70)]">Your account details at a glance.</p>
      </header>

      <section className="theme-card rounded-3xl p-6">
        {user ? (
          <div className="space-y-4 text-sm">
            <div>
              <p className="inline-flex items-center gap-2 text-[var(--color-ink-70)]">
                <FaUserCircle className="h-3.5 w-3.5" />
                Name
              </p>
              <p className="mt-1 text-base font-medium text-[var(--color-ink)]">
                {user.name || "Not set"}
              </p>
            </div>
            <div>
              <p className="inline-flex items-center gap-2 text-[var(--color-ink-70)]">
                <FaEnvelope className="h-3.5 w-3.5" />
                Email
              </p>
              <p className="mt-1 text-base font-medium text-[var(--color-ink)]">{user.email}</p>
            </div>
            <div className="pt-2">
              <LogoutButton />
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-sm">
            <p className="text-[var(--color-ink-70)]">You are not signed in.</p>
            <div className="flex gap-3">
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
