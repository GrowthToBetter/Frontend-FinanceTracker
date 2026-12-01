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
    <main className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm rounded-xl border border-[#e3e0d6] bg-white p-6 sm:p-8">
        <p className="text-sm font-semibold text-[#1e4d3b]">FinanceTracker</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#181a18]">
          Create account
        </h1>
        <p className="mt-1 text-sm text-[#525752]">
          Register to start using FinanceTracker.
        </p>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg border border-[#fecdca] bg-[#fef3f2] px-3 py-2.5 text-sm text-[#912018]"
          >
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div className="space-y-1">
            <label htmlFor="name" className="block text-sm font-medium">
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
              className="min-h-11 w-full rounded-lg border border-[#c8c4b8] px-3 text-sm focus-visible:outline-2 focus-visible:outline-[#1e4d3b]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="email" className="block text-sm font-medium">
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
              className="min-h-11 w-full rounded-lg border border-[#c8c4b8] px-3 text-sm focus-visible:outline-2 focus-visible:outline-[#1e4d3b]"
            />
          </div>

          <div className="space-y-1">
            <label htmlFor="password" className="block text-sm font-medium">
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
              className="min-h-11 w-full rounded-lg border border-[#c8c4b8] px-3 text-sm focus-visible:outline-2 focus-visible:outline-[#1e4d3b]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="min-h-11 w-full rounded-lg bg-[#1e4d3b] px-4 text-sm font-semibold text-white hover:bg-[#15392b] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-5 border-t border-[#e3e0d6] pt-4 text-sm text-[#525752]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#1e4d3b] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}
