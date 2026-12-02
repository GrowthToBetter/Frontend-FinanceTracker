"use client";

import { FormEvent, useEffect, useState } from "react";
import { formatCurrency } from "@/lib/format";
import { walletService } from "@/service/wallet.service";
import { Wallet, WalletType } from "@/type/wallet.type";

const WALLET_TYPES: WalletType[] = ["CASH", "BANK", "EWALLET", "SAVINGS"];

export default function WalletsPage() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [error, setError] = useState("");

  const [name, setName] = useState("");
  const [type, setType] = useState<WalletType>("BANK");
  const [balance, setBalance] = useState("0");

  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [editType, setEditType] = useState<WalletType>("BANK");

  const reloadWallets = async () => {
    const data = await walletService.list();
    setWallets(data);
  };

  useEffect(() => {
    let active = true;

    walletService
      .list()
      .then((data) => {
        if (active) setWallets(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Failed to load wallets"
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

  useEffect(() => {
    if (confirmDeleteId === null && editingId === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setConfirmDeleteId(null);
        setEditingId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmDeleteId, editingId]);

  const startEdit = (wallet: Wallet) => {
    setError("");
    setConfirmDeleteId(null);
    setEditingId(wallet.id);
    setEditName(wallet.name);
    setEditType(wallet.type);
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const parsedBalance = Number(balance);
    if (!Number.isInteger(parsedBalance) || parsedBalance < 0) {
      setError("Initial balance must be a non-negative whole number");
      return;
    }

    setCreating(true);
    try {
      await walletService.create({
        name: name.trim(),
        type,
        balance: parsedBalance,
      });
      setName("");
      setType("BANK");
      setBalance("0");
      await reloadWallets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create wallet");
    } finally {
      setCreating(false);
    }
  };

  const handleUpdate = async (e: FormEvent, id: number) => {
    e.preventDefault();
    setError("");
    setUpdating(true);

    try {
      await walletService.update(id, {
        name: editName.trim(),
        type: editType,
      });
      setEditingId(null);
      await reloadWallets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update wallet");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (id: number) => {
    setError("");
    setDeletingId(id);
    try {
      await walletService.remove(id);
      setConfirmDeleteId(null);
      if (editingId === id) {
        setEditingId(null);
      }
      await reloadWallets();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete wallet");
    } finally {
      setDeletingId(null);
    }
  };

  const totalBalance = wallets.reduce((sum, wallet) => sum + wallet.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-(--rule) pb-5">
        <div>
          <h1 className="font-serif text-2xl font-semibold tracking-tight text-(--ink) sm:text-3xl">
            Wallets
          </h1>
          <p className="mt-1 text-sm text-(--ink-muted)">
            Add new accounts, update names or types, and remove zero-balance
            wallets.
          </p>
        </div>

        <div className="text-left sm:text-right">
          <p className="text-xs font-medium text-(--ink-muted)">
            Combined balance
          </p>
          <p className="mt-0.5 font-mono text-xl font-medium tabular-nums text-(--ink)">
            {formatCurrency(totalBalance)}
          </p>
        </div>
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
          <h2 className="font-serif text-xl font-semibold text-(--ink)">
            Add wallet
          </h2>
          <p className="mt-1 text-xs text-(--ink-muted)">
            Balance can be set once at creation.
          </p>

          <form onSubmit={handleCreate} className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="wallet-name"
                className="block text-sm font-medium text-(--ink)"
              >
                Wallet name
              </label>
              <input
                id="wallet-name"
                type="text"
                required
                maxLength={255}
                placeholder="Wallet name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                disabled={creating}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink) placeholder:text-(--ink-muted)"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="wallet-type"
                className="block text-sm font-medium text-(--ink) "
              >
                Account type
              </label>
              <select
                id="wallet-type"
                value={type}
                onChange={(e) => setType(e.target.value as WalletType)}
                disabled={creating}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-sm text-(--ink)"
              >
                {WALLET_TYPES.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="wallet-balance"
                className="block text-sm font-medium text-(--ink)"
              >
                Initial balance (IDR)
              </label>
              <input
                id="wallet-balance"
                type="number"
                min={0}
                step={1}
                required
                value={balance}
                onChange={(e) => setBalance(e.target.value)}
                disabled={creating}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3.5 font-mono text-sm tabular-nums text-(--ink)"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white transition-colors hover:bg-(--accent-hover)  disabled:opacity-60"
            >
              {creating ? "Creating..." : "Create wallet"}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-(--rule) bg-(--surface) p-5 sm:p-6">
          <div className="flex items-baseline justify-between border-b border-(--rule) pb-3">
            <h2 className="font-serif text-xl font-semibold text-(--ink)">
              Account register
            </h2>
            <span className="font-mono text-xs text-(--ink-muted)">
              {wallets.length} total
            </span>
          </div>

          {loading ? (
            <p className="mt-5 text-sm text-(--ink-muted)">
              Loading wallets...
            </p>
          ) : wallets.length === 0 ? (
            <p className="mt-5 text-sm text-(--ink-muted)">
              No wallets yet. Create your first account using the form.
            </p>
          ) : (
            <ul className="mt-2 divide-y divide-(--rule)">
              {wallets.map((wallet) => {
                const isEditing = editingId === wallet.id;
                const isConfirming = confirmDeleteId === wallet.id;
                const isDeleting = deletingId === wallet.id;

                if (isEditing) {
                  return (
                    <li
                      key={wallet.id}
                      className="my-2 rounded-md border border-(--accent) bg-(--accent-tint) p-4"
                    >
                      <form
                        onSubmit={(e) => handleUpdate(e, wallet.id)}
                        className="space-y-3"
                      >
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_150px]">
                          <div className="space-y-1">
                            <label
                              htmlFor={`edit-name-${wallet.id}`}
                              className="block text-xs font-medium text-(--ink)"
                            >
                              Wallet name
                            </label>
                            <input
                              id={`edit-name-${wallet.id}`}
                              type="text"
                              required
                              autoFocus
                              maxLength={255}
                              value={editName}
                              onChange={(e) => setEditName(e.target.value)}
                              disabled={updating}
                              className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                            />
                          </div>

                          <div className="space-y-1">
                            <label
                              htmlFor={`edit-type-${wallet.id}`}
                              className="block text-xs font-medium text-(--ink)"
                            >
                              Account type
                            </label>
                            <select
                              id={`edit-type-${wallet.id}`}
                              value={editType}
                              onChange={(e) =>
                                setEditType(e.target.value as WalletType)
                              }
                              disabled={updating}
                              className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                            >
                              {WALLET_TYPES.map((option) => (
                                <option key={option} value={option}>
                                  {option}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3">
                          <span className="text-xs text-(--ink-muted)">
                            Balance:{" "}
                            <span className="font-mono font-medium text-(--ink)">
                              {formatCurrency(wallet.balance)}
                            </span>
                          </span>

                          <div className="flex items-center gap-2">
                            <button
                              type="submit"
                              disabled={updating}
                              className="min-h-11 rounded-md bg-(--accent) px-4 text-xs font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
                            >
                              {updating ? "Saving..." : "Save changes"}
                            </button>
                            <button
                              type="button"
                              disabled={updating}
                              onClick={() => setEditingId(null)}
                              className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      </form>
                    </li>
                  );
                }

                return (
                  <li
                    key={wallet.id}
                    className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-(--ink)">
                        {wallet.name}
                      </p>
                      <p className="mt-0.5 text-xs text-(--ink-muted)">
                        {wallet.type}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
                      <span className="font-mono text-sm font-medium tabular-nums text-(--ink)">
                        {formatCurrency(wallet.balance)}
                      </span>

                      {isConfirming ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => handleDelete(wallet.id)}
                            className="min-h-11 rounded-md bg-(--negative) px-3.5 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-60"
                          >
                            {isDeleting ? "Deleting..." : "Confirm delete"}
                          </button>
                          <button
                            type="button"
                            disabled={isDeleting}
                            onClick={() => setConfirmDeleteId(null)}
                            className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(wallet)}
                            className="min-h-11 rounded-md border border-(--control-border) bg-(--surface) px-3.5 text-xs font-medium text-(--ink) hover:bg-(--surface-subtle)"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(wallet.id)}
                            className="min-h-11 rounded-md border border-(--error-border) bg-(--surface) px-3.5 text-xs font-medium text-(--error-ink) hover:bg-(--error-bg)"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>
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
