export type ProductCategory =
  | 'Computing'
  | 'Audio & Wearables'
  | 'Imaging'
  | 'Maker'
  | 'Smart Home'
  | 'Power';

export type OrderStatus = 'Confirmed' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export type PaymentMethod = 'Card' | 'UPI' | 'Cash on Delivery';

export type PaymentStatus = 'Paid' | 'Authorized' | 'Pending COD' | 'Refunded';

export type ShippingMethod = 'Standard' | 'Express';

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  priceCents: number;
  stock: number;
  lowStockThreshold: number;
  description: string;
  finish: string;
  imageUrl: string;
  highlights: string[];
  warrantyMonths: number;
  featured: boolean;
  active: boolean;
  updatedAt?: unknown;
}

export interface CartItem {
  productId: string;
  sku: string;
  name: string;
  finish: string;
  imageUrl: string;
  unitPriceCents: number;
  quantity: number;
  maxStock: number;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: string;
  finish: string;
  unitPriceCents: number;
  quantity: number;
}

export interface TrackingMilestone {
  status: OrderStatus;
  label: string;
  location: string;
  timestamp: string;
  completed: boolean;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  shippingMethod: ShippingMethod;
  items: OrderItem[];
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentReceiptId: string;
  paymentSummary: string;
  status: OrderStatus;
  carrier: string;
  trackingNumber: string;
  estimatedDelivery: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TrackingSummary {
  orderNumber: string;
  userId: string;
  status: OrderStatus;
  carrier: string;
  trackingNumber: string;
  estimatedDelivery: string;
  destinationCity: string;
  itemCount: number;
  timeline: TrackingMilestone[];
  updatedAt?: unknown;
}

export interface InventoryLog {
  id: string;
  productId: string;
  productName: string;
  previousStock: number;
  newStock: number;
  delta: number;
  reason: string;
  actorUid: string;
  createdAt?: unknown;
}

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  role: 'customer' | 'seller';
  updatedAt?: unknown;
}

export interface CardToken {
  tokenId: string;
  brand: 'Visa' | 'Mastercard' | 'Amex' | 'Discover' | 'Card';
  last4: string;
  expMonth: string;
  expYear: string;
  cardholderName: string;
}

export interface PaymentIntentResponse {
  intentId: string;
  signature: string;
  orderNumber: string;
  idempotencyKey: string;
  expiresAt: string;
  currency: 'INR';
  subtotalCents: number;
  shippingCents: number;
  taxCents: number;
  totalCents: number;
}

export interface PaymentConfirmationResponse {
  receiptId: string;
  authCode: string;
  receiptSignature: string;
  paymentStatus: PaymentStatus;
  paymentSummary: string;
  verifiedAt: string;
  amountCents: number;
}

export interface ChatProductSuggestion {
  id: string;
  name: string;
  category: ProductCategory;
  priceCents: number;
  finish: string;
  stock: number;
  imageUrl: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedProducts?: ChatProductSuggestion[];
  suggestedAction?: {
    type: 'track_order';
    orderNumber: string;
    label: string;
  };
  timestamp: string;
}
