"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { formatCurrency } from "@/lib/format";
import { budgetService } from "@/service/budget.service";
import { categoryService } from "@/service/category.service";
import { Budget } from "@/type/budget.type";
import { Category } from "@/type/category.type";

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function BudgetsPage() {
  const now = new Date();
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [categoryId, setCategoryId] = useState("");
  const [amount, setAmount] = useState("");
  const [month, setMonth] = useState(String(now.getMonth() + 1));
  const [year, setYear] = useState(String(now.getFullYear()));

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editAmount, setEditAmount] = useState("");

  const reload = async () => setBudgets(await budgetService.list());

  useEffect(() => {
    let active = true;
    Promise.all([budgetService.list(), categoryService.list()])
      .then(([budgetData, categoryData]) => {
        if (!active) return;
        setBudgets(budgetData);
        setCategories(categoryData);
        if (categoryData.length > 0) setCategoryId(String(categoryData[0].id));
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Failed to load budgets");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    const parsedAmount = Number(amount);
    if (!Number.isInteger(parsedAmount) || parsedAmount <= 0) {
      setError("Amount must be a positive whole number");
      return;
    }

    setSaving(true);
    try {
      await budgetService.create({
        categoryId: Number(categoryId),
        amount: parsedAmount,
        month: Number(month),
        year: Number(year),
      });
      setAmount("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create budget");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: FormEvent, id: number) => {
    e.preventDefault();
    setError("");
    const parsedAmount = Number(editAmount);
    if (!Number.isInteger(parsedAmount) || parsedAmount <= 0) {
      setError("Amount must be a positive whole number");
      return;
    }

    setSaving(true);
    try {
      await budgetService.update(id, { amount: parsedAmount });
      setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update budget");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (budget: Budget) => {
    if (!window.confirm(`Delete budget for "${budget.categoryName}"?`)) return;
    setError("");
    try {
      await budgetService.remove(budget.id);
      if (editingId === budget.id) setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete budget");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between border-b border-(--rule) pb-4">
        <h1 className="font-serif text-2xl font-semibold text-(--ink) sm:text-3xl">
          Budgets
        </h1>
        <span className="font-mono text-xs text-(--ink-muted)">
          {budgets.length} total
        </span>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-(--error-border) bg-(--error-bg) px-4 py-3 text-sm text-(--error-ink)"
        >
          Error: {error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[340px_1fr]">
        <section className="h-fit rounded-lg border border-(--rule) border-t-2 border-t-(--accent) bg-(--surface) p-5">
          <h2 className="font-serif text-lg font-semibold text-(--ink)">
            Add budget
          </h2>

          {categories.length === 0 && !loading ? (
            <p className="mt-4 text-sm text-(--ink-muted)">
              Create a category first in{" "}
              <Link href="/categories" className="font-semibold text-(--accent) hover:underline">
                Categories
              </Link>
              .
            </p>
          ) : (
            <form onSubmit={handleCreate} className="mt-4 space-y-4">
              <div className="space-y-1">
                <label htmlFor="budget-category" className="block text-sm font-medium text-(--ink)">
                  Category
                </label>
                <select
                  id="budget-category"
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={saving || categories.length === 0}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="budget-amount" className="block text-sm font-medium text-(--ink)">
                  Limit (IDR)
                </label>
                <input
                  id="budget-amount"
                  type="number"
                  min={1}
                  step={1}
                  required
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  disabled={saving}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm tabular-nums text-(--ink)"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="budget-month" className="block text-sm font-medium text-(--ink)">
                    Month
                  </label>
                  <select
                    id="budget-month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    disabled={saving}
                    className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                  >
                    {MONTHS.map((label, i) => (
                      <option key={label} value={i + 1}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="budget-year" className="block text-sm font-medium text-(--ink)">
                    Year
                  </label>
                  <input
                    id="budget-year"
                    type="number"
                    min={2000}
                    max={2100}
                    required
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    disabled={saving}
                    className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm tabular-nums text-(--ink)"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={saving || categories.length === 0}
                className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
              >
                {saving ? "Saving..." : "Create budget"}
              </button>
            </form>
          )}
        </section>

        <section className="rounded-lg border border-(--rule) bg-(--surface) p-5">
          <h2 className="border-b border-(--rule) pb-3 font-serif text-lg font-semibold text-(--ink)">
            Monthly budgets
          </h2>

          {loading ? (
            <p className="mt-4 text-sm text-(--ink-muted)">Loading budgets...</p>
          ) : budgets.length === 0 ? (
            <p className="mt-4 text-sm text-(--ink-muted)">
              No budgets yet. Add one using the form.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-(--rule)">
              {budgets.map((budget) => {
                const isOver = budget.percentageUsed >= 100;
                const width = Math.min(100, Math.max(0, budget.percentageUsed));
                const period = `${MONTHS[budget.month - 1]?.slice(0, 3) || budget.month} ${budget.year}`;

                return (
                  <li key={budget.id} className="space-y-2.5 py-4">
                    {editingId === budget.id ? (
                      <form
                        onSubmit={(e) => handleUpdate(e, budget.id)}
                        className="flex flex-col gap-2 sm:flex-row sm:items-center"
                      >
                        <span className="text-sm font-medium text-(--ink)">
                          {budget.categoryName} ({period})
                        </span>
                        <input
                          aria-label="Limit amount"
                          type="number"
                          min={1}
                          step={1}
                          required
                          autoFocus
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          disabled={saving}
                          className="min-h-11 flex-1 rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm tabular-nums text-(--ink)"
                        />
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            disabled={saving}
                            className="min-h-11 rounded-md bg-(--accent) px-4 text-xs font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="min-h-11 rounded-md border border-(--control-border) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                          >
                            Cancel
                          </button>
                        </div>
                      </form>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-sm font-semibold text-(--ink)">
                              {budget.categoryName}
                            </span>
                            <span className="ml-2 font-mono text-xs text-(--ink-muted)">
                              {period}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setError("");
                                setEditingId(budget.id);
                                setEditAmount(String(budget.amount));
                              }}
                              className="min-h-11 rounded-md border border-(--control-border) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(budget)}
                              className="min-h-11 rounded-md border border-(--error-border) px-3.5 text-xs font-medium text-(--error-ink) hover:bg-(--error-bg)"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="h-2 w-full rounded-sm bg-(--surface-subtle)">
                          <div
                            className={`h-2 rounded-sm ${isOver ? "bg-(--negative)" : "bg-(--accent)"}`}
                            style={{ width: `${width}%` }}
                          />
                        </div>

                        <div className="flex flex-wrap justify-between gap-2 font-mono text-xs tabular-nums">
                          <span className="text-(--ink-muted)">
                            {formatCurrency(budget.usedAmount)} / {formatCurrency(budget.amount)}
                          </span>
                          <span className={isOver ? "font-medium text-(--negative)" : "text-(--ink)"}>
                            {isOver ? "Over budget" : "Used"} ({budget.percentageUsed}%)
                          </span>
                        </div>
                      </>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
