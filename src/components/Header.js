"use client";

import Link from "next/link";
import useUserStore from "@/store/userStore";
import LogoutButton from "@/components/LogoutButton";

export default function Header() {
  const user = useUserStore((state) => state.user);
  return (
    <header className="border-b border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link className="text-lg font-semibold" href="/">
          QR Manager
        </Link>
        <nav className="flex items-center gap-4 text-sm text-neutral-600">
          <Link className="hover:text-black" href="/">
            Home
          </Link>
          {user?.email ? (
            <>
              {/* Show the signed-in profile label even if the stored name is empty. */}
              <Link
                className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700 hover:text-black"
                href="/profile"
              >
                {user?.name || "Profile"}
              </Link>
              <Link className="hover:text-black" href="/create">
                Create
              </Link>
              <Link className="hover:text-black" href="/dashboard">
                Dashboard
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link className="hover:text-black" href="/login">
                Log in
              </Link>
              <Link className="hover:text-black" href="/signup">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
