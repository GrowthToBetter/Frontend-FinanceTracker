"use client";

import { FormEvent, useEffect, useState } from "react";
import { formatCurrency } from "@/lib/format";
import { savingsGoalService } from "@/service/savings-goal.service";
import { walletService } from "@/service/wallet.service";
import { SavingsGoal } from "@/type/savings-goal.type";
import { Wallet } from "@/type/wallet.type";

export default function SavingsGoalsPage() {
  const [goals, setGoals] = useState<SavingsGoal[]>([]);
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [currentAmount, setCurrentAmount] = useState("0");
  const [walletId, setWalletId] = useState("");
  const [deadline, setDeadline] = useState("");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editTarget, setEditTarget] = useState("");
  const [editCurrent, setEditCurrent] = useState("0");
  const [editWalletId, setEditWalletId] = useState("");
  const [editDeadline, setEditDeadline] = useState("");

  const reload = async () => {
    const [goalData, walletData] = await Promise.all([
      savingsGoalService.list(),
      walletService.list(),
    ]);
    setGoals(goalData);
    setWallets(walletData);
  };

  useEffect(() => {
    let active = true;
    Promise.all([savingsGoalService.list(), walletService.list()])
      .then(([goalData, walletData]) => {
        if (!active) return;
        setGoals(goalData);
        setWallets(walletData);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load savings goals"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const walletMap = new Map(wallets.map((w) => [w.id, w]));

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedTarget = Number(targetAmount);
    if (!Number.isInteger(parsedTarget) || parsedTarget <= 0) {
      setError("Target amount must be a positive whole number");
      return;
    }

    const parsedCurrent = Number(currentAmount);
    if (!walletId && (!Number.isInteger(parsedCurrent) || parsedCurrent < 0)) {
      setError("Current amount cannot be negative");
      return;
    }

    setSaving(true);
    try {
      await savingsGoalService.create({
        name: name.trim(),
        targetAmount: parsedTarget,
        ...(walletId
          ? { walletId: Number(walletId) }
          : { currentAmount: parsedCurrent }),
        ...(deadline
          ? { deadline: new Date(`${deadline}T23:59:59.000Z`).toISOString() }
          : {}),
      });
      setName("");
      setTargetAmount("");
      setCurrentAmount("0");
      setWalletId("");
      setDeadline("");
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create goal");
    } finally {
      setSaving(false);
    }
  };

  const handleUpdate = async (e: FormEvent, id: number) => {
    e.preventDefault();
    setError("");

    const parsedTarget = Number(editTarget);
    if (!Number.isInteger(parsedTarget) || parsedTarget <= 0) {
      setError("Target amount must be a positive whole number");
      return;
    }

    const linkedWallet = editWalletId ? walletMap.get(Number(editWalletId)) : undefined;
    const nextCurrent = linkedWallet
      ? Math.max(0, linkedWallet.balance)
      : Number(editCurrent);

    if (!Number.isInteger(nextCurrent) || nextCurrent < 0) {
      setError("Current amount cannot be negative");
      return;
    }

    setSaving(true);
    try {
      await savingsGoalService.update(id, {
        name: editName.trim(),
        targetAmount: parsedTarget,
        currentAmount: nextCurrent,
        walletId: editWalletId ? Number(editWalletId) : null,
        deadline: editDeadline
          ? new Date(`${editDeadline}T23:59:59.000Z`).toISOString()
          : null,
      });
      setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update goal");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (goal: SavingsGoal) => {
    if (!window.confirm(`Delete savings goal "${goal.name}"?`)) return;
    setError("");
    try {
      await savingsGoalService.remove(goal.id);
      if (editingId === goal.id) setEditingId(null);
      await reload();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete goal");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between border-b border-(--rule) pb-4">
        <h1 className="font-serif text-2xl font-semibold text-(--ink) sm:text-3xl">
          Savings Goals
        </h1>
        <span className="font-mono text-xs text-(--ink-muted)">
          {goals.length} total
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
            Add goal
          </h2>

          <form onSubmit={handleCreate} className="mt-4 space-y-4">
            <div className="space-y-1">
              <label htmlFor="goal-name" className="block text-sm font-medium text-(--ink)">
                Goal name
              </label>
              <input
                id="goal-name"
                type="text"
                required
                maxLength={255}
                placeholder="Goal name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={saving}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="goal-target" className="block text-sm font-medium text-(--ink)">
                Target amount (IDR)
              </label>
              <input
                id="goal-target"
                type="number"
                min={1}
                step={1}
                required
                placeholder="0"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                disabled={saving}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm tabular-nums text-(--ink)"
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="goal-wallet" className="block text-sm font-medium text-(--ink)">
                Wallet (optional)
              </label>
              <select
                id="goal-wallet"
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                disabled={saving}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
              >
                <option value="">Manual tracking (no wallet)</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name} ({formatCurrency(w.balance)})
                  </option>
                ))}
              </select>
            </div>

            {!walletId && (
              <div className="space-y-1">
                <label htmlFor="goal-current" className="block text-sm font-medium text-(--ink)">
                  Current amount (IDR)
                </label>
                <input
                  id="goal-current"
                  type="number"
                  min={0}
                  step={1}
                  required
                  value={currentAmount}
                  onChange={(e) => setCurrentAmount(e.target.value)}
                  disabled={saving}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm tabular-nums text-(--ink)"
                />
              </div>
            )}

            <div className="space-y-1">
              <label htmlFor="goal-deadline" className="block text-sm font-medium text-(--ink)">
                Deadline (optional)
              </label>
              <input
                id="goal-deadline"
                type="date"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                disabled={saving}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm text-(--ink)"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
            >
              {saving ? "Saving..." : "Create goal"}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-(--rule) bg-(--surface) p-5">
          <h2 className="border-b border-(--rule) pb-3 font-serif text-lg font-semibold text-(--ink)">
            Goal list
          </h2>

          {loading ? (
            <p className="mt-4 text-sm text-(--ink-muted)">Loading goals...</p>
          ) : goals.length === 0 ? (
            <p className="mt-4 text-sm text-(--ink-muted)">
              No savings goals yet. Add one using the form.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-(--rule)">
              {goals.map((goal) => {
                const linkedWallet = goal.walletId
                  ? walletMap.get(goal.walletId)
                  : undefined;
                const current = linkedWallet
                  ? Math.max(0, linkedWallet.balance)
                  : goal.currentAmount;
                const remaining = Math.max(0, goal.targetAmount - current);
                const percentage =
                  goal.targetAmount > 0
                    ? Number(((current / goal.targetAmount) * 100).toFixed(2))
                    : 0;
                const achieved = current >= goal.targetAmount;
                const width = Math.min(100, Math.max(0, percentage));

                return (
                  <li key={goal.id} className="space-y-2.5 py-4">
                    {editingId === goal.id ? (
                      <form
                        onSubmit={(e) => handleUpdate(e, goal.id)}
                        className="space-y-3"
                      >
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                          <input
                            aria-label="Goal name"
                            type="text"
                            required
                            autoFocus
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            disabled={saving}
                            className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                          />
                          <select
                            aria-label="Linked wallet"
                            value={editWalletId}
                            onChange={(e) => setEditWalletId(e.target.value)}
                            disabled={saving}
                            className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                          >
                            <option value="">Manual tracking (no wallet)</option>
                            {wallets.map((w) => (
                              <option key={w.id} value={w.id}>
                                {w.name} ({formatCurrency(w.balance)})
                              </option>
                            ))}
                          </select>
                          <input
                            aria-label="Target amount"
                            type="number"
                            min={1}
                            step={1}
                            required
                            value={editTarget}
                            onChange={(e) => setEditTarget(e.target.value)}
                            disabled={saving}
                            className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm tabular-nums text-(--ink)"
                          />
                          {!editWalletId && (
                            <input
                              aria-label="Current amount"
                              type="number"
                              min={0}
                              step={1}
                              required
                              value={editCurrent}
                              onChange={(e) => setEditCurrent(e.target.value)}
                              disabled={saving}
                              className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm tabular-nums text-(--ink)"
                            />
                          )}
                          <input
                            aria-label="Deadline"
                            type="date"
                            value={editDeadline}
                            onChange={(e) => setEditDeadline(e.target.value)}
                            disabled={saving}
                            className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3 font-mono text-sm text-(--ink)"
                          />
                        </div>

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
                            <p className="text-sm font-semibold text-(--ink)">
                              {goal.name}
                            </p>
                            <p className="text-xs text-(--ink-muted)">
                              {achieved ? "Achieved" : "In progress"}
                              {linkedWallet ? ` / ${linkedWallet.name}` : ""}
                              {goal.deadline ? ` / Due ${goal.deadline.slice(0, 10)}` : ""}
                            </p>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setError("");
                                setEditingId(goal.id);
                                setEditName(goal.name);
                                setEditTarget(String(goal.targetAmount));
                                setEditCurrent(String(current));
                                setEditWalletId(goal.walletId ? String(goal.walletId) : "");
                                setEditDeadline(goal.deadline ? goal.deadline.slice(0, 10) : "");
                              }}
                              className="min-h-11 rounded-md border border-(--control-border) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(goal)}
                              className="min-h-11 rounded-md border border-(--error-border) px-3.5 text-xs font-medium text-(--error-ink) hover:bg-(--error-bg)"
                            >
                              Delete
                            </button>
                          </div>
                        </div>

                        <div className="h-2 w-full rounded-sm bg-(--surface-subtle)">
                          <div
                            className="h-2 rounded-sm bg-(--accent)"
                            style={{ width: `${width}%` }}
                          />
                        </div>

                        <div className="flex flex-wrap justify-between gap-2 font-mono text-xs tabular-nums">
                          <span className="text-(--ink-muted)">
                            {formatCurrency(current)} / {formatCurrency(goal.targetAmount)}
                          </span>
                          <span className="text-(--ink)">
                            {percentage}% ({formatCurrency(remaining)} left)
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
