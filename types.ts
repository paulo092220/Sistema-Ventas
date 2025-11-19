export type Role = 'admin' | 'vendedor';

export interface User {
  id: string;
  username: string;
  password?: string; // For demo purposes only
  role: Role;
}

export type Category = string;

export interface Product {
  id: string;
  barcode: string;
  name: string;
  price: number;
  stock: number;
  category: Category;
  imageUrl?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type PaymentMethod = 'Efectivo' | 'Transferencia';

export interface Sale {
  id: string;
  timestamp: number;
  items: CartItem[];
  total: number;
  paymentMethod: PaymentMethod;
  sellerId: string;
  sellerUsername: string;
}

export interface StockEntry {
  id: string;
  productId: string;
  productName: string;
  quantityAdded: number;
  timestamp: number;
  adminId: string;
}

export type View = 'dashboard' | 'pos' | 'products' | 'inventory' | 'sales' | 'reports' | 'settings';

export interface CustomLabels {
  appName: string;
  loginWelcome: string;
  navDashboard: string;
  navPOS: string;
  navProducts: string;
  navInventory: string;
  navSalesAndReports: string;
  navSettings: string;
}

export type ThemeName = 'indigo' | 'teal' | 'rose' | 'blue';
export type FontName = 'Inter' | 'Roboto' | 'Lato' | 'Open Sans' | 'Poppins' | 'Montserrat' | 'Manrope' | 'DM Sans';

export interface AppearanceSettings {
  theme: ThemeName;
  font: FontName;
  labels: CustomLabels;
}