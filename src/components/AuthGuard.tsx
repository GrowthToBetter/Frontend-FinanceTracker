"use client";

import { ReactNode, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { TOKEN_KEY } from "@/lib/axios";
import { authService } from "@/service/auth.service";
import { User } from "@/type/auth.type";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/wallets", label: "Wallets" },
  { href: "/transactions", label: "Transactions" },
  { href: "/categories", label: "Categories" },
  { href: "/budgets", label: "Budgets" },
  { href: "/savings-goals", label: "Goals" },
  { href: "/reports", label: "Reports" },
  { href: "/notifications", label: "Notifications" },
];

export function AuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<User | null>(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) {
      router.replace("/login");
      return;
    }

    authService
      .getMe()
      .then((res) => setUser(res.data))
      .catch(() => {
        localStorage.removeItem(TOKEN_KEY);
        router.replace("/login");
      })
      .finally(() => setChecking(false));
  }, [router]);

  const handleLogout = async () => {
    await authService.logout();
    router.replace("/login");
  };

  if (checking || !user) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-4">
        <p className="text-sm text-(--ink-muted)">
          Verifying your FinanceTracker session...
        </p>
      </main>
    );
  }

  return (
    <div className="min-h-dvh">
      <header className="border-b border-(--rule) bg-(--surface)">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-5">
            <Link
              href="/dashboard"
              className="inline-flex min-h-11 items-center font-serif text-xl font-semibold tracking-tight text-(--accent)"
            >
              FinanceTracker
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-0.5 lg:flex">
              {NAV_ITEMS.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-11 items-center rounded-md px-2.5 text-sm font-medium transition-colors ${
                      active
                        ? "bg-(--accent-tint) text-(--accent)"
                        : "text-(--ink-muted) hover:bg-(--surface-subtle) hover:text-(--ink)"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-sm text-(--ink-muted) xl:inline">
              {user.name}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-4 text-sm font-medium text-(--ink) transition-colors hover:bg-(--surface-subtle) active:bg-(--rule)"
            >
              Sign out
            </button>
          </div>
        </div>

        <nav
          aria-label="Mobile navigation"
          className="flex flex-wrap gap-1 border-t border-(--rule) px-4 py-2 lg:hidden"
        >
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-11 items-center rounded-md px-3 text-sm font-medium transition-colors ${
                  active
                    ? "bg-(--accent-tint) text-(--accent)"
                    : "text-(--ink-muted) hover:bg-(--surface-subtle) hover:text-(--ink)"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-8">
        {children}
      </main>
    </div>
  );
}
