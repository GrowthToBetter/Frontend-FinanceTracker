"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TOKEN_KEY } from "@/lib/axios";
import { authService } from "@/service/auth.service";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (localStorage.getItem(TOKEN_KEY)) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);

    try {
      await authService.register({
        name: name.trim(),
        email: email.trim(),
        password,
      });
      router.replace("/login");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm rounded-lg border border-(--rule) border-t-2 border-t-(--accent) bg-(--surface) p-6 sm:p-8">
        <p className="font-serif text-lg font-semibold text-(--accent)">
          FinanceTracker
        </p>
        <h1 className="mt-2 font-serif text-2xl font-semibold text-(--ink)">
          Create account
        </h1>
        <p className="mt-1 text-sm text-(--ink-muted)">
          Register with your name, email, and password.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-md border border-(--error-border) bg-(--error-bg) px-3 py-2.5 text-sm text-(--error-ink)"
          >
            Error: {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1">
            <label htmlFor="name" className="block text-sm font-medium text-(--ink)">
              Name
            </label>
            <input
              id="name"
              type="text"
              required
              autoComplete="name"
              placeholder="Your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loading}
              className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="email" className="block text-sm font-medium text-(--ink)">
              Email
            </label>
            <input
              id="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="password" className="block text-sm font-medium text-(--ink)">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-5 border-t border-(--rule) pt-4 text-sm text-(--ink-muted)">
          Already registered?{" "}
          <Link
            href="/login"
            className="font-semibold text-(--accent) hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
