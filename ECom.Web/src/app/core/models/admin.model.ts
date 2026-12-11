export interface InventoryItem {
  inventoryId: number;
  productId: number;
  productName: string;
  categoryName: string;
  unitPrice: number;
  availableStock: number;
  reorderLevel: number;
  isLowStock: boolean;
  isOutOfStock: boolean;
  lastUpdated: string;
}

export interface OrderStatusSummary {
  status: string;
  orderCount: number;
  totalRevenue: number;
}

export interface ProductSales {
  productId: number;
  productName: string;
  unitsSold: number;
  revenue: number;
}

export interface DashboardSummary {
  totalSales: number;
  totalOrders: number;
  totalProducts: number;
  totalCustomers: number;
  lowStockCount: number;
  outOfStockCount: number;
  ordersByStatus: OrderStatusSummary[];
  topSellingProducts: ProductSales[];
}