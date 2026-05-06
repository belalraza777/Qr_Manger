"use client";

import Link from "next/link";
import useUserStore from "@/store/userStore";

export default function ProfilePage() {
  const user = useUserStore((state) => state.user);

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-6 px-6 py-16">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold tracking-tight">Profile</h1>
        <p className="text-sm text-neutral-500">Your account details at a glance.</p>
      </header>

      <section className="rounded-3xl border border-neutral-200 bg-white p-6 shadow-sm">
        {user ? (
          <div className="space-y-4 text-sm">
            <div>
              <p className="text-neutral-500">Name</p>
              <p className="mt-1 text-base font-medium text-neutral-900">
                {user.name || "Not set"}
              </p>
            </div>
            <div>
              <p className="text-neutral-500">Email</p>
              <p className="mt-1 text-base font-medium text-neutral-900">{user.email}</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4 text-sm">
            <p className="text-neutral-600">You are not signed in.</p>
            <div className="flex gap-3">
              <Link className="rounded bg-black px-4 py-2 font-semibold text-white" href="/login">
                Log in
              </Link>
              <Link
                className="rounded border border-neutral-300 px-4 py-2 font-semibold"
                href="/signup"
              >
                Sign up
              </Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
