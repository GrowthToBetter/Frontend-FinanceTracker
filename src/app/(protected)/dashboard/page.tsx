"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";
import { dashboardService } from "@/service/dashboard.service";
import { CashflowItem, DashboardSummary } from "@/type/dashboard.type";

export default function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [cashflow, setCashflow] = useState<CashflowItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchData = () => {
    setLoading(true);
    setError("");
    Promise.all([dashboardService.getSummary(), dashboardService.getCashflow()])
      .then(([summaryData, cashflowData]) => {
        setSummary(summaryData);
        setCashflow(cashflowData);
      })
      .catch((err) => {
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard"
        );
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    let active = true;

    Promise.all([dashboardService.getSummary(), dashboardService.getCashflow()])
      .then(([summaryData, cashflowData]) => {
        if (!active) return;
        setSummary(summaryData);
        setCashflow(cashflowData);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof Error ? err.message : "Failed to load dashboard"
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <p className="py-8 text-sm text-(--ink-muted)">
        Loading monthly summary and cashflow...
      </p>
    );
  }

  if (error || !summary) {
    return (
      <div
        role="alert"
        className="rounded-lg border border-(--error-border) bg-(--error-bg) p-5 text-sm text-(--error-ink)"
      >
        <p className="font-medium">
          Could not load dashboard data: {error || "Unknown error"}
        </p>
        <button
          type="button"
          onClick={fetchData}
          className="mt-4 min-h-11 rounded-md border border-(--error-ink) bg-(--surface) px-4 text-sm font-medium text-(--error-ink) hover:bg-(--error-bg)  "
        >
          Retry request
        </button>
      </div>
    );
  }

  const maxDailyValue = Math.max(
    1,
    ...cashflow.map((item) => Math.max(item.income, item.expense))
  );

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-lg border border-(--rule) bg-(--surface)">
        <div className="bg-(--accent) px-5 py-6 text-[#f6f4ee] sm:px-7 sm:py-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h1 className="text-sm font-medium text-(--accent-ink-muted)">
              Total balance across all wallets
            </h1>
            <p className="font-mono text-xs text-(--accent-ink-muted)">
              {summary.walletsCount} wallets / {summary.activeBudgetsCount}{" "}
              active budgets
            </p>
          </div>
          <p className="mt-2 font-mono text-3xl font-medium tracking-tight tabular-nums sm:text-4xl">
            {formatCurrency(summary.totalBalance)}
          </p>
        </div>

        <div className="grid grid-cols-1 divide-y divide-(--rule) sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="px-5 py-4 sm:px-7">
            <p className="text-xs font-medium text-(--ink-muted)">
              Monthly income
            </p>
            <p className="mt-1 font-mono text-xl font-medium tabular-nums text-(--positive)">
              + {formatCurrency(summary.monthlyIncome)}
            </p>
          </div>
          <div className="px-5 py-4 sm:px-7">
            <p className="text-xs font-medium text-(--ink-muted)">
              Monthly expense
            </p>
            <p className="mt-1 font-mono text-xl font-medium tabular-nums text-(--negative)">
              - {formatCurrency(summary.monthlyExpense)}
            </p>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.45fr_1fr]">
        <section className="rounded-lg border border-(--rule) bg-(--surface) p-5 sm:p-6">
          <div className="border-b border-(--rule) pb-3">
            <h2 className="font-serif text-xl font-semibold text-(--ink)">
              Daily cashflow
            </h2>
            <p className="mt-0.5 text-sm text-(--ink-muted)">
              Posted income and expense totals grouped by date.
            </p>
          </div>

          {cashflow.length === 0 ? (
            <p className="mt-5 text-sm leading-relaxed text-(--ink-muted)">
              No posted income or expense transactions yet. Daily cashflow rows
              will appear once transactions are recorded.
            </p>
          ) : (
            <div className="mt-4 divide-y divide-(--rule)">
              <div className="hidden grid-cols-[100px_1fr_1fr_120px] gap-4 pb-2 text-xs font-medium text-(--ink-muted) md:grid">
                <span>Date</span>
                <span>Income</span>
                <span>Expense</span>
                <span className="text-right">Net</span>
              </div>

              {cashflow.map((item) => {
                const incomeWidth = Math.round(
                  (item.income / maxDailyValue) * 100
                );
                const expenseWidth = Math.round(
                  (item.expense / maxDailyValue) * 100
                );

                return (
                  <div
                    key={item.date}
                    className="grid grid-cols-1 gap-3 py-3.5 md:grid-cols-[100px_1fr_1fr_120px] md:items-start md:gap-4"
                  >
                    <div className="flex items-baseline justify-between gap-2 md:block">
                      <span className="font-mono text-xs font-medium text-(--ink)">
                        {item.date}
                      </span>
                      <span
                        className={`font-mono text-xs font-medium tabular-nums md:hidden ${
                          item.net >= 0
                            ? "text-(--positive)"
                            : "text-(--negative)"
                        }`}
                      >
                        Net {item.net >= 0 ? "+" : "-"}
                        {formatCurrency(Math.abs(item.net))}
                      </span>
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between gap-2 md:block">
                        <span className="text-xs text-(--ink-muted) md:hidden">
                          Income
                        </span>
                        <span className="font-mono text-xs tabular-nums text-(--positive)">
                          +{formatCurrency(item.income)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-sm bg-(--surface-subtle)">
                        <div
                          className="h-1.5 rounded-sm bg-(--positive)"
                          style={{ width: `${incomeWidth}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex items-baseline justify-between gap-2 md:block">
                        <span className="text-xs text-(--ink-muted) md:hidden">
                          Expense
                        </span>
                        <span className="font-mono text-xs tabular-nums text-(--negative)">
                          -{formatCurrency(item.expense)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full rounded-sm bg-(--surface-subtle)">
                        <div
                          className="h-1.5 rounded-sm bg-(--negative)"
                          style={{ width: `${expenseWidth}%` }}
                        />
                      </div>
                    </div>

                    <p
                      className={`hidden text-right font-mono text-xs font-medium tabular-nums md:block ${
                        item.net >= 0
                          ? "text-(--positive)"  
                          : "text-(--negative)"
                      }`}
                    >
                      {item.net >= 0 ? "+" : "-"}
                      {formatCurrency(Math.abs(item.net))}
                    </p>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="h-fit rounded-lg border border-(--rule) bg-(--surface) p-5 sm:p-6">
          <div className="flex items-center justify-between gap-2 border-b border-(--rule) pb-3">
            <h2 className="font-serif text-xl font-semibold text-(--ink)">
              Wallets
            </h2>
            <Link
              href="/wallets"
              className="inline-flex min-h-11 items-center rounded-md px-3 text-sm font-semibold text-(--accent) hover:bg-(--accent-tint)"
            > 
              Manage wallets
            </Link>
          </div>

          {summary.wallets.length === 0 ? (
            <div className="mt-5 space-y-3">
              <p className="text-sm text-(--ink-muted)">
                No wallets recorded yet. Add a cash, bank, e-wallet, or savings
                account to start tracking balances.
              </p>
              <Link
                href="/wallets"
                className="inline-flex min-h-11 items-center rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover)"
              >
                Add first wallet
              </Link>
            </div>
          ) : (
            <ul className="mt-2 divide-y divide-(--rule)">
              {summary.wallets.map((wallet) => (
                <li
                  key={wallet.id}
                  className="flex items-center justify-between gap-3 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-(--ink)">
                      {wallet.name}
                    </p>
                    <p className="mt-0.5 text-xs text-(--ink-muted)">
                      {wallet.type}
                    </p>
                  </div>
                  <p className="shrink-0 font-mono text-sm font-medium tabular-nums text-(--ink)">
                    {formatCurrency(wallet.balance)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
