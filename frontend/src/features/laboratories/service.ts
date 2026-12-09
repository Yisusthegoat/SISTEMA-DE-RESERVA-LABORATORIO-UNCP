import { api } from "../../services/api";
import type { Availability, Laboratory, LaboratoryInput, LaboratoryPage, LaboratorySchedule } from "./types";

export const laboratoriesService = {
  list: async (params: { search: string; status: string; page: number; limit: number }) =>
    (await api.get<LaboratoryPage>("/laboratories", { params })).data,
  save: async (id: string | undefined, input: LaboratoryInput) =>
    id ? (await api.patch<Laboratory>(`/laboratories/${id}`, input)).data : (await api.post<Laboratory>("/laboratories", input)).data,
  availability: async (id: string, date: string) =>
    (await api.get<Availability>(`/laboratories/${id}/availability`, { params: { date } })).data,
  schedules: async (id: string, schedules: Omit<LaboratorySchedule, "id">[]) =>
    (await api.put<Laboratory>(`/laboratories/${id}/schedules`, { schedules })).data,
};
