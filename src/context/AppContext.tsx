import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  Product, Order, Customer, Discount, BlogArticle, MarketProfile,
  AppMarketItem, AppInstall, AppReview, DeveloperApp, WebhookDeliveryLog,
  DeveloperRequestLog, AuditLog, SysRoleCode, SysUser, AIAgent, ChatMessage, AIAgentRole
} from '../types';

interface AppContextType {
  products: Product[];
  orders: Order[];
  customers: Customer[];
  discounts: Discount[];
  blogs: BlogArticle[];
  markets: MarketProfile[];
  appMarketItems: AppMarketItem[];
  installedApps: AppInstall[];
  appReviews: AppReview[];
  developerApps: DeveloperApp[];
  webhookLogs: WebhookDeliveryLog[];
  developerLogs: DeveloperRequestLog[];
  auditLogs: AuditLog[];
  currentUser: SysUser;
  activeRole: SysRoleCode;
  onlineVisitors: number;
  todaySales: number;
  todayOrdersCount: number;
  
  // State Mutators
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  addProduct: (p: Omit<Product, 'id' | 'variants'> & { variants?: any[] }) => void;
  updateProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  createOrder: (o: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'timeline'> & { notes?: string }) => void;
  updateOrder: (o: Order) => void;
  shipOrder: (id: string, trackingNum: string) => void;
  refundOrder: (id: string, amount: number, refundItems: boolean) => void;
  
  setCustomers: React.Dispatch<React.SetStateAction<Customer[]>>;
  addCustomer: (c: Omit<Customer, 'id' | 'createdAt' | 'orderCount' | 'totalSpent'>) => void;
  updateCustomer: (c: Customer) => void;
  
  setDiscounts: React.Dispatch<React.SetStateAction<Discount[]>>;
  addDiscount: (d: Omit<Discount, 'id' | 'timesUsed'>) => void;
  updateDiscount: (d: Discount) => void;
  
  setBlogs: React.Dispatch<React.SetStateAction<BlogArticle[]>>;
  addBlog: (b: Omit<BlogArticle, 'id' | 'createdAt'>) => void;
  updateBlog: (b: BlogArticle) => void;
  
  setMarkets: React.Dispatch<React.SetStateAction<MarketProfile[]>>;
  updateMarket: (m: MarketProfile) => void;
  
  installApp: (appId: string) => void;
  uninstallApp: (appId: string) => void;
  addAppReview: (appId: string, rating: number, comment: string) => void;
  
  createDeveloperApp: (app: Omit<DeveloperApp, 'id' | 'apiKey' | 'apiSecret' | 'createdAt'>) => void;
  updateDeveloperApp: (app: DeveloperApp) => void;
  triggerWebhookSimulation: (appId: string, event: string, payload: any) => void;
  
