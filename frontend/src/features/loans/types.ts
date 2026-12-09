export type LoanStatus = "PENDING" | "APPROVED" | "REJECTED" | "DELIVERED" | "PARTIALLY_RETURNED" | "RETURNED" | "CANCELLED";
export interface LoanDetail { id: string; equipmentId: string | null; componentId: string | null; name: string; requested: number; approved: number; delivered: number; returned: number }
export interface Loan { id: string; code: string; requester: { firstName: string; lastName: string }; purpose: string; dueAt: string; observations: string; status: LoanStatus; rejectionReason: string | null; details: LoanDetail[]; overdue: boolean }
