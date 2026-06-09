import { Product } from '../types';
import { Activity } from '../types';
import { products as initialProducts, activities as initialActivities } from '../data';

const STORAGE_KEY = 'glowstock_products';
const ACTIVITIES_KEY = 'glowstock_activities';

// ── Products ──────────────────────────────────────────────────────────────────

export function getProducts(): Product[] {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return initialProducts;
    }
  }
  return initialProducts;
}

export function saveProducts(products: Product[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(products));
}

// ── Activities ────────────────────────────────────────────────────────────────

export function getActivities(): Activity[] {
  const stored = localStorage.getItem(ACTIVITIES_KEY);
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch {
      return initialActivities;
    }
  }
  return initialActivities;
}

function saveActivities(activities: Activity[]): void {
  localStorage.setItem(ACTIVITIES_KEY, JSON.stringify(activities));
}

export function logActivity(
  type: Activity['type'],
  description: string,
  user: string = 'System'
): void {
  const activities = getActivities();
  const now = new Date();
  const timestamp = now.toLocaleString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
  const newActivity: Activity = {
    id: `A${Date.now()}`,
    type,
    description,
    timestamp,
    user,
  };
  // Prepend newest and keep last 50 entries
  const updated = [newActivity, ...activities].slice(0, 50);
  saveActivities(updated);
}

// ── Product mutations (each logs an activity) ─────────────────────────────────

export function addProduct(product: Product, user = 'User'): void {
  const products = getProducts();
  products.push(product);
  saveProducts(products);
  logActivity('new_product', `Added new product: ${product.name}`, user);
}

export function updateProduct(productId: string, updates: Partial<Product>, user = 'User'): void {
  const products = getProducts();
  const index = products.findIndex(p => p.id === productId);
  if (index !== -1) {
    products[index] = { ...products[index], ...updates };
    saveProducts(products);
    logActivity('stock_update', `Updated product: ${products[index].name}`, user);
  }
}

export function deleteProduct(productId: string, user = 'User'): void {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  const filtered = products.filter(p => p.id !== productId);
  saveProducts(filtered);
  if (product) {
    logActivity('stock_update', `Deleted product: ${product.name}`, user);
  }
}

export function updateProductStock(productId: string, newQuantity: number, user = 'User'): void {
  const products = getProducts();
  const product = products.find(p => p.id === productId);
  if (product) {
    const oldQty = product.quantity;
    product.quantity = newQuantity;
    product.lastUpdated = new Date().toISOString().split('T')[0];

    if (newQuantity === 0) {
      product.stockStatus = 'Out of Stock';
      logActivity('stock_alert', `Out of stock: ${product.name}`, user);
    } else if (newQuantity <= product.reorderLevel) {
      product.stockStatus = 'Low Stock';
      logActivity('stock_alert', `Low stock alert for ${product.name} (${oldQty} → ${newQuantity})`, user);
    } else {
      product.stockStatus = 'In Stock';
      logActivity('stock_update', `Stock updated for ${product.name}: ${oldQty} → ${newQuantity}`, user);
    }

    saveProducts(products);
  }
}
