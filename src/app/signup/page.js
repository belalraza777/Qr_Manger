"use client";

import Link from "next/link";
import { useState } from "react";
import useUserStore from "@/store/userStore";

export default function SignupPage() {
  // Local form state and submit status.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState({ type: "idle", message: "" });
  const setUser = useUserStore((state) => state.setUser);

  async function handleSubmit(event) {
    // Prevent native form submission and call the API route.
    event.preventDefault();
    setStatus({ type: "loading", message: "Creating account..." });

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus({ type: "error", message: data.message || "Signup failed." });
        return;
      }

      setUser({
        name: data?.data?.name || name,
        email: data?.data?.email || email,
        token: data?.data?.token || "",
      });
      setStatus({ type: "success", message: "Account created. You are logged in." });
    } catch (error) {
      setStatus({ type: "error", message: "Network error. Try again." });
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-6 py-16">
      <header className="space-y-2">
        <h1 className="text-2xl font-semibold">Create your account</h1>
        <p className="text-sm text-neutral-500">Start managing dynamic QR codes.</p>
      </header>

      <form className="space-y-4" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm">
          Name
          <input
            className="rounded border border-neutral-300 px-3 py-2"
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Email
          <input
            className="rounded border border-neutral-300 px-3 py-2"
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          Password
          <input
            className="rounded border border-neutral-300 px-3 py-2"
            type="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        <button
          className="rounded bg-black px-4 py-2 text-sm font-semibold text-white"
          type="submit"
          disabled={status.type === "loading"}
        >
          {status.type === "loading" ? "Creating..." : "Sign up"}
        </button>
      </form>

      {status.type !== "idle" ? (
        // Inline status feedback for users.
        <p
          className={`text-sm ${
            status.type === "error" ? "text-red-600" : "text-green-600"
          }`}
        >
          {status.message}
        </p>
      ) : null}

      <p className="text-sm text-neutral-500">
        Already have an account? <Link href="/login">Log in</Link>
      </p>
    </main>
  );
}
