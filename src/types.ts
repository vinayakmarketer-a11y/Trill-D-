export type ProductColor = 'Black' | 'White' | 'Beige' | 'Sage Green';
export type ProductSize = 'S' | 'M' | 'L' | 'XL' | 'XXL';
export type ProductFit = 'Oversized' | 'Regular';

export type CollectionSlug =
  | 'minimal-malayalam'
  | 'mood-series'
  | 'couple-friends'
  | 'malayalam-name-tees'
  | 'retro-kerala';

export interface CollectionInfo {
  slug: CollectionSlug;
  name: string;
  malayalamTitle: string;
  tagline: string;
  description: string;
  image: string;
  accentLabel: string;
}

export interface InventoryItem {
  id: number;
  productId: number;
  color: ProductColor;
  size: ProductSize;
  stock: number;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  name: string;
  malayalamScript: string;
  subtitle: string;
  collectionSlug: CollectionSlug;
  collectionName: string;
  price: number;
  compareAtPrice: number | null;
  gsm: number;
  fits: ProductFit[];
  colors: ProductColor[];
  sizes: ProductSize[];
  totalStock: number;
  isNewArrival: boolean;
  isBestSeller: boolean;
  customizable: boolean;
  rating: number;
  reviewCount: number;
  description: string;
  fabricDetails: string;
  artworkStyle: 'minimal' | 'mood' | 'duo' | 'name' | 'retro-chaya' | 'retro-kayal' | 'retro-auto';
  photoUrl: string;
  createdAt: string;
}

export interface Review {
  id: number;
  productId: number;
  productName?: string;
  authorName: string;
  authorCity: string;
  rating: number;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
  status: 'approved' | 'pending' | 'hidden';
  createdAt: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string;
  role: 'customer' | 'admin';
  createdAt: string;
}

export interface Address {
  id: number;
  userId: number;
  fullName: string;
  phone: string;
  line1: string;
  line2: string;
  city: string;
  state: string;
  pincode: string;
  isDefault: boolean;
}

export interface CartItem {
  key: string;
  productId: number;
  slug: string;
  name: string;
  malayalamScript: string;
  price: number;
  compareAtPrice: number | null;
  color: ProductColor;
  size: ProductSize;
  fit: ProductFit;
  quantity: number;
  customName?: string;
  photoUrl: string;
  artworkStyle: Product['artworkStyle'];
  gsm: number;
}

export interface Coupon {
  id: number;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrderAmount: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string | null;
  isActive: boolean;
  studentVerificationId: number | null;
  createdAt: string;
}

export interface StudentVerification {
  id: number;
  userId: number | null;
  fullName: string;
  age: number;
  institution: string;
  course: string;
  email: string;
  phone: string;
  idFileName: string;
  idMimeType: string;
  status: 'pending' | 'approved' | 'rejected';
  discountPercent: number;
  couponCode: string | null;
  adminNotes: string;
  reviewedAt: string | null;
  createdAt: string;
}

export interface OrderItemRecord {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  malayalamScript: string;
  color: ProductColor;
  size: ProductSize;
  fit: ProductFit;
  quantity: number;
  unitPrice: number;
  customName: string | null;
}

export interface OrderRecord {
  id: number;
  orderNumber: string;
  userId: number | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pincode: string;
  };
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  totalAmount: number;
  couponCode: string | null;
  paymentMethod: 'razorpay' | 'cod';
  paymentStatus: 'pending' | 'paid' | 'cod_pending' | 'failed';
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  orderStatus: 'placed' | 'confirmed' | 'packed' | 'shipped' | 'delivered' | 'cancelled';
  trackingCode: string | null;
  createdAt: string;
  items: OrderItemRecord[];
}

export interface Banner {
  id: number;
  slot: 'hero' | 'student' | 'campaign';
  kicker: string;
  headline: string;
  subheadline: string;
  ctaLabel: string;
  ctaLink: string;
  isActive: boolean;
}
