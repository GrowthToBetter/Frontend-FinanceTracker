"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { TOKEN_KEY } from "@/lib/axios";
import { authService } from "@/service/auth.service";

export default function LoginPage() {
  const router = useRouter();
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
    setLoading(true);

    try {
      await authService.login({ email: email.trim(), password });
      router.replace("/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign in failed");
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
          Sign in
        </h1>
        <p className="mt-1 text-sm text-(--ink-muted)">
          Enter your email and password to continue.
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
              autoComplete="current-password"
              placeholder="Enter your password"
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
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-5 border-t border-(--rule) pt-4 text-sm text-(--ink-muted)">
          No account yet?{" "}
          <Link
            href="/register"
            className="font-semibold text-(--accent) hover:underline"
          >
            Create account
          </Link>
        </p>
      </div>
    </main>
  );
}
