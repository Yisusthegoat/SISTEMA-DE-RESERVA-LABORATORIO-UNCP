import axios from 'axios';
import { z } from 'zod';
const config = z.object({ VITE_API_URL: z.url() }).parse(import.meta.env);
export const api = axios.create({ baseURL: config.VITE_API_URL, timeout: 6000 });
export async function getHealth() { const response = await api.get<{status: string; database: string}>('/health'); return response.data; }
