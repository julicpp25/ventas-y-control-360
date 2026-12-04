export type UserRole = 'admin' | 'seller';

export interface UserSession {
  role: UserRole;
  name: string;
}

export interface QuickSaleItem {
  id: string;
  amount: number;
  rawText: string;
  timestamp: number;
}

export interface QuickSaleRecord {
  id: string;
  items: QuickSaleItem[];
  total: number;
  timestamp: number;
  sellerName: string;
  paymentMethod: 'cash' | 'transfer' | 'fiado';
}

export interface OrderItem {
  id: string;
  quantity: number;
  name: string;
  price: number;
  completed: boolean;
}

export interface RestaurantOrder {
  id: string;
  customerName: string;
  customerPhone?: string;
  source: 'whatsapp' | 'manual';
  rawMessage?: string;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'preparing' | 'ready' | 'delivered';
  paymentStatus: 'paid' | 'fiado';
  createdAt: number;
  sellerName: string;
  notes?: string;
}

export interface CashRegister {
  date: string;
  totalCash: number;
  totalFiado: number;
  totalSales: number;
  transactionCount: number;
}
