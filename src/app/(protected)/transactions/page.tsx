"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";
import { categoryService } from "@/service/category.service";
import { transactionService } from "@/service/transaction.service";
import { walletService } from "@/service/wallet.service";
import { Category } from "@/type/category.type";
import {
  Transaction,
  TransactionPaging,
  TransactionQuery,
  TransactionStatus,
  TransactionType,
} from "@/type/transaction.type";
import { Wallet } from "@/type/wallet.type";

const PAGE_SIZE = 10;

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [paging, setPaging] = useState<TransactionPaging>({
    page: 1,
    size: PAGE_SIZE,
    total_page: 0,
    total_items: 0,
  });
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [voidingId, setVoidingId] = useState<number | null>(null);
  const [confirmVoidId, setConfirmVoidId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [mode, setMode] = useState<"RECORD" | "TRANSFER">("RECORD");
  const [recordType, setRecordType] = useState<"EXPENSE" | "INCOME">("EXPENSE");
  const [fromWalletId, setFromWalletId] = useState("");
  const [toWalletId, setToWalletId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");

  const [filterType, setFilterType] = useState<"" | TransactionType>("");
  const [filterStatus, setFilterStatus] = useState<"" | TransactionStatus>("");
  const [filterWalletId, setFilterWalletId] = useState("");
  const [page, setPage] = useState(1);

  const buildQuery = (targetPage: number): TransactionQuery => ({
    page: targetPage,
    size: PAGE_SIZE,
    ...(filterType ? { type: filterType } : {}),
    ...(filterStatus ? { status: filterStatus } : {}),
    ...(filterWalletId ? { walletId: Number(filterWalletId) } : {}),
  });

  const refreshAll = async (targetPage: number) => {
    const [txRes, walletData] = await Promise.all([
      transactionService.list(buildQuery(targetPage)),
      walletService.list(),
    ]);
    setTransactions(txRes.data);
    setPaging(txRes.paging);
    setWallets(walletData);
  };

  useEffect(() => {
    let active = true;

    Promise.all([walletService.list(), categoryService.list()])
      .then(([walletData, categoryData]) => {
        if (!active) return;
        setWallets(walletData);
        setCategories(categoryData);
        if (walletData.length > 0) {
          setFromWalletId(String(walletData[0].id));
        }
        if (walletData.length > 1) {
          setToWalletId(String(walletData[1].id));
        }
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load account data"
          );
        }
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const query: TransactionQuery = {
      page,
      size: PAGE_SIZE,
      ...(filterType ? { type: filterType } : {}),
      ...(filterStatus ? { status: filterStatus } : {}),
      ...(filterWalletId ? { walletId: Number(filterWalletId) } : {}),
    };

    transactionService
      .list(query)
      .then((res) => {
        if (!active) return;
        setTransactions(res.data);
        setPaging(res.paging);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load transactions"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page, filterType, filterStatus, filterWalletId]);

  useEffect(() => {
    if (confirmVoidId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setConfirmVoidId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmVoidId]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedAmount = Number(amount);
    if (!Number.isInteger(parsedAmount) || parsedAmount <= 0) {
      setError("Amount must be a positive whole number");
      return;
    }

    const sourceId = Number(fromWalletId);
    if (!sourceId) {
      setError("Select a wallet first");
      return;
    }

    const isoDate = date ? new Date(`${date}T12:00:00.000Z`).toISOString() : undefined;
    const trimmedNote = note.trim() || undefined;

    if (mode === "TRANSFER") {
      const targetId = Number(toWalletId);
      if (!targetId) {
        setError("Select a destination wallet");
        return;
      }
      if (sourceId === targetId) {
        setError("Source and destination wallet cannot be the same");
        return;
      }

      setSubmitting(true);
      try {
        await transactionService.transfer({
          fromWalletId: sourceId,
          toWalletId: targetId,
          amount: parsedAmount,
          note: trimmedNote,
          date: isoDate,
        });
        setAmount("");
        setNote("");
        setPage(1);
        await refreshAll(1);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Transfer failed");
      } finally {
        setSubmitting(false);
      }
      return;
    }

    setSubmitting(true);
    try {
      await transactionService.create({
        fromWalletId: sourceId,
        categoryId: categoryId ? Number(categoryId) : undefined,
        type: recordType,
        amount: parsedAmount,
        note: trimmedNote,
        date: isoDate,
      });
      setAmount("");
      setNote("");
      setPage(1);
      await refreshAll(1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save transaction");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVoid = async (id: number) => {
    setError("");
    setVoidingId(id);
    try {
      await transactionService.voidTransaction(id);
      setConfirmVoidId(null);
      await refreshAll(page);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to void transaction");
    } finally {
      setVoidingId(null);
    }
  };

  const walletMap = new Map(wallets.map((w) => [w.id, w.name]));
  const categoryMap = new Map(categories.map((c) => [c.id, c.name]));

  const walletLabel = (tx: Transaction) => {
    const fromName = walletMap.get(tx.fromWalletId) || `Wallet #${tx.fromWalletId}`;
    if (tx.type === "TRANSFER" && tx.toWalletId) {
      const toName = walletMap.get(tx.toWalletId) || `Wallet #${tx.toWalletId}`;
      return `${fromName} -> ${toName}`;
    }
    return fromName;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-(--rule) pb-5">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-(--ink) sm:text-3xl">
            Transactions
          </h1>
          <p className="mt-1 text-sm text-(--ink-muted)">
            Record income or expenses, transfer between wallets, and void posted
            entries.
          </p>
        </div>

        <p className="font-mono text-xs text-(--ink-muted)">
          {paging.total_items} entries
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-(--error-border) bg-(--error-bg) px-4 py-3 text-sm text-(--error-ink)"
        >
          Error: {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[360px_1fr]">
        <section className="h-fit rounded-lg border border-(--rule) border-t-2 border-t-(--accent) bg-(--surface) p-5 sm:p-6">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              aria-pressed={mode === "RECORD"}
              onClick={() => {
                setMode("RECORD");
                setError("");
              }}
              className={`min-h-11 rounded-md border px-3 text-xs font-semibold transition-colors ${
                mode === "RECORD"
                  ? "border-(--accent) bg-(--accent-tint) text-(--accent)"
                  : "border-(--control-border) bg-(--surface) text-(--ink-muted) hover:bg-(--surface-subtle)"
              }`}
            >
              Income / Expense
            </button>
            <button
              type="button"
              aria-pressed={mode === "TRANSFER"}
              onClick={() => {
                setMode("TRANSFER");
                setError("");
              }}
              className={`min-h-11 rounded-md border px-3 text-xs font-semibold transition-colors ${
                mode === "TRANSFER"
                  ? "border-(--accent) bg-(--accent-tint) text-(--accent)"
                  : "border-(--control-border) bg-(--surface) text-(--ink-muted) hover:bg-(--surface-subtle)"
              }`}
            >
              Transfer
            </button>
          </div>

          {wallets.length === 0 ? (
            <div className="mt-5 space-y-3">
              <p className="text-sm text-(--ink-muted)">
                Create a wallet before recording transactions.
              </p>
              <Link
                href="/wallets"
                className="inline-flex min-h-11 items-center rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover)"
              >
                Go to wallets
              </Link>
            </div>
          ) : mode === "TRANSFER" && wallets.length < 2 ? (
            <div className="mt-5 space-y-3">
              <p className="text-sm text-(--ink-muted)">
                Add at least two wallets to transfer funds between accounts.
              </p>
              <Link
                href="/wallets"
                className="inline-flex min-h-11 items-center rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover)"
              >
                Add another wallet
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {mode === "RECORD" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="tx-type"
                    className="block text-sm font-medium text-(--ink)"
                  >
                    Type
                  </label>
                  <select
                    id="tx-type"
                    value={recordType}
                    onChange={(e) =>
                      setRecordType(e.target.value as "EXPENSE" | "INCOME")
                    }
                    disabled={submitting}
                    className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink)"
                  >
                    <option value="EXPENSE">EXPENSE</option>
                    <option value="INCOME">INCOME</option>
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="tx-from-wallet"
                  className="block text-sm font-medium text-(--ink)"
                >
                  {mode === "TRANSFER" ? "From wallet" : "Wallet"}
                </label>
                <select
                  id="tx-from-wallet"
                  required
                  value={fromWalletId}
                  onChange={(e) => setFromWalletId(e.target.value)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink)"
                >
                  {wallets.map((w) => (
                    <option key={w.id} value={w.id}>
                      {w.name} ({formatCurrency(w.balance)})
                    </option>
                  ))}
                </select>
              </div>

              {mode === "TRANSFER" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="tx-to-wallet"
                    className="block text-sm font-medium text-(--ink)"
                  >
                    To wallet
                  </label>
                  <select
                    id="tx-to-wallet"
                    required
                    value={toWalletId}
                    onChange={(e) => setToWalletId(e.target.value)}
                    disabled={submitting}
                    className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink)"
                  >
                    {wallets.map((w) => (
                      <option key={w.id} value={w.id}>
                        {w.name} ({formatCurrency(w.balance)})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {mode === "RECORD" && (
                <div className="space-y-1.5">
                  <label
                    htmlFor="tx-category"
                    className="block text-sm font-medium text-(--ink)"
                  >
                    Category (optional)
                  </label>
                  <select
                    id="tx-category"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    disabled={submitting}
                    className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink)"
                  >
                    <option value="">No category</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="tx-amount"
                  className="block text-sm font-medium text-(--ink)"
                >
                  Amount (IDR)
                </label>
                <input
                  id="tx-amount"
                  type="number"
                  min={1}
                  step={1}
                  required
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 font-mono text-sm tabular-nums text-(--ink)"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="tx-date"
                  className="block text-sm font-medium text-(--ink)"
                >
                  Date (optional)
                </label>
                <input
                  id="tx-date"
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 font-mono text-sm text-(--ink)"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="tx-note"
                  className="block text-sm font-medium text-(--ink)"
                >
                  Note (optional)
                </label>
                <input
                  id="tx-note"
                  type="text"
                  maxLength={255}
                  placeholder="Short description"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink) placeholder:text-(--ink-muted)"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--accent-hover) disabled:opacity-60"
              >
                {submitting
                  ? "Saving..."
                  : mode === "TRANSFER"
                    ? "Record transfer"
                    : recordType === "INCOME"
                      ? "Record income"
                      : "Record expense"}
              </button>
            </form>
          )}
        </section>

        <section className="rounded-lg border border-(--rule) bg-(--surface) p-5 sm:p-6">
          <div className="border-b border-(--rule) pb-4">
            <h2 className="font-serif text-xl font-semibold text-(--ink)">
              Ledger entries
            </h2>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <select
                aria-label="Filter by type"
                value={filterType}
                onChange={(e) => {
                  setFilterType(e.target.value as "" | TransactionType);
                  setPage(1);
                }}
                className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 text-xs text-(--ink)"
              >
                <option value="">All types</option>
                <option value="INCOME">INCOME</option>
                <option value="EXPENSE">EXPENSE</option>
                <option value="TRANSFER">TRANSFER</option>
              </select>

              <select
                aria-label="Filter by status"
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value as "" | TransactionStatus);
                  setPage(1);
                }}
                className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 text-xs text-(--ink)"
              >
                <option value="">All statuses</option>
                <option value="POSTED">POSTED</option>
                <option value="VOIDED">VOIDED</option>
              </select>

              <select
                aria-label="Filter by wallet"
                value={filterWalletId}
                onChange={(e) => {
                  setFilterWalletId(e.target.value);
                  setPage(1);
                }}
                className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 text-xs text-(--ink)"
              >
                <option value="">All wallets</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {loading ? (
            <p className="mt-5 text-sm text-(--ink-muted)">
              Loading transactions...
            </p>
          ) : transactions.length === 0 ? (
            <p className="mt-5 text-sm text-(--ink-muted)">
              No transactions match the current filter. Record an income,
              expense, or transfer using the form.
            </p>
          ) : (
            <>
              <ul className="mt-2 divide-y divide-(--rule)">
                {transactions.map((tx) => {
                  const isVoided = tx.status === "VOIDED";
                  const isConfirming = confirmVoidId === tx.id;
                  const isVoiding = voidingId === tx.id;
                  const categoryName = tx.categoryId
                    ? categoryMap.get(tx.categoryId) || `Category #${tx.categoryId}`
                    : null;

                  const amountColor = isVoided
                    ? "text-[var(--ink-muted)] line-through"
                    : tx.type === "INCOME"
                      ? "text-[var(--positive)]"
                      : tx.type === "EXPENSE"
                        ? "text-[var(--negative)]"
                        : "text-[var(--ink)]";

                  const amountPrefix =
                    tx.type === "INCOME"
                      ? "+"
                      : tx.type === "EXPENSE"
                        ? "-"
                        : "";

                  return (
                    <li
                      key={tx.id}
                      className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                          <span className="font-mono text-(--ink-muted)">
                            {tx.date.slice(0, 10)}
                          </span>
                          <span className="font-semibold text-(--ink)">
                            {tx.type}
                          </span>
                          {isVoided && (
                            <span className="rounded bg-(--surface-subtle) px-1.5 py-0.5 font-mono text-[11px] text-(--ink-muted)">
                              VOIDED
                            </span>
                          )}
                        </div>

                        <p className="truncate text-sm font-medium text-(--ink)">
                          {walletLabel(tx)}
                          {categoryName ? ` / ${categoryName}` : ""}
                        </p>

                        {tx.note && (
                          <p className="truncate text-xs text-(--ink-muted)">
                            {tx.note}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                        <span
                          className={`font-mono text-sm font-medium tabular-nums ${amountColor}`}
                        >
                          {amountPrefix}
                          {formatCurrency(tx.amount)}
                        </span>

                        {!isVoided &&
                          (isConfirming ? (
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                disabled={isVoiding}
                                onClick={() => handleVoid(tx.id)}
                                className="min-h-11 rounded-md bg-(--negative) px-3.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                              >
                                {isVoiding ? "Voiding..." : "Confirm void"}
                              </button>
                              <button
                                type="button"
                                disabled={isVoiding}
                                onClick={() => setConfirmVoidId(null)}
                                className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                              >
                                Cancel
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmVoidId(tx.id)}
                              className="min-h-11 rounded-md border border-(--error-border) bg-(--surface) px-3.5 text-xs font-medium text-(--error-ink) hover:bg-(--error-bg)"
                            >
                              Void
                            </button>
                          ))}
                      </div>
                    </li>
                  );
                })}
              </ul>

              {paging.total_page > 1 && (
                <div className="mt-4 flex items-center justify-between border-t border-(--rule) pt-4">
                  <span className="font-mono text-xs text-(--ink-muted)">
                    Page {paging.page} of {paging.total_page}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={page <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle) disabled:opacity-40"
                    >
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={page >= paging.total_page}
                      onClick={() =>
                        setPage((p) => Math.min(paging.total_page, p + 1))
                      }
                      className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle) disabled:opacity-40"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </section>
      </div>
    </div>
  );
}
