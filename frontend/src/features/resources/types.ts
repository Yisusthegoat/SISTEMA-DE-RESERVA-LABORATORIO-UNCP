export interface Page<T> { items: T[]; total: number; page: number; limit: number }
export type EquipmentStatus = "AVAILABLE" | "COMMITTED" | "LOANED" | "MAINTENANCE" | "OUT_OF_SERVICE";
export interface Equipment { id: string; code: string; assetCode: string | null; name: string; category: string; brand: string; model: string; serialNumber: string | null; laboratoryId: string | null; status: EquipmentStatus; condition: string; observations: string }
export interface ComponentResource { id: string; code: string; name: string; category: string; description: string; unit: string; totalStock: number; availableStock: number; committedStock: number; minimumStock: number; location: string; isActive: boolean }
export interface InventoryMovement { id: string; component: { code: string; name: string }; type: "IN" | "OUT" | "ADJUSTMENT"; quantity: number; reason: string; createdAt: string; actor: { firstName: string; lastName: string } }