  addAuditLog: (action: string, module: string, status: AuditLog['status']) => void;
  setActiveRole: (role: SysRoleCode) => void;
  setCurrentUser: React.Dispatch<React.SetStateAction<SysUser>>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Initial seeds
const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'p1',
    title: 'Nordic Oak Minimalist Writing Desk',
    description: 'Beautifully crafted with solid Scandinavian white oak. Features cable management slot and anti-drawer drop systems.',
    price: 3200,
    compareAtPrice: 3880,
    costPrice: 1200,
    sku: 'NK-OAK-DESK-01',
    barcode: '6972002100341',
    inventory: 45,
    images: ['https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=400'],
    category: 'Furniture',
    collections: ['Best Sellers', 'Office Series'],
    status: 'active',
    options: [
      { name: 'Wood Finish', values: ['Natural Oak', 'Smoked Black'] },
      { name: 'Length', values: ['120cm', '140cm'] }
    ],
    variants: [
      { id: 'v1-1', title: 'Natural Oak / 120cm', price: 3200, inventory: 15, sku: 'NK-OAK-DESK-01-N12' },
      { id: 'v1-2', title: 'Natural Oak / 140cm', price: 3500, inventory: 10, sku: 'NK-OAK-DESK-01-N14' },
      { id: 'v1-3', title: 'Smoked Black / 120cm', price: 3300, inventory: 12, sku: 'NK-OAK-DESK-01-B12' },
      { id: 'v1-4', title: 'Smoked Black / 140cm', price: 3600, inventory: 8, sku: 'NK-OAK-DESK-01-B14' }
    ]
  },
  {
    id: 'p2',
    title: 'Aura Ambient Smart LED Bulb',
    description: 'Dynamic true color RGB LED bulb with full Google Home and Alexa connection. Dimmable via integrated SaaS API controls.',
    price: 189,
    compareAtPrice: 249,
    costPrice: 45,
    sku: 'AU-SMART-BULB-01',
    barcode: '6972002100522',
    inventory: 520,
    images: ['https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=400'],
    category: 'Smart Home',
    collections: ['Trending Now'],
    status: 'active',
    options: [
      { name: 'Base Type', values: ['E27 Base', 'B22 Base'] }
    ],
    variants: [
      { id: 'v2-1', title: 'E27 Base', price: 189, inventory: 320, sku: 'AU-SMART-BULB-01-E27' },
      { id: 'v2-2', title: 'B22 Base', price: 189, inventory: 200, sku: 'AU-SMART-BULB-01-B22' }
    ]
  },
  {
    id: 'p3',
    title: 'Ergonomic Mesh Task Chair S3',
    description: 'Advanced pneumatic posture lumbar support mesh chair, adjustable height 4D armrests, heavy duty 150kg wheels.',
    price: 1580,
    compareAtPrice: 1980,
    costPrice: 550,
    sku: 'ER-CHAIR-S3-BL',
    barcode: '6972002100881',
    inventory: 4,
    images: ['https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&q=80&w=400'],
    category: 'Furniture',
    collections: ['Office Series'],
    status: 'active',
    options: [],
    variants: []
  },
  {
    id: 'p4',
    title: 'Minimalist Vegan Leather Laptop Sleeve',
    description: 'Water-resistant luxury vegan micro-leather sleeve with high-density scratch buffers and internal stylus slot.',
    price: 249,
    compareAtPrice: 299,
    costPrice: 60,
    sku: 'VL-SLEEVE-14',
    barcode: '6972002100902',
    inventory: 150,
    images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400'],
    category: 'Accessories',
    collections: ['New Arrivals'],
    status: 'active',
    options: [
      { name: 'Size', values: ['14 inch', '16 inch'] }
    ],
    variants: [
      { id: 'v4-1', title: '14 inch', price: 249, inventory: 80, sku: 'VL-SLEEVE-14' },
      { id: 'v4-2', title: '16 inch', price: 299, inventory: 70, sku: 'VL-SLEEVE-16' }
    ]
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: 'o_1001',
    orderNumber: 'SO20260615-1001',
    customerName: 'Elena Vance',
    customerEmail: 'elena.vance@blackmesa.org',
    createdAt: '2026-06-15T14:45:00Z',
    total: 3519,
    subtotal: 3449,
    tax: 70,
    shipping: 0,
    items: [
      { productId: 'p1', variantId: 'v1-1', title: 'Nordic Oak Minimalist Writing Desk (Natural Oak / 120cm)', quantity: 1, price: 3200, image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=150' },
      { productId: 'p4', variantId: 'v4-1', title: 'Minimalist Vegan Leather Laptop Sleeve (14 inch)', quantity: 1, price: 249, image: 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=150' }
    ],
    paymentStatus: 'paid',
    shippingStatus: 'shipped',
    status: 'shipped',
    shippingAddress: { address: '304 Sector C Lambda Complex', city: 'White Sands', country: 'United States', postalCode: '87002' },
    notes: 'Please ship with extra corner padding.',
    timeline: [
      { time: '2026-06-15 14:45', event: 'Order placed by system checkout', actor: 'Client Portal' },
      { time: '2026-06-15 14:46', event: 'Payment verified via Stripe Gateway', actor: 'Finance System' },
      { time: '2026-06-15 17:30', event: 'Warehouse completed packaging', actor: 'Warehouse Operator' },
      { time: '2026-06-15 18:00', event: 'Shipped via Express Track #SF189020921', actor: 'Supply Chain Manager' }
    ]
  },
  {
    id: 'o_1002',
    orderNumber: 'SO20260616-1002',
    customerName: 'Marcus Brody',
    customerEmail: 'marcus.brody@museum.org',
    createdAt: '2026-06-16T04:20:00Z',
    total: 189,
    subtotal: 189,
    tax: 0,
    shipping: 15,
    items: [
      { productId: 'p2', variantId: 'v2-1', title: 'Aura Ambient Smart LED Bulb (E27 Base)', quantity: 1, price: 189, image: 'https://images.unsplash.com/photo-1550684848-fac1c5b4e853?auto=format&fit=crop&q=80&w=150' }
    ],
    paymentStatus: 'paid',
    shippingStatus: 'unshipped',
    status: 'pending',
    shippingAddress: { address: '85 Library Road East', city: 'Venice', country: 'Italy', postalCode: '30121' },
    timeline: [
      { time: '2026-06-16 04:20', event: 'Order placed, credit card payment confirmed', actor: 'Client Gateway' }
    ]
  },
  {
    id: 'o_1003',
    orderNumber: 'SO20260616-1003',
    customerName: 'Sarah Connor',
    customerEmail: 'sconnor@cyberdyne.net',
    createdAt: '2026-06-16T08:12:00Z',
    total: 1580,
    subtotal: 1580,
    tax: 0,
    shipping: 0,
    items: [
      { productId: 'p3', variantId: undefined, title: 'Ergonomic Mesh Task Chair S3', quantity: 1, price: 1580, image: 'https://images.unsplash.com/photo-1505797149-43b0069ec26b?auto=format&fit=crop&q=80&w=150' }
    ],
    paymentStatus: 'unpaid',
    shippingStatus: 'unshipped',
    status: 'unpaid',
    shippingAddress: { address: '228 Industrial Way Block 4', city: 'Los Angeles', country: 'United States', postalCode: '90001' },
    notes: 'Urgent, call before delivery.',
    timeline: [
      { time: '2026-06-16 08:12', event: 'Draft order created by Sales AI Assistant, pending wire transfer', actor: 'AI Employee' }
    ]
  }
];

const INITIAL_CUSTOMERS: Customer[] = [
  {
    id: 'c1',
    name: 'Elena Vance',
    email: 'elena.vance@blackmesa.org',
    phone: '+1 505-888-9001',
    country: 'United States',
    city: 'White Sands',
    tags: ['VIP', 'Repeat Buyer', 'Smart Tech'],
    orderCount: 4,
    totalSpent: 12580,
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    status: 'active',
    isVip: true,
    createdAt: '2026-01-04T00:00:00Z'
  },
  {
    id: 'c2',
    name: 'Marcus Brody',
    email: 'marcus.brody@museum.org',
    phone: '+39 041-88122',
    country: 'Italy',
    city: 'Venice',
    tags: ['B2B Partner', 'New Account'],
    orderCount: 1,
    totalSpent: 189,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    status: 'active',
    isVip: false,
    createdAt: '2026-06-15T00:00:00Z'
  },
  {
    id: 'c3',
    name: 'Sarah Connor',
    email: 'sconnor@cyberdyne.net',
    phone: '+1 213-998-1029',
    country: 'United States',
    city: 'Los Angeles',
    tags: ['High Value'],
    orderCount: 2,
    totalSpent: 4200,
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=150',
    status: 'active',
    isVip: false,
    createdAt: '2026-03-22T00:00:00Z'
  },
  {
    id: 'c4',
    name: 'John Connor',
    email: 'jconnor@resistance.net',
    phone: '+1 213-555-8291',
    country: 'Canada',
    city: 'Toronto',
    tags: ['Inactive Account'],
    orderCount: 0,
    totalSpent: 0,
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=150',
    status: 'inactive',
    isVip: false,
    createdAt: '2025-12-10T00:00:00Z'
  }
];

const INITIAL_DISCOUNTS: Discount[] = [
  { id: 'd1', code: 'PROMOREACT20', type: 'percentage', value: 20, minRequirement: 500, timesUsed: 42, status: 'active', startDate: '2026-01-01', endDate: '2026-12-31' },
  { id: 'd2', code: 'VIPGIFT100', type: 'fixed_amount', value: 100, minRequirement: 1000, timesUsed: 12, status: 'active', startDate: '2026-03-01' },
  { id: 'd3', code: 'FREETRANS', type: 'free_shipping', value: 0, minRequirement: 199, timesUsed: 89, status: 'active', startDate: '2026-05-15' },
  { id: 'd4', code: 'SUMMERDRIVE', type: 'buy_x_get_y', value: 100, minRequirement: 3000, timesUsed: 0, status: 'scheduled', startDate: '2026-07-01', endDate: '2026-08-31' }
];

const INITIAL_BLOGS: BlogArticle[] = [
  { id: 'b1', title: 'How to Build an Ergonomic Workspace in 2026', content: 'In today s post, we layout the physiological benefits of utilizing fully postured mesh task chairs and the optimal desk heights for peak typing speeds...', author: 'SaaS Design Team', coverImage: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=400', tags: ['Ergonomics', 'Workspace', 'Furniture'], status: 'published', createdAt: '2026-05-10T08:00:00Z' },
  { id: 'b2', title: 'Why Intelligent Smart Home Integrations Boost Retail LTV', content: 'Understanding standard RGB lamp scheduling with Alexa API is transforming standard consumer loyalty curves...', author: 'API Engineer', coverImage: 'https://images.unsplash.com/photo-1558002038-1055907df827?auto=format&fit=crop&q=80&w=400', tags: ['Smart Home', 'SaaS', 'API'], status: 'published', createdAt: '2026-06-12T10:00:00Z' }
];

const INITIAL_MARKETS: MarketProfile[] = [
  { id: 'm1', name: 'Domestic Market', countryCode: 'CN', currency: 'CNY', exchangeRate: 1.0, isActive: true, b2bDiscount: 10, customsDutyRate: 0 },
  { id: 'm2', name: 'North American Market', countryCode: 'US', currency: 'USD', exchangeRate: 7.25, isActive: true, b2bDiscount: 15, customsDutyRate: 5 },
  { id: 'm3', name: 'European Union Market', countryCode: 'DE', currency: 'EUR', exchangeRate: 7.82, isActive: true, b2bDiscount: 20, customsDutyRate: 12 },
  { id: 'm4', name: 'Japan Region Market', countryCode: 'JP', currency: 'JPY', exchangeRate: 0.046, isActive: false, b2bDiscount: 5, customsDutyRate: 8 }
];

const INITIAL_APP_MARKET: AppMarketItem[] = [
  {
    id: 'app_seo_magic',
    name: 'AI SEO Magic Optimizer',
    tagline: 'Supercharge search positions with automated descriptions & metadata.',
    description: 'Directly hooks into your Commodity editing page and drafts optimal, search-engine targeted headings and descriptions in 20+ global languages using Gemini AI models.',
    developer: 'InnoTech Solutions',
    version: 'v2.4.1',
    installCount: 5410,
    rating: 4.8,
    price: 49,
    billingPeriod: 'monthly',
    category: 'Marketing',
    icon: '✨',
    permissionsRequired: ['products:read', 'products:write', 'seo_metadata:write'],
    features: ['Auto-generation of tags', 'Image alternative text tagging', 'Google Search console integration']
  },
  {
    id: 'app_whatsapp_notify',
    name: 'WhatsApp Business Automations',
    tagline: 'Instantly notify customers of order statuses & tracking.',
    description: 'Increases customer retention and loyalty by issuing custom templates directly to users WhatsApp upon order creation, shipping, and successful payment.',
    developer: 'Communication Cloud',
    version: 'v1.1.2',
    installCount: 3200,
    rating: 4.6,
    price: 39,
    billingPeriod: 'monthly',
    category: 'Customer Service',
    icon: '💬',
    permissionsRequired: ['orders:read', 'customers:read'],
    features: ['Auto track number message', 'Abandon cart notification', 'Special agent live backup link']
  },
  {
    id: 'app_multi_currency_point',
    name: 'Apex Loyalty Rewards & B2B Points',
    tagline: 'Retain high-value customers with tailored reward metrics.',
    description: 'Engineered for high-volume enterprise stores. Setup VIP client points triggers, B2B wholesale credits, and custom multi-currency rewards systems.',
    developer: 'Apex Financial',
    version: 'v3.0.0',
    installCount: 1800,
    rating: 4.9,
    price: 120,
    billingPeriod: 'monthly',
    category: 'Loyalty & B2B',
    icon: '💎',
    permissionsRequired: ['customers:read', 'customers:write', 'orders:read', 'discounts:write'],
    features: ['Tiered credit settings', 'Custom checkout credit applied', 'Full translation support']
  },
  {
    id: 'app_realtime_reviews',
    name: 'Spectra Customer Reviews Center',
    tagline: 'Import and showcase multi-angle reviews on products.',
    description: 'Import review comments from Amazon, Alibaba, or Custom lists. Fully integrate dynamic star visualizer widgets inside Online Store page headers.',
    developer: 'TrustSphere',
    version: 'v1.5.0',
    installCount: 940,
    rating: 4.2,
    price: 0,
    billingPeriod: 'monthly',
    category: 'Content & Conversion',
    icon: '⭐',
    permissionsRequired: ['products:read', 'content:write'],
    features: ['Automated review reminders via email', 'Spam comments filtration engine', 'Visual photo stars grid']
  }
];

const INITIAL_INSTALLED: AppInstall[] = [
  { id: 'inst_1', appId: 'app_seo_magic', installedAt: '2026-04-12T10:00:00Z', status: 'active', licenseKey: 'LIC-66E-AA3-902BC' },
  { id: 'inst_2', appId: 'app_whatsapp_notify', installedAt: '2026-05-15T15:20:00Z', status: 'active', licenseKey: 'LIC-WHATS-99DA98B' }
];

const INITIAL_REVIEWS: AppReview[] = [
  { id: 'rev_1', appId: 'app_seo_magic', user: 'Vance Industries', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=50', rating: 5, comment: 'Outstanding. Saves us dozens of hours translating our desk collections for the European Union market.', date: '2026-05-20' },
  { id: 'rev_2', appId: 'app_seo_magic', user: 'Cyberdyne Admin', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=50', rating: 4, comment: 'Very useful, the Gemini output fits our professional style closely. Looking forward to bulk update capabilities.', date: '2026-06-01' }
];

const INITIAL_DEV_APPS: DeveloperApp[] = [
  {
    id: 'dev_app_1',
    name: 'Stripe API Bridge',
    apiKey: 'pk_live_51MsaEED89BC1A92B10CD927A0',
    apiSecret: 'sk_live_51MsaEED89FEAC_SECRET_902D8B1A02E',
    appStatus: 'live',
    webhookUrl: 'https://api.mycommerce.com/stripe/v3/webhooks',
    description: 'Corporate checkout bridge matching actual global bank routing triggers. Generates real-time invoice registers.',
    logo: '💳',
    scopes: ['orders:read', 'orders:write', 'finances:read'],
    createdAt: '2026-02-15T08:30:00Z'
  }
];

const INITIAL_AUDITS: AuditLog[] = [
  { id: 'aud_1', timestamp: '2026-06-16 08:30', user: 'Administrator (Super)', role: 'SUPER_ADMIN', action: 'Login Success via Single-Sign On (2FA)', module: 'Security Auth', ip: '192.168.1.15', status: 'success' },
  { id: 'aud_2', timestamp: '2026-06-16 08:31', user: 'Administrator (Super)', role: 'SUPER_ADMIN', action: 'Toggle Developer SandBox Environment', module: 'Developer Ctr', ip: '192.168.1.15', status: 'success' },
  { id: 'aud_3', timestamp: '2026-06-16 04:22', user: 'External Webhook Engine', role: 'DEVELOPER', action: 'API POST Invoke /api/v1/orders/SO20260616-1002', module: 'API Gateway', ip: '10.224.91.43', status: 'success' },
  { id: 'aud_4', timestamp: '2026-06-15 18:00', user: 'Elena Operator', role: 'OPS_ADMIN', action: 'Marked order SO20260615-1001 as Shipped', module: 'Order Center', ip: '192.168.2.98', status: 'success' },
  { id: 'aud_5', timestamp: '2026-06-15 22:15', user: 'SaaS Auto Backup', role: 'STAFF_USER', action: 'Database Replication Exception (Retry Succeeded)', module: 'Cloud SQL Sync', ip: '127.0.0.1', status: 'warning' }
];

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Load state from localStorage if exists, else seed
  const [products, setProducts] = useState<Product[]>(() => {
    const val = localStorage.getItem('saas_products');
    return val ? JSON.parse(val) : INITIAL_PRODUCTS;
  });
  
  const [orders, setOrders] = useState<Order[]>(() => {
    const val = localStorage.getItem('saas_orders');
    return val ? JSON.parse(val) : INITIAL_ORDERS;
  });

  const [customers, setCustomers] = useState<Customer[]>(() => {
    const val = localStorage.getItem('saas_customers');
    return val ? JSON.parse(val) : INITIAL_CUSTOMERS;
  });

  const [discounts, setDiscounts] = useState<Discount[]>(() => {
    const val = localStorage.getItem('saas_discounts');
    return val ? JSON.parse(val) : INITIAL_DISCOUNTS;
  });

  const [blogs, setBlogs] = useState<BlogArticle[]>(() => {
    const val = localStorage.getItem('saas_blogs');
    return val ? JSON.parse(val) : INITIAL_BLOGS;
  });

  const [markets, setMarkets] = useState<MarketProfile[]>(() => {
    const val = localStorage.getItem('saas_markets');
    return val ? JSON.parse(val) : INITIAL_MARKETS;
  });

  const [installedApps, setInstalledApps] = useState<AppInstall[]>(() => {
    const val = localStorage.getItem('saas_installed_apps');
    return val ? JSON.parse(val) : INITIAL_INSTALLED;
  });

  const [appReviews, setAppReviews] = useState<AppReview[]>(() => {
    const val = localStorage.getItem('saas_reviews');
    return val ? JSON.parse(val) : INITIAL_REVIEWS;
  });

  const [developerApps, setDeveloperApps] = useState<DeveloperApp[]>(() => {
    const val = localStorage.getItem('saas_developer_apps');
    return val ? JSON.parse(val) : INITIAL_DEV_APPS;
  });

  const [webhookLogs, setWebhookLogs] = useState<WebhookDeliveryLog[]>([]);
  const [developerLogs, setDeveloperLogs] = useState<DeveloperRequestLog[]>([]);

  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(() => {
    const val = localStorage.getItem('saas_audit_logs');
    return val ? JSON.parse(val) : INITIAL_AUDITS;
  });

  const [activeRole, setActiveRole] = useState<SysRoleCode>('SUPER_ADMIN');
  const [currentUser, setCurrentUser] = useState<SysUser>({
    id: 'u_1',
    username: 'Elena Vance Operator',
    email: 'u3106141290@gmail.com',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=150',
    role: 'SUPER_ADMIN',
    status: 'active',
    lastLogin: '2026-06-16 08:30'
  });

  // Real-time fluctuating metrics
  const [onlineVisitors, setOnlineVisitors] = useState(142);
  const [todaySales, setTodaySales] = useState(4820);
  const [todayOrdersCount, setTodayOrdersCount] = useState(2);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('saas_products', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('saas_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('saas_customers', JSON.stringify(customers));
  }, [customers]);

  useEffect(() => {
    localStorage.setItem('saas_discounts', JSON.stringify(discounts));
  }, [discounts]);

  useEffect(() => {
    localStorage.setItem('saas_blogs', JSON.stringify(blogs));
  }, [blogs]);

  useEffect(() => {
    localStorage.setItem('saas_markets', JSON.stringify(markets));
  }, [markets]);

  useEffect(() => {
    localStorage.setItem('saas_installed_apps', JSON.stringify(installedApps));
  }, [installedApps]);

  useEffect(() => {
    localStorage.setItem('saas_reviews', JSON.stringify(appReviews));
  }, [appReviews]);

  useEffect(() => {
    localStorage.setItem('saas_developer_apps', JSON.stringify(developerApps));
  }, [developerApps]);

  useEffect(() => {
    localStorage.setItem('saas_audit_logs', JSON.stringify(auditLogs));
  }, [auditLogs]);

  // Handle active role update
  useEffect(() => {
    setCurrentUser(prev => ({
      ...prev,
      role: activeRole,
      username: activeRole === 'SUPER_ADMIN' ? 'Admin (Super)' : activeRole === 'OPS_ADMIN' ? 'Ops Manager' : activeRole === 'FINANCE_ADMIN' ? 'Finance Chief' : activeRole === 'DEVELOPER' ? 'App Dev Lead' : 'Staff Clerk'
    }));
  }, [activeRole]);

  // Synchronize state with backend APIs on load
  useEffect(() => {
    fetch('/api/apps')
      .then(res => res.json())
      .then(data => {
        if (data.installed) {
          setInstalledApps(data.installed);
        }
      })
      .catch(err => console.log('Apps synchronizer notice: using local cached state.', err));

    fetch('/api/developer/app/list')
      .then(res => res.json())
      .then(data => {
        if (data.developerApps) {
          setDeveloperApps(data.developerApps);
        }
      })
      .catch(err => console.log('Developer synchronizer notice: using local cached state.', err));

    fetch('/api/developer/logs')
      .then(res => res.json())
      .then(data => {
        if (data.webhookLogs) setWebhookLogs(data.webhookLogs);
        if (data.developerLogs) setDeveloperLogs(data.developerLogs);
      })
      .catch(err => console.log('Developer logs synchronizer notice: using local cached state.', err));

    fetch('/api/audit-logs')
      .then(res => res.json())
      .then(data => {
        if (data.logs) {
          setAuditLogs(data.logs);
        }
      })
      .catch(err => console.log('Audit logs synchronizer notice: using local cached state.', err));
  }, []);

  // Real-time updates effect (every 5 seconds)
  useEffect(() => {
    const handleInterval = () => {
      // Fluctuate visitors
      setOnlineVisitors(prev => {
        const diff = Math.floor(Math.random() * 15) - 7;
        const next = prev + diff;
        return next > 20 ? next : 20;
      });

      // Fluctuate sales/orders occasionally (simulate receiving a sale!)
      if (Math.random() > 0.85) {
        setTodayOrdersCount(prev => prev + 1);
        const addedSale = Math.floor(Math.random() * 400) + 99;
        setTodaySales(prev => prev + addedSale);
        
        // Add random log
        const names = ['Michael Scott', 'Jim Halpert', 'Dwight Schrute', 'Pam Beesly', 'Angela Martin'];
        const randomName = names[Math.floor(Math.random() * names.length)];
        
        addAuditLog(`New checkout created via Customer Center: ${randomName}`, 'Customer Checkout', 'success');
      }
    };

    const timer = setInterval(handleInterval, 5000);
    return () => clearInterval(timer);
  }, []);

  const addAuditLog = (action: string, module: string, status: AuditLog['status']) => {
    fetch('/api/audit-logs/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, module, status, user: currentUser.username, role: activeRole })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.logs) {
          setAuditLogs(data.logs);
        }
      })
      .catch(err => {
        console.error("Audit log post failed, reverting to local mock state:", err);
        const newLog: AuditLog = {
          id: `aud_${Date.now()}`,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 16),
          user: currentUser.username,
          role: activeRole,
          action,
          module,
          ip: '192.168.1.15',
          status
        };
        setAuditLogs(prev => [newLog, ...prev]);
      });
  };

  // --- Product Mutators ---
  const addProduct = (p: Omit<Product, 'id' | 'variants'> & { variants?: any[] }) => {
    const newId = `p${Date.now()}`;
    const formatted: Product = {
      ...p,
      id: newId,
      variants: p.variants ? p.variants.map((v, i) => ({ ...v, id: `${newId}-v${i}` })) : []
    };
    setProducts(prev => [formatted, ...prev]);
    addAuditLog(`Created Product: ${p.title} (SKU: ${p.sku})`, 'Product Center', 'success');
  };

  const updateProduct = (p: Product) => {
    setProducts(prev => prev.map(item => item.id === p.id ? p : item));
    addAuditLog(`Modified Product details: ${p.title}`, 'Product Center', 'success');
  };

  const deleteProduct = (id: string) => {
    const target = products.find(x => x.id === id);
    setProducts(prev => prev.filter(item => item.id !== id));
    addAuditLog(`Archived/Deleted Product: ${target?.title || id}`, 'Product Center', 'warning');
  };

  // --- Order Mutators ---
  const createOrder = (o: Omit<Order, 'id' | 'orderNumber' | 'createdAt' | 'timeline'> & { notes?: string }) => {
    const subtotal = o.items.reduce((s, x) => s + (x.price * x.quantity), 0);
    const tax = Math.round(subtotal * 0.08);
    const total = subtotal + tax + o.shipping;
    const newId = `o_${Date.now()}`;
    const formatted: Order = {
      ...o,
      id: newId,
      orderNumber: `SO20260616-${Math.floor(Math.random() * 9000) + 1000}`,
      createdAt: new Date().toISOString(),
      subtotal,
      tax,
      total,
      status: o.status,
      timeline: [
        { time: new Date().toISOString().replace('T', ' ').substring(0, 16), event: 'Order initiated', actor: currentUser.username }
      ]
    };
    setOrders(prev => [formatted, ...prev]);
    addAuditLog(`Manually drafted sale Order ${formatted.orderNumber} for client ${o.customerName}`, 'Order Center', 'success');
  };

  const updateOrder = (o: Order) => {
    setOrders(prev => prev.map(item => item.id === o.id ? o : item));
    addAuditLog(`Saved Order modifications: ${o.orderNumber}`, 'Order Center', 'success');
  };

  const shipOrder = (id: string, trackingNum: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === id) {
        return {
          ...o,
          shippingStatus: 'shipped',
          status: o.status === 'unpaid' ? 'unpaid' : 'shipped',
          timeline: [
            ...o.timeline,
            { time: new Date().toISOString().replace('T', ' ').substring(0, 16), event: `Marked package Shipped. Track #: ${trackingNum}`, actor: currentUser.username }
          ]
        };
      }
      return o;
    }));
    addAuditLog(`Shipped Order ID ${id} with tracking #${trackingNum}`, 'Order Center', 'success');
  };

  const refundOrder = (id: string, amount: number, refundItems: boolean) => {
    setOrders(prev => prev.map(o => {
      if (o.id === id) {
        return {
          ...o,
          paymentStatus: amount >= o.total ? 'refunded' : 'partially_refunded',
          status: 'refunded',
          timeline: [
            ...o.timeline,
            { time: new Date().toISOString().replace('T', ' ').substring(0, 16), event: `Refund issued for CNY ${amount}. Restocked items: ${refundItems}`, actor: currentUser.username }
          ]
        };
      }
      return o;
    }));
    addAuditLog(`Issued partial/full refund CNY ${amount} on order ID ${id}`, 'Finance Center', 'warning');
  };

  // --- Customer Mutators ---
  const addCustomer = (c: Omit<Customer, 'id' | 'createdAt' | 'orderCount' | 'totalSpent'>) => {
    const formatted: Customer = {
      ...c,
      id: `c${Date.now()}`,
      createdAt: new Date().toISOString(),
      orderCount: 0,
      totalSpent: 0
    };
    setCustomers(prev => [formatted, ...prev]);
    addAuditLog(`Registered Customer CRM profile: ${c.name}`, 'Customer Center', 'success');
  };

  const updateCustomer = (c: Customer) => {
    setCustomers(prev => prev.map(item => item.id === c.id ? c : item));
    addAuditLog(`Updated profile detail: ${c.name}`, 'Customer Center', 'success');
  };

  // --- Discount Mutators ---
  const addDiscount = (d: Omit<Discount, 'id' | 'timesUsed'>) => {
    const formatted: Discount = {
      ...d,
      id: `d${Date.now()}`,
      timesUsed: 0
    };
    setDiscounts(prev => [formatted, ...prev]);
    addAuditLog(`Configured Discount coupon: ${d.code}`, 'Discount Center', 'success');
  };

  const updateDiscount = (d: Discount) => {
    setDiscounts(prev => prev.map(item => item.id === d.id ? d : item));
    addAuditLog(`Modified Coupon settings: ${d.code}`, 'Discount Center', 'success');
  };

  // --- Blogs Mutators ---
  const addBlog = (b: Omit<BlogArticle, 'id' | 'createdAt'>) => {
    const formatted: BlogArticle = {
      ...b,
      id: `b${Date.now()}`,
      createdAt: new Date().toISOString()
    };
    setBlogs(prev => [formatted, ...prev]);
    addAuditLog(`Published Blog post: ${b.title}`, 'Content Center', 'success');
  };

  const updateBlog = (b: BlogArticle) => {
    setBlogs(prev => prev.map(item => item.id === b.id ? b : item));
    addAuditLog(`Edited Blog post details: ${b.title}`, 'Content Center', 'success');
  };

  const updateMarket = (m: MarketProfile) => {
    setMarkets(prev => prev.map(item => item.id === m.id ? m : item));
    addAuditLog(`Modified settings for Market: ${m.name}`, 'Market Center', 'success');
  };

  // --- App Operations ---
  const installApp = (appId: string) => {
    if (installedApps.some(a => a.appId === appId)) return;
    fetch('/api/apps/install', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.installed) {
          setInstalledApps(data.installed);
          addAuditLog(`Installed App plugin: ${appId}`, 'App Center', 'success');
        }
      })
      .catch(err => {
        console.error("Install app backend error, falling back to local simulation:", err);
        const newInstall: AppInstall = {
          id: `inst_${Date.now()}`,
          appId,
          installedAt: new Date().toISOString(),
          status: 'active',
          licenseKey: `LIC-LOCAL-${Math.random().toString(36).substring(2, 6).toUpperCase()}`
        };
        setInstalledApps(prev => [...prev, newInstall]);
        const item = INITIAL_APP_MARKET.find(x => x.id === appId);
        addAuditLog(`Installed App plugin (Local Fallback): ${item?.name || appId}`, 'App Center', 'success');
      });
  };

  const uninstallApp = (appId: string) => {
    fetch('/api/apps/uninstall', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.installed) {
          setInstalledApps(data.installed);
          addAuditLog(`Uninstalled App plugin: ${appId}`, 'App Center', 'warning');
        }
      })
      .catch(err => {
        console.error("Uninstall app backend error, falling back to local simulation:", err);
        setInstalledApps(prev => prev.filter(x => x.appId !== appId));
        const item = INITIAL_APP_MARKET.find(x => x.id === appId);
        addAuditLog(`Uninstalled App plugin (Local Fallback): ${item?.name || appId}`, 'App Center', 'warning');
      });
  };

  const addAppReview = (appId: string, rating: number, comment: string) => {
    fetch('/api/apps/review', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId, rating, comment })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.reviews) {
          setAppReviews(data.reviews);
          addAuditLog(`Submitted Product review comment for App code: ${appId}`, 'App Center', 'success');
        }
      })
      .catch(err => {
        console.error("Add app review backend error, falling back to local simulation:", err);
        const newRev: AppReview = {
          id: `rev_${Date.now()}`,
          appId,
          user: currentUser.username,
          avatar: currentUser.avatar,
          rating,
          comment,
          date: new Date().toISOString().split('T')[0]
        };
        setAppReviews(prev => [newRev, ...prev]);
        addAuditLog(`Submitted Product review comment for App code (Local Fallback): ${appId}`, 'App Center', 'success');
      });
  };

  // --- Developer Operations ---
  const createDeveloperApp = (app: Omit<DeveloperApp, 'id' | 'apiKey' | 'apiSecret' | 'createdAt'>) => {
    fetch('/api/developer/app/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(app)
    })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.developerApps) {
          setDeveloperApps(data.developerApps);
          addAuditLog(`Created Dev Application ID: ${app.name}`, 'Developer Center', 'success');
        }
      })
      .catch(err => {
        console.error("Create dev app backend error, falling back to local simulation:", err);
        const newId = `dev_app_${Date.now()}`;
        const newApp: DeveloperApp = {
          ...app,
          id: newId,
          apiKey: `pk_${app.appStatus === 'live' ? 'live' : 'test'}_${Math.random().toString(36).substring(2, 16)}`,
          apiSecret: `sk_${app.appStatus === 'live' ? 'live' : 'test'}_${Math.random().toString(36).substring(2, 20).toUpperCase()}`,
          createdAt: new Date().toISOString()
        };
        setDeveloperApps(prev => [...prev, newApp]);
        addAuditLog(`Created Dev Application ID (Local Fallback): ${newApp.name}`, 'Developer Center', 'success');
      });
  };

  const updateDeveloperApp = (app: DeveloperApp) => {
    setDeveloperApps(prev => prev.map(item => item.id === app.id ? app : item));
    addAuditLog(`Modified Dev Application configuration: ${app.name}`, 'Developer Center', 'success');
  };

  const triggerWebhookSimulation = (appId: string, event: string, payload: any) => {
    fetch('/api/developer/webhook', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId, event, payload })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          if (data.webhookLogs) setWebhookLogs(data.webhookLogs);
          if (data.developerLogs) setDeveloperLogs(data.developerLogs);
          addAuditLog(`Dispatched Webhook ${event} through API gateway`, 'Webhook Center', 'success');
        }
      })
      .catch(err => {
        console.error("Trigger Webhook backend error, falling back to local simulation:", err);
        const statusRand = Math.random() > 0.15 ? 'success' : 'failed';
        const responseCode = statusRand === 'success' ? 200 : 503;
        const devApp = developerApps.find(a => a.id === appId);
        
        const newLog: WebhookDeliveryLog = {
          id: `wh_${Date.now()}`,
          appId,
          url: devApp?.webhookUrl || 'https://sandbox.internal/hook',
          event,
          payload: JSON.stringify(payload, null, 2),
          status: statusRand,
          responseCode,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19)
        };

        const newReq: DeveloperRequestLog = {
          id: `req_${Date.now()}`,
          appId,
          method: 'POST',
          endpoint: '/api/v1/webhook/webhook_simulation',
          statusCode: responseCode,
          ipAddress: '10.224.2.145',
          timestamp: new Date().toISOString().substring(11, 19)
        };

        setWebhookLogs(prev => [newLog, ...prev].slice(0, 50));
        setDeveloperLogs(prev => [newReq, ...prev].slice(0, 50));
        addAuditLog(`Dispatched simulated Webhook ${event} targeting ${newLog.url} (Local Fallback)`, 'Webhook Center', statusRand === 'success' ? 'success' : 'error');
      });
  };

  return (
    <AppContext.Provider value={{
      products, orders, customers, discounts, blogs, markets,
      appMarketItems: INITIAL_APP_MARKET, installedApps, appReviews, developerApps,
      webhookLogs, developerLogs, auditLogs, currentUser, activeRole,
      onlineVisitors, todaySales, todayOrdersCount,
      
      setProducts, addProduct, updateProduct, deleteProduct,
      setOrders, createOrder, updateOrder, shipOrder, refundOrder,
      setCustomers, addCustomer, updateCustomer,
      setDiscounts, addDiscount, updateDiscount,
      setBlogs, addBlog, updateBlog,
      setMarkets, updateMarket,
      installApp, uninstallApp, addAppReview,
      createDeveloperApp, updateDeveloperApp, triggerWebhookSimulation,
      addAuditLog, setActiveRole, setCurrentUser
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppState = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useAppState must be used within an AppProvider');
  }
  return context;
};
