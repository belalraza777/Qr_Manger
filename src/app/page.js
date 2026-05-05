
import Link from "next/link";
import { cookies } from "next/headers";
import { verifyToken } from "@/lib/auth";
import LogoutButton from "@/components/LogoutButton";

export default async function Home() {
  // Read the auth cookie on the server.
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  let userEmail = null;

  if (token) {
    try {
      const payload = verifyToken(token);
      userEmail = payload?.email || null;
    } catch (error) {
      userEmail = null;
    }
  }

  // Simple landing content with auth links.
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-6 py-16">
      <div className="space-y-3">
        {/* Product title and tagline. */}
        <h1 className="text-3xl font-semibold">Dynamic QR Code SaaS</h1>
        <p className="text-sm text-neutral-500">
          Create short links, update destinations anytime, and track scans.
        </p>
      </div>

      {userEmail ? (
        <div className="space-y-3">
          {/* Logged-in view. */}
          <p className="text-sm text-neutral-600">Logged in as {userEmail}</p>
          <LogoutButton />
        </div>
      ) : (
        <div className="flex gap-3">
          {/* Primary auth actions. */}
          <Link
            className="rounded bg-black px-4 py-2 text-sm font-semibold text-white"
            href="/signup"
          >
            Sign up
          </Link>
          <Link
            className="rounded border border-neutral-300 px-4 py-2 text-sm font-semibold"
            href="/login"
          >
            Log in
          </Link>
        </div>
      )}
    </main>
  );
}
