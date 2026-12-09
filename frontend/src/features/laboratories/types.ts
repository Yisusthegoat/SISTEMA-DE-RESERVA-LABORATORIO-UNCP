export type LaboratoryStatus = "ACTIVE" | "MAINTENANCE" | "INACTIVE";

export interface LaboratorySchedule {
  id: string;
  weekday: number;
  startTime: string;
  endTime: string;
}

export interface Laboratory {
  id: string;
  code: string;
  name: string;
  description: string;
  location: string;
  capacity: number;
  responsible: string;
  status: LaboratoryStatus;
  observations: string;
  schedules: LaboratorySchedule[];
}

export interface LaboratoryPage {
  items: Laboratory[];
  total: number;
  page: number;
  limit: number;
}

export interface Availability {
  date: string;
  intervals: { startTime: string; endTime: string }[];
}

export type LaboratoryInput = Omit<Laboratory, "id" | "schedules">;
