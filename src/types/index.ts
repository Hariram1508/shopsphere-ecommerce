export type UserRole = "customer" | "seller" | "admin";

export type OrderStatus =
  | "ORDER_PLACED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type StoreStatus = "pending" | "approved" | "rejected";

export type PaymentMethod = "COD" | "ONLINE_DEMO";

export interface Address {
  _id?: string;
  label?: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
  country: string;
}

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  isPlusMember: boolean;
  store?: {
    _id: string;
    name: string;
    username: string;
    status: StoreStatus;
    isActive: boolean;
    logo: string;
  } | null;
}

export interface StoreInfo {
  _id: string;
  userId?: string;
  name: string;
  username: string;
  description: string;
  email: string;
  contact: string;
  address: string;
  logo: string;
  status: StoreStatus;
  isActive: boolean;
  createdAt?: string;
}

export interface Product {
  _id: string;
  name: string;
  description: string;
  price: number;
  mrp: number;
  category: string;
  image: string;
  images?: string[];
  stock: number;
  inStock?: boolean;
  featured?: boolean;
  bestSeller?: boolean;
  storeId?: string;
  storeName?: string;
  storeUsername?: string;
  storeLogo?: string;
  ratingAvg?: number;
  ratingCount?: number;
  soldCount?: number;
  createdAt?: string;
}

export interface ReviewItem {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Coupon {
  _id: string;
  code: string;
  description: string;
  discount: number;
  forNewUser: boolean;
  forMember: boolean;
  isPublic: boolean;
  expiresAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  category?: string;
  image: string;
  price: number;
  mrp: number;
  quantity: number;
  storeId?: string;
  storeName?: string;
  storeUsername?: string;
}

export interface Order {
  _id: string;
  orderNumber: string;
  userId?: string | null;
  storeId?: string;
  storeName?: string;
  customer: {
    name: string;
    email: string;
    phone?: string;
    address: string;
  };
  address?: Address;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  couponCode?: string;
  total: number;
  paymentMethod: PaymentMethod;
  isPaid: boolean;
  status: OrderStatus;
  createdAt: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export interface AnalyticsPoint {
  date: string;
  label: string;
  revenue: number;
  orders: number;
}
