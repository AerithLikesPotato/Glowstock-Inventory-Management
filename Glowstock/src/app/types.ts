export type StockStatus = 'In Stock' | 'Low Stock' | 'Out of Stock';
export type Priority = 'Critical' | 'Warning' | 'Normal';
export type UserRole = 'Admin' | 'Inventory Staff' | 'Store Manager';

export interface Product {
  id: string;
  name: string;
  brand: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  unitPrice: number;
  stockStatus: StockStatus;
  lastUpdated: string;
  supplier: string;
  expiryDate: string;
  batchNumber: string;
  notes: string;
  image: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
  lastLogin: string;
  avatar: string;
}

export interface StockAlert {
  product: Product;
  priority: Priority;
  recommendation: string;
}

export interface Activity {
  id: string;
  type: string;
  description: string;
  timestamp: string;
  user: string;
}
