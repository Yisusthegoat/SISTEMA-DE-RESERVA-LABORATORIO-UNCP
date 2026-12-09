import { api } from "../../services/api";
import type { Page } from "../resources/types";
import type { Loan } from "./types";
export const loansService = {
  list: async (params: object) => (await api.get<Page<Loan>>("/loans", { params })).data,
  create: async (data: { purpose: string; dueAt: string; observations: string; details: { equipmentId?: string; componentId?: string; quantity: number }[] }) => api.post("/loans", data),
  transition: async (id: string, action: "approve" | "reject" | "deliver" | "cancel", data: object) => api.post(`/loans/${id}/${action}`, data),
  registerReturn: async (id: string, details: { loanDetailId: string; good: number; damaged: number; missing: number; observations: string }[]) => api.post(`/loans/${id}/returns`, { details }),
};
