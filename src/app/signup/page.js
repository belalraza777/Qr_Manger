"use client";

import Link from "next/link";
import { useState } from "react";
import useUserStore from "@/store/userStore";
import { FaEnvelope, FaLock, FaUserPlus, FaUserCircle } from "react-icons/fa";
import toast from "react-hot-toast";

export default function SignupPage() {
  // Local form state and submit status.
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState({ type: "idle" });
  const setUser = useUserStore((state) => state.setUser);

  async function handleSubmit(event) {
    // Prevent native form submission and call the API route.
    event.preventDefault();
    setStatus({ type: "loading" });
    const toastId = toast.loading("Creating account...");

    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        setStatus({ type: "idle" });
        toast.error(data.message || "Signup failed.", { id: toastId });
        return;
      }

      setUser({
        name: data?.data?.name || name,
        email: data?.data?.email || email,
        token: data?.data?.token || "",
      });
      setStatus({ type: "idle" });
      toast.success("Account created. You are logged in.", { id: toastId });
    } catch (error) {
      setStatus({ type: "idle" });
      toast.error("Network error. Try again.", { id: toastId });
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col gap-6 px-4 py-10 sm:px-6 sm:py-16">
      <header className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-70)]">Get started</p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--color-ink)] sm:text-3xl">Create your account</h1>
        <p className="text-sm text-[var(--color-ink-70)]">Start managing dynamic QR codes.</p>
      </header>

      <form className="theme-card space-y-4 rounded-3xl p-6" onSubmit={handleSubmit}>
        <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
          <span className="inline-flex items-center gap-2">
            <FaUserCircle className="h-3.5 w-3.5 text-[var(--color-ink-70)]" />
            Name
          </span>
          <input
            className="input-base"
            type="text"
            name="name"
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
          <span className="inline-flex items-center gap-2">
            <FaEnvelope className="h-3.5 w-3.5 text-[var(--color-ink-70)]" />
            Email
          </span>
          <input
            className="input-base"
            type="email"
            name="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm text-[var(--color-ink)]">
          <span className="inline-flex items-center gap-2">
            <FaLock className="h-3.5 w-3.5 text-[var(--color-ink-70)]" />
            Password
          </span>
          <input
            className="input-base"
            type="password"
            name="password"
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>

        <button className="btn btn-primary" type="submit" disabled={status.type === "loading"}>
          <FaUserPlus className="h-4 w-4" />
          {status.type === "loading" ? "Creating..." : "Sign up"}
        </button>
      </form>

      <p className="text-sm text-[var(--color-ink-70)]">
        Already have an account? <Link className="font-semibold text-[var(--color-ink)]" href="/login">Log in</Link>
      </p>
    </main>
  );
}
