/**
 * Core Types for Enterprise SaaS ERP + CRM + AI Agent Platform
 * Adheres strictly to the database schemas defined in user guidelines.
 */

// --- App Market Database Types ---
export interface AppCategory {
  id: string;
  name: string;
  icon: string;
  description: string;
}

export interface AppMarketItem {
  id: string;
  name: string;
  tagline: string;
  description: string;
  developer: string;
  version: string;
  installCount: number;
  rating: number;
  price: number; // 0 for free, >0 monthly billing
  billingPeriod: 'monthly' | 'once';
  category: string;
  icon: string;
  permissionsRequired: string[];
  features: string[];
}

export interface AppInstall {
  id: string;
  appId: string;
  installedAt: string;
  status: 'active' | 'suspended';
  licenseKey: string;
}

export interface AppReview {
  id: string;
  appId: string;
  user: string;
  avatar: string;
  rating: number;
  comment: string;
  date: string;
}

// --- RBAC & Authentication System ---
export type SysRoleCode = 'SUPER_ADMIN' | 'OPS_ADMIN' | 'FINANCE_ADMIN' | 'WAREHOUSE_ADMIN' | 'DEVELOPER' | 'STAFF_USER';

export interface SysUser {
  id: string;
  username: string;
  email: string;
  avatar: string;
  role: SysRoleCode;
  phone?: string;
  status: 'active' | 'inactive';
  lastLogin: string;
}

export interface SysPermission {
  code: string;
  name: string;
  module: string;
  description: string;
}

// --- ERP & CRM Functional Modules schemas ---
export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  compareAtPrice?: number;
  costPrice: number;
  sku: string;
  barcode: string;
  inventory: number;
  images: string[];
  category: string; 
  collections: string[]; 
  status: 'active' | 'draft' | 'archived';
  options: { name: string; values: string[] }[];
  variants: {
    id: string;
    title: string; // "Red / S"
    price: number;
    inventory: number;
    sku: string;
  }[];
  seoTitle?: string;
  seoDescription?: string;
}

export type OrderStatus = 'unpaid' | 'pending' | 'shipped' | 'completed' | 'canceled' | 'refunded';

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  createdAt: string;
  total: number;
  subtotal: number;
  tax: number;
  shipping: number;
  items: {
    productId: string;
    variantId?: string;
    title: string;
    quantity: number;
    price: number;
    image: string;
  }[];
  paymentStatus: 'paid' | 'unpaid' | 'partially_refunded' | 'refunded';
  shippingStatus: 'unshipped' | 'partially_shipped' | 'shipped' | 'delivered';
  status: OrderStatus;
  shippingAddress: {
    address: string;
    city: string;
    country: string;
    postalCode: string;
  };
  notes?: string;
  timeline: {
    time: string;
    event: string;
    actor: string;
  }[];
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  tags: string[];
  orderCount: number;
  totalSpent: number;
  avatar: string;
  status: 'active' | 'inactive';
  isVip: boolean;
  notes?: string;
  createdAt: string;
}

export interface Discount {
  id: string;
  code: string;
  type: 'percentage' | 'fixed_amount' | 'free_shipping' | 'buy_x_get_y';
  value: number; // e.g. 20 for 20%
  minRequirement: number; // minimum amount to activate
  usageLimit?: number;
  timesUsed: number;
  status: 'active' | 'expired' | 'scheduled';
  startDate: string;
  endDate?: string;
}

export interface BlogArticle {
  id: string;
  title: string;
  content: string;
  author: string;
  coverImage: string;
  tags: string[];
  status: 'draft' | 'published';
  createdAt: string;
}

export interface NavigationMenu {
  id: string;
  title: string;
  links: { label: string; url: string }[];
}

export interface MarketProfile {
  id: string;
  name: string;
  countryCode: string; // e.g. 'US', 'GB', 'DE'
  currency: string;    // e.g. 'USD', 'GBP', 'EUR'
  exchangeRate: number; // from base (CNY/EUR)
  isActive: boolean;
  b2bDiscount: number; // e.g. 15 for 15% discount
  customsDutyRate: number; // e.g. 5 for 5% tax at checkout
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  orderId: string;
  issuedAt: string;
  amount: number;
  status: 'paid' | 'pending' | 'overdue';
}

// --- Developer Center & Webhook Types ---
export interface DeveloperApp {
  id: string;
  name: string;
  apiKey: string;
  apiSecret: string;
  appStatus: 'sandbox' | 'live';
  webhookUrl: string;
  description: string;
  logo: string;
  scopes: string[];
  createdAt: string;
}

export interface WebhookDeliveryLog {
  id: string;
  appId: string;
  url: string;
  event: string; // 'order.created', 'product.updated' etc
  payload: string;
  status: 'success' | 'failed';
  responseCode: number;
  timestamp: string;
}

export interface DeveloperRequestLog {
  id: string;
  appId: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  endpoint: string;
  statusCode: number;
  ipAddress: string;
  timestamp: string;
}

// --- Audit & Security Logs ---
export interface AuditLog {
  id: string;
  timestamp: string;
  user: string;
  role: string;
  action: string;
  module: string;
  ip: string;
  status: 'success' | 'warning' | 'error';
}

// --- AI Employee Core Types ---
export type AIAgentRole = 'SIDEKICK' | 'SALES' | 'CUSTOMER_SERVICE' | 'PURCHASING' | 'FINANCE' | 'MARKETING' | 'EXECUTIVE';

export interface AIAgent {
  id: AIAgentRole;
  name: string;
  avatar: string;
  title: string;
  description: string;
  quickPrompts: string[];
  systemInstruction: string;
}

export interface MessagePart {
  text?: string;
  inlineData?: {
    mimeType: string;
    data: string;
  };
}

export interface ChatMessage {
  id: string;
  agentId: AIAgentRole;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  status?: 'sending' | 'success' | 'failed';
  dataPayload?: any; // To allow the AI agent to trigger visual data components in chat
}
