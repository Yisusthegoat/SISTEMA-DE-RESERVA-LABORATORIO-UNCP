import { api } from "../../services/api";
import type { ComponentResource, Equipment, InventoryMovement, Page } from "./types";
export const resourcesService = {
  equipment: async (params: object) => (await api.get<Page<Equipment>>("/equipment", { params })).data,
  components: async (params: object) => (await api.get<Page<ComponentResource>>("/components", { params })).data,
  movements: async (params: object) => (await api.get<Page<InventoryMovement>>("/inventory/movements", { params })).data,
  saveEquipment: async (id: string | undefined, data: Omit<Equipment, "id">) => id ? api.patch(`/equipment/${id}`, data) : api.post("/equipment", data),
  saveComponent: async (id: string | undefined, data: Omit<ComponentResource, "id" | "totalStock" | "availableStock" | "committedStock">) => id ? api.patch(`/components/${id}`, data) : api.post("/components", data),
  move: async (data: { componentId: string; type: "IN" | "OUT" | "ADJUSTMENT"; quantity: number; reason: string }) => api.post("/inventory/movements", data),
};
