import { api } from "@/lib/axios";
import { ApiResponse } from "@/type/auth.type";
import { ReportExportJob, ReportExportPayload } from "@/type/report.type";

export const reportService = {
  async requestExport(payload: ReportExportPayload) {
    const { data } = await api.post<ApiResponse<ReportExportJob>>(
      "/reports/export",
      payload
    );
    return data.data;
  },

  async getExportJob(jobId: string) {
    const { data } = await api.get<ApiResponse<ReportExportJob>>(
      `/reports/export/${jobId}`
    );
    return data.data;
  },
};
