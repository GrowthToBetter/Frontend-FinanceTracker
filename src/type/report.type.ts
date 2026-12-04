import { TransactionStatus, TransactionType } from "@/type/transaction.type";

export type ReportFormat = "CSV" | "JSON";

export type ReportJobStatus = "PENDING" | "COMPLETED" | "FAILED";

export interface ReportExportPayload {
  format: ReportFormat;
  type?: TransactionType;
  status?: TransactionStatus;
  walletId?: number;
  categoryId?: number;
  startDate?: string;
  endDate?: string;
}

export interface ReportExportJob {
  jobId: string;
  format: ReportFormat;
  status: ReportJobStatus;
  totalRecords?: number;
  content?: string | unknown[] | null;
  createdAt: string;
  completedAt?: string | null;
}
