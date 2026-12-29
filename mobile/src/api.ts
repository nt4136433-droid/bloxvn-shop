import AsyncStorage from '@react-native-async-storage/async-storage';
import { Order, OrderStatus, Product } from './types';

const STORAGE_URL_KEY = 'bloxvn_mobile_api_url';
export const DEFAULT_API_URL = 'http://192.168.1.9:3000';

export async function getApiBaseUrl(): Promise<string> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_URL_KEY);
    if (saved && saved.trim()) {
      return saved.trim().replace(/\/+$/, '');
    }
  } catch {
    // ignore storage read error
  }
  return DEFAULT_API_URL;
}

export async function setApiBaseUrl(url: string): Promise<string> {
  const cleaned = url.trim().replace(/\/+$/, '');
  await AsyncStorage.setItem(STORAGE_URL_KEY, cleaned);
  return cleaned;
}

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const baseUrl = await getApiBaseUrl();
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
  });

  if (!res.ok) {
    const text = await res.text().catch(() => '');
    throw new Error(text || `Lỗi HTTP ${res.status}`);
  }
  return (await res.json()) as T;
}

export const api = {
  getProducts: () => request<Product[]>('/api/products'),
  createProduct: (product: Partial<Product>) =>
    request<Product>('/api/products', {
      method: 'POST',
      body: JSON.stringify(product),
    }),
  updateProduct: (id: string, product: Partial<Product>) =>
    request<Product>(`/api/products/${id}`, {
      method: 'PUT',
      body: JSON.stringify(product),
    }),
  deleteProduct: (id: string) =>
    request<{ ok: boolean }>(`/api/products/${id}`, {
      method: 'DELETE',
    }),

  getOrders: () => request<Order[]>('/api/orders'),
  updateOrderStatus: (id: string, status: OrderStatus) =>
    request<Order>(`/api/orders/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
  deleteOrder: (id: string) =>
    request<{ ok: boolean }>(`/api/orders/${id}`, {
      method: 'DELETE',
    }),
};
