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
  const [showPassword, setShowPassword] = useState(false);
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
    <div className="min-h-dvh grid grid-cols-1 lg:grid-cols-[1.05fr_1fr]">
      <aside className="hidden lg:flex flex-col justify-between bg-(--accent) p-12 text-[#f6f4ee]">
        <p className="font-serif text-2xl font-semibold tracking-tight">
          FinanceTracker
        </p>

        <div className="max-w-md space-y-6">
          <h2 className="font-serif text-4xl font-medium leading-tight tracking-tight">
            Keep every account in one clear ledger.
          </h2>
          <p className="text-sm leading-relaxed text-(--accent-ink-muted)">
            Review monthly balances, daily cashflow totals, and wallet accounts
            from your FinanceTracker backend.
          </p>

          <dl className="space-y-4 border-t border-white/20 pt-6 text-sm">
            <div>
              <dt className="font-semibold text-[#f6f4ee]">Monthly summary</dt>
              <dd className="mt-0.5 text-(--accent-ink-muted)">
                Combined balance, monthly income, and monthly expense in IDR.
              </dd>
            </div>
            <div>
              <dt className="font-semibold text-[#f6f4ee]">Wallet register</dt>
              <dd className="mt-0.5 text-(--accent-ink-muted)">
                Create, rename, and manage cash, bank, e-wallet, and savings
                accounts.
              </dd>
            </div>
          </dl>
        </div>

        <p className="text-xs text-(--accent-ink-muted)">
          Personal finance ledger
        </p>
      </aside>

      <main className="flex flex-col justify-between px-4 py-6 sm:px-8 sm:py-10">
        <header className="border-b border-(--rule) pb-4 lg:hidden">
          <p className="font-serif text-xl font-semibold tracking-tight text-(--accent)">
            FinanceTracker
          </p>
        </header>

        <div className="my-auto py-8">
          <div className="mx-auto w-full max-w-md rounded-lg border border-(--rule) border-t-2 border-t-(--accent) bg-(--surface) p-6 sm:p-8">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-(--ink) sm:text-3xl">
              Sign in
            </h1>
            <p className="mt-1.5 text-sm text-(--ink-muted)">
              Enter your registered email and password to open your ledger.
            </p>

            {error && (
              <p
                role="alert"
                className="mt-5 rounded-md border border-(--error-border) bg-(--error-bg) px-3.5 py-2.5 text-sm text-(--error-ink)"
              >
                Error: {error}
              </p>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="email"
                  className="block text-sm font-medium text-(--ink)"
                >
                  Email address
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
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink) placeholder:text-(--ink-muted)"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="password"
                  className="block text-sm font-medium text-(--ink) "
                >
                  Password
                </label>
                <div className="relative">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    disabled={loading}
                    className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 pr-16 text-sm text-(--ink) placeholder:text-(--ink-muted)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-0 top-0 flex min-h-11 items-center px-3 text-xs font-medium text-(--ink-muted) hover:text-(--ink)"
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--accent-hover) disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign in to ledger"}
              </button>
            </form>

            <p className="mt-6 border-t border-(--rule) pt-5 text-sm text-(--ink-muted)">
              Need an account?{" "}
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center font-semibold text-(--accent) underline-offset-4 hover:underline"
              >
                Create an account
              </Link>
            </p>
          </div>
        </div>

        <footer className="text-xs text-(--ink-muted)">
          FinanceTracker Web Client
        </footer>
      </main>
    </div>
  );
}
