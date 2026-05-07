export default function Footer() {
  return (
    <footer className="border-t border-[rgba(26,26,31,0.12)] bg-[rgba(255,240,166,0.6)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-6 py-6 text-sm text-[var(--color-ink-70)] sm:flex-row sm:items-center sm:justify-between">
        <span className="font-medium text-[var(--color-ink)]">© 2026 QR Manager</span>
        <div className="flex gap-4">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Contact</span>
        </div>
      </div>
    </footer>
  );
}
