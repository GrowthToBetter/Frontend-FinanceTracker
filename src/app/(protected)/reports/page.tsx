"use client";

import { FormEvent, useEffect, useState } from "react";
import { categoryService } from "@/service/category.service";
import { reportService } from "@/service/report.service";
import { walletService } from "@/service/wallet.service";
import { Category } from "@/type/category.type";
import { ReportExportJob, ReportFormat } from "@/type/report.type";
import { TransactionStatus, TransactionType } from "@/type/transaction.type";
import { Wallet } from "@/type/wallet.type";

export default function ReportsPage() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [format, setFormat] = useState<ReportFormat>("CSV");
  const [type, setType] = useState<"" | TransactionType>("");
  const [status, setStatus] = useState<"" | TransactionStatus>("");
  const [walletId, setWalletId] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [job, setJob] = useState<ReportExportJob | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([walletService.list(), categoryService.list()])
      .then(([walletData, categoryData]) => {
        if (!active) return;
        setWallets(walletData);
        setCategories(categoryData);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!job || job.status !== "PENDING") return;

    let active = true;
    const poll = () => {
      reportService
        .getExportJob(job.jobId)
        .then((nextJob) => {
          if (active) setJob(nextJob);
        })
        .catch((err) => {
          if (active) {
            window.clearInterval(timer);
            setError(err instanceof Error ? err.message : "Failed to check export status");
          }
        });
    };

    const timer = window.setInterval(poll, 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [job]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const queued = await reportService.requestExport({
        format,
        ...(type ? { type } : {}),
        ...(status ? { status } : {}),
        ...(walletId ? { walletId: Number(walletId) } : {}),
        ...(categoryId ? { categoryId: Number(categoryId) } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      });
      setJob(queued);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to request export");
    } finally {
      setSubmitting(false);
    }
  };

  const formattedContent = () => {
    if (!job || job.content === null || job.content === undefined) return "";
    if (typeof job.content === "string") return job.content;
    return JSON.stringify(job.content, null, 2);
  };

  const handleDownload = () => {
    if (!job || job.status !== "COMPLETED") return;
    const text = formattedContent();
    const mime = job.format === "CSV" ? "text/csv;charset=utf-8" : "application/json;charset=utf-8";
    const ext = job.format === "CSV" ? "csv" : "json";
    const blob = new Blob([text], { type: mime });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `transactions-report-${job.jobId.slice(0, 8)}.${ext}`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const previewText = formattedContent();

  return (
    <div className="space-y-6">
      <div className="border-b border-(--rule) pb-4">
        <h1 className="font-serif text-2xl font-semibold text-(--ink) sm:text-3xl">
          Report Export
        </h1>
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
            Export transactions
          </h2>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="space-y-1">
              <label htmlFor="report-format" className="block text-sm font-medium text-(--ink)">
                Format
              </label>
              <select
                id="report-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as ReportFormat)}
                disabled={submitting}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
              >
                <option value="CSV">CSV</option>
                <option value="JSON">JSON</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="report-type" className="block text-sm font-medium text-(--ink)">
                  Type
                </label>
                <select
                  id="report-type"
                  value={type}
                  onChange={(e) => setType(e.target.value as "" | TransactionType)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                >
                  <option value="">All</option>
                  <option value="INCOME">INCOME</option>
                  <option value="EXPENSE">EXPENSE</option>
                  <option value="TRANSFER">TRANSFER</option>
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="report-status" className="block text-sm font-medium text-(--ink)">
                  Status
                </label>
                <select
                  id="report-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value as "" | TransactionStatus)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
                >
                  <option value="">All</option>
                  <option value="POSTED">POSTED</option>
                  <option value="VOIDED">VOIDED</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="report-wallet" className="block text-sm font-medium text-(--ink)">
                Wallet (optional)
              </label>
              <select
                id="report-wallet"
                value={walletId}
                onChange={(e) => setWalletId(e.target.value)}
                disabled={submitting}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
              >
                <option value="">All wallets</option>
                {wallets.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label htmlFor="report-category" className="block text-sm font-medium text-(--ink)">
                Category (optional)
              </label>
              <select
                id="report-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={submitting}
                className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-3 text-sm text-(--ink)"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="report-start" className="block text-sm font-medium text-(--ink)">
                  Start date
                </label>
                <input
                  id="report-start"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-2.5 font-mono text-xs text-(--ink)"
                />
              </div>

              <div className="space-y-1">
                <label htmlFor="report-end" className="block text-sm font-medium text-(--ink)">
                  End date
                </label>
                <input
                  id="report-end"
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  disabled={submitting}
                  className="min-h-11 w-full rounded-md border border-(--control-border) bg-(--surface) px-2.5 font-mono text-xs text-(--ink)"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="min-h-11 w-full rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover) disabled:opacity-60"
            >
              {submitting ? "Queueing..." : "Generate export"}
            </button>
          </form>
        </section>

        <section className="rounded-lg border border-(--rule) bg-(--surface) p-5">
          <h2 className="border-b border-(--rule) pb-3 font-serif text-lg font-semibold text-(--ink)">
            Export status
          </h2>

          {!job ? (
            <p className="mt-4 text-sm text-(--ink-muted)">
              Select a format and optional filters, then click Generate export.
            </p>
          ) : (
            <div className="mt-4 space-y-4">
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3 text-sm">
                <div>
                  <dt className="text-xs text-(--ink-muted)">Status</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-(--ink)">
                    {job.status}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-(--ink-muted)">Format</dt>
                  <dd className="mt-0.5 font-mono text-(--ink)">{job.format}</dd>
                </div>
                <div>
                  <dt className="text-xs text-(--ink-muted)">Records</dt>
                  <dd className="mt-0.5 font-mono text-(--ink)">
                    {job.totalRecords ?? 0}
                  </dd>
                </div>
              </dl>

              <p className="break-all font-mono text-xs text-(--ink-muted)">
                Job ID: {job.jobId}
              </p>

              {job.status === "PENDING" && (
                <p className="text-sm text-(--ink-muted)">
                  Processing export job... checking status automatically.
                </p>
              )}

              {job.status === "FAILED" && (
                <p
                  role="alert"
                  className="rounded-md border border-(--error-border) bg-(--error-bg) px-3 py-2 text-sm text-(--error-ink)"
                >
                  Export job failed. Please try generating again.
                </p>
              )}

              {job.status === "COMPLETED" && (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={handleDownload}
                    className="min-h-11 rounded-md bg-(--accent) px-4 text-sm font-semibold text-white hover:bg-(--accent-hover)"
                  >
                    Download {job.format}
                  </button>

                  {previewText && (
                    <pre className="max-h-80 overflow-auto rounded-md border border-(--rule) bg-(--canvas) p-3 font-mono text-xs text-(--ink)">
                      {previewText.slice(0, 4000)}
                      {previewText.length > 4000 ? "\n..." : ""}
                    </pre>
                  )}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
