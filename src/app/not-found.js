import Link from "next/link";
import { FaHome } from "react-icons/fa";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] w-full max-w-3xl items-center justify-center px-4 py-12 sm:px-6">
      <section
        className="theme-card w-full rounded-3xl p-8 text-center sm:p-12"
        aria-labelledby="not-found-title"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-70)]">
          Error 404
        </p>
        <h1
          id="not-found-title"
          className="mt-3 text-3xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-4xl"
        >
          Page not found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm text-[var(--color-ink-70)] sm:text-base">
          This page may have moved or the address may be incorrect.
        </p>
        <Link className="btn btn-primary mt-7" href="/">
          <FaHome className="h-4 w-4" />
          Back to home
        </Link>
      </section>
    </main>
  );
}