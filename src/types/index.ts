export type UserRole = "customer" | "vendor" | "admin";

export type SessionUser = {
  userId: string;
  name: string;
  email: string;
  role: UserRole;
  isPlusMember: boolean;
  avatar?: string;
};

export type SavedAddress = {
  _id?: string;
  label?: string;
  name: string;
  email: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  zip: string;
};

export type StoreStatus = "pending" | "approved" | "rejected";

export type StoreInfo = {
  _id: string;
  userId?: string;
  username: string;
  name: string;
  description: string;
  email: string;
  contact: string;
  address: string;
  logo: string;
  status: StoreStatus;
  isActive: boolean;
  createdAt?: string;
};

export type StoreSnapshot = {
  name: string;
  username: string;
  logo: string;
};

export type Product = {
  _id: string;
  storeId?: string;
  storeSnapshot?: StoreSnapshot;
  name: string;
  description: string;
  mrp: number;
  price: number;
  category: string;
  images: string[];
  image?: string;
  stock: number;
  inStock: boolean;
  featured?: boolean;
  ratingAvg: number;
  ratingCount: number;
  soldCount?: number;
  createdAt?: string;
};

export type CartItem = {
  _id: string;
  name: string;
  price: number;
  mrp: number;
  category: string;
  image: string;
  stock: number;
  storeId?: string;
  storeName?: string;
  quantity: number;
};

export type Review = {
  _id: string;
  productId: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
};

export type OrderStatus =
  | "ORDER_PLACED"
  | "PROCESSING"
  | "SHIPPED"
  | "DELIVERED"
  | "CANCELLED";

export type OrderItem = {
  productId: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
};

export type OrderRecord = {
  _id: string;
  checkoutGroupId: string;
  userId?: string | null;
  storeId?: string | null;
  storeName: string;
  customer: {
    name: string;
    email: string;
    phone?: string;
    address: string;
  };
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  couponCode?: string | null;
  paymentMethod: "COD" | "CARD_DEMO";
  isPaid: boolean;
  status: OrderStatus;
  createdAt: string;
};

export type Coupon = {
  _id: string;
  code: string;
  description: string;
  discountPercent: number;
  forNewUser: boolean;
  forMember: boolean;
  isPublic: boolean;
  expiresAt: string;
  createdAt?: string;
};

export type DashboardSeriesPoint = {
  date: string;
  orders: number;
  revenue: number;
};
