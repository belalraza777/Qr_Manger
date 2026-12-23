
export default function Footer() {
  return (
    <footer className="border-t border-black/[0.08] bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-6 text-sm text-[var(--color-ink-70)] sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <span className="font-medium text-[var(--color-ink)]">
          © 2026 QR Manager. All rights reserved.
        </span>

        <nav className="flex flex-wrap gap-5">
          <a href="/privacy" className="transition-colors hover:text-[var(--color-ink)]">
            Privacy
          </a>
          <a href="/terms" className="transition-colors hover:text-[var(--color-ink)]">
            Terms
          </a>
          <a href="mailto:hello@qrmanager.com" className="transition-colors hover:text-[var(--color-ink)]">
            Contact
          </a>
        </nav>
      </div>
    </footer>
  );
}
