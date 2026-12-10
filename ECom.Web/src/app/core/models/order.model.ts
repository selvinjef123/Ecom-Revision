export interface CheckoutRequest {
  fullName: string;
  phoneNumber: string;
  streetAddress: string;
  city: string;
  postalCode: string;
  paymentMethod: string;
  simulatePaymentFailure?: boolean;
  deliveryInstructions?: string[];
}

export interface OrderItem {
  orderItemId: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface PaymentInfo {
  paymentId: number;
  paymentMethod: string;
  amount: number;
  paymentStatus: string;
  transactionReference?: string;
}

export interface Order {
  orderId: number;
  userId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
  deliveryAddress: string;
  deliveryNotes?: string;
  items: OrderItem[];
  payment?: PaymentInfo;
}