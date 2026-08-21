import axios from 'axios';
import type { Order, Product } from '../types';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

export const getProducts = async (): Promise<Product[]> => {
  const response = await axios.get<Product[]>(`${API_URL}/products`);
  return response.data;
};

export const getOrders = async (): Promise<Order[]> => {
  const [ordersRes, productsRes] = await Promise.all([
    axios.get<Order[]>(`${API_URL}/orders`),
    axios.get<Product[]>(`${API_URL}/products`),
  ]);

  const productsMap = new Map<string, Product>();
  productsRes.data.forEach((p) => productsMap.set(p.id, p));

  return ordersRes.data.map((order) => ({
    ...order,
    product: productsMap.get(order.productId),
  }));
};

export const getOrderById = async (id: string): Promise<Order> => {
  const response = await axios.get<Order>(`${API_URL}/orders/${id}`);
  return response.data;
};

export const createOrder = async (order: Omit<Order, 'id'>): Promise<Order> => {
  const response = await axios.post<Order>(`${API_URL}/orders`, order);
  return response.data;
};

export const updateOrder = async (id: string, order: Omit<Order, 'id'>): Promise<Order> => {
  const response = await axios.put<Order>(`${API_URL}/orders/${id}`, order);
  return response.data;
};

export const deleteOrder = async (id: string): Promise<void> => {
  await axios.delete(`${API_URL}/orders/${id}`);
};
