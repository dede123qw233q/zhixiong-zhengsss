import React, { useState, useEffect } from 'react';
import { useAppState } from '../context/AppContext';
import { 
  Shield, Lock, CheckCircle2, Terminal, Plus, Trash2, Key, Store, Truck, 
  CreditCard, ShoppingBag, Mail, Globe, MapPin, Users, Receipt, Link2, 
  Languages, Share2, Puzzle, Database, BarChart2, Eye, CircleDot, HelpCircle, Save
} from 'lucide-react';

type SettingsTab = 
  | 'STORE_DETAILS' 
  | 'SHIPPING_DELIVERY' 
  | 'PAYMENTS' 
  | 'CHECKOUT' 
  | 'NOTIFICATIONS' 
  | 'TAXES_DUTIES' 
  | 'LOCATIONS' 
  | 'USERS_PERMISSIONS' 
  | 'BILLING' 
  | 'DOMAINS' 
  | 'LANGUAGES' 
  | 'SALES_CHANNELS' 
  | 'APPS_CHANNELS' 
  | 'CUSTOM_DATA' 
  | 'TRACKING_PIXELS' 
  | 'PRIVACY_COMPLIANCE';

export const SettingsCenter: React.FC = () => {
  const { activeRole, setActiveRole, addAuditLog } = useAppState();
  const [activeTab, setActiveTab] = useState<SettingsTab>('STORE_DETAILS');
  const [notification, setNotification] = useState<string | null>(null);

  // Helper to show interactive toast
  const showToast = (message: string) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  // ================= GENERAL SETTINGS STATES =================
  // 1. Store Details
  const [storeName, setStoreName] = useState('星联全球数字零售 (Starlink Global Retail)');
  const [contactEmail, setContactEmail] = useState('u3106141290@gmail.com');
  const [storePhone, setStorePhone] = useState('+86 138-0013-8000');
  const [currency, setCurrency] = useState('CNY');
  const [timezone, setTimezone] = useState('Asia/Shanghai (GMT+8)');
  const [storeAddress, setStoreAddress] = useState('中国深圳市南山区粤海街道高新科技园T2-A栋8楼');

  // 2. Shipping & Delivery
  const [shippingRates, setShippingRates] = useState([
    { id: 'sh_1', zone: '中国大陆主干区', carrier: '顺丰标快', rate: 15, freeMin: 199 },
    { id: 'sh_2', zone: '港澳台特别行政区', carrier: 'DHL Global Express', rate: 45, freeMin: 399 },
    { id: 'sh_3', zone: '北美与欧洲地区 (Markets)', carrier: 'FedEx Priority', rate: 120, freeMin: 999 }
  ]);
  const [newZone, setNewZone] = useState('');
  const [newCarrier, setNewCarrier] = useState('');
  const [newRate, setNewRate] = useState('');
  const [newFreeMin, setNewFreeMin] = useState('');

  // 3. Payments Config
  const [shopifyPaymentsActive, setShopifyPaymentsActive] = useState(true);
  const [paypalActive, setPaypalActive] = useState(false);
  const [stripeLiveMode, setStripeLiveMode] = useState(true);
  const [selectedGateway, setSelectedGateway] = useState('Shopify Payments');

  // 4. Checkout Config
  const [checkoutMethod, setCheckoutMethod] = useState<'email' | 'phone_email'>('phone_email');
  const [requireLogin, setRequireLogin] = useState(false);
  const [customTips, setCustomTips] = useState<number[]>([10, 15, 20]);
  const [tipsEnabled, setTipsEnabled] = useState(true);

  // 5. Notifications templates state
  const [notifTemplates, setNotifTemplates] = useState([
    { code: 'order_confirmed', name: '订单确认函 (Order Confirmation)', channel: 'Email', status: 'Enabled' },
    { code: 'shipping_update', name: '发货物流更新 (Shipping Update)', channel: 'SMS/Email', status: 'Enabled' },
    { code: 'payment_refunded', name: '付款退款回执 (Refund Notification)', channel: 'Email', status: 'Enabled' },
    { code: 'abandoned_checkout', name: '弃购挽回触发 (Abandoned Recovery)', channel: 'Email', status: 'Enabled' }
  ]);

  // 6. Taxes and duties
  const [taxMode, setTaxMode] = useState<'inclusive' | 'exclusive'>('exclusive');
  const [taxRegions, setTaxRegions] = useState([
    { region: '中国本土 (增值税)', rate: 13 },
    { region: '欧盟 (VAT 包含关税)', rate: 19 },
    { region: '北美地区 (Sales Tax)', rate: 8 }
  ]);

  // 7. Physical Store Locations
  const [locations, setLocations] = useState([
    { id: 'loc_1', name: '华南一号中央智慧仓', address: '深圳前海内保税物流园A5栋101', type: '仓库 / 分拣中心', active: true },
    { id: 'loc_2', name: '香港国际航空中转备用库', address: '香港屯门龙门路3号', type: '中转保税仓', active: true },
    { id: 'loc_3', name: '东京涩谷街区旗舰体验店', address: 'Shibuya 2-chome, Tokyo', type: '实体线下零售店', active: false }
  ]);

  // 8. Users & Permissions
  const [staffUsers, setStaffUsers] = useState([
    { name: 'Elena Vance', email: 'elena.vance@blackmesa.org', role: 'SUPER_ADMIN', status: 'Active' },
    { name: 'Marcus Brody', email: 'marcus.brody@museum.org', role: 'FINANCE_ADMIN', status: 'Active' },
    { name: 'Sarah Connor', email: 'sconnor@cyberdyne.net', role: 'OPS_ADMIN', status: 'Active' },
    { name: 'John Connor', email: 'jconnor@resistance.net', role: 'STAFF_USER', status: 'Suspended' }
  ]);

  // 9. Billing
  const [paymentCard, setPaymentCard] = useState('**** **** **** 8201 (VISA)');
  const [pendingBill, setPendingBill] = useState('79.00 USD');
  const [billingHistory, setBillingHistory] = useState([
    { id: 'bill_03', date: '2026-06-01', amount: '79.00 USD', item: 'Shopify Plus / Custom Enterprise Plan', status: 'Paid' },
    { id: 'bill_02', date: '2026-05-01', amount: '128.00 USD', item: 'Shopify Plus + SEO app subscription', status: 'Paid' }
  ]);

  // 10. Domains
  const [domains, setDomains] = useState([
    { domain: 'www.starlink-global.com', role: 'Primary', certificate: 'SSL Active / Secure' },
    { domain: 'starlink-global-shop.myshopify.com', role: 'Fallback redirect', certificate: 'Fully mapped' }
  ]);
  const [newDomainInput, setNewDomainInput] = useState('');

  // 11. Languages
  const [defaultLang, setDefaultLang] = useState('zh-CN (简体中文)');
  const [supportedLangs, setSupportedLangs] = useState(['简体中文', 'English', 'Español']);

  // 12. Sales Channels states
  const [channels, setChannels] = useState([
    { name: 'Online Store (在线商店)', status: 'Connected', ordersTracked: 1420 },
    { name: 'Instagram Shopping Feed', status: 'Connected', ordersTracked: 310 },
    { name: 'TikTok Shop Direct Sync', status: 'Connected', ordersTracked: 59 },
    { name: 'Google Merchant Center', status: 'Disconnected', ordersTracked: 0 }
  ]);

  // 13. Installed Apps list in Settings matching store state
  const [sandboxClients, setSandboxClients] = useState([
    { appName: 'AI SEO Magic Optimizer', scopeRequired: ['products:read', 'products:write'], authorizedDate: '2026-04-12' },
    { appName: 'WhatsApp Business Automations', scopeRequired: ['orders:read', 'customers:read'], authorizedDate: '2026-05-15' }
  ]);

  // 14. Custom Data Metadata Schema (Metafields & Metaobjects)
  const [metafields, setMetafields] = useState([
    { id: 'meta_1', resource: '商品 (Products)', key: 'wash_care', type: 'Single line text', desc: '衣服的洗涤和日常保养注意事项' },
    { id: 'meta_2', resource: '商品 (Products)', key: 'warranty_years', type: 'Integer (Numeric)', desc: '品牌保修时长限制单位' },
    { id: 'meta_3', resource: '顾客 (Customers)', key: 'credit_rating', type: 'Rating (Decimal)', desc: '公司B2B多量采购信用星级' }
  ]);
  const [newMetaResource, setNewMetaResource] = useState<'Products' | 'Customers'>('Products');
  const [newMetaKey, setNewMetaKey] = useState('');
  const [newMetaDesc, setNewMetaDesc] = useState('');

  // 15. Pixels and Google tracking keys
  const [gaMeasurementId, setGaMeasurementId] = useState('G-89D0J21B00');
  const [fbPixelId, setFbPixelId] = useState('FB-9201992011');
  const [tiktokPixelId, setTiktokPixelId] = useState('TT-6620A10B');

  // 16. Privacy Compliance
  const [cookieConsentActive, setCookieConsentActive] = useState(true);
  const [gdprStrict, setGdprStrict] = useState(false);
  const [privacyPolicyLink, setPrivacyPolicyLink] = useState('www.starlink-global.com/legal/privacy');

  // Whitelist IP Filter
  const [ips, setIps] = useState<string[]>([
    '127.0.0.1',
    '192.168.1.1',
    '52.4.98.20'
  ]);
  const [typedIp, setTypedIp] = useState('');

  const handleAddIp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedIp) return;
    setIps(prev => [...prev, typedIp]);
    setTypedIp('');
    addAuditLog(`系统IP安全白名单新增控制项: ${typedIp}`, '星联设置中心', 'success');
    showToast(`成功加白 IP: ${typedIp}`);
  };

  const handleRemoveIp = (index: number) => {
    const targetIp = ips[index];
    setIps(prev => prev.filter((_, idx) => idx !== index));
    addAuditLog(`废弃系统IP隔离限制规则: ${targetIp}`, '星联设置中心', 'warning');
    showToast(`移除了 IP 规则: ${targetIp}`);
  };


  // ================= DYNAMIC FORM ACTIONS =================
  const handleSaveStoreDetails = () => {
    addAuditLog(`更新店铺基础设置。店铺名称: ${storeName}，币种: ${currency}`, '基础设置', 'success');
    showToast('店铺基础基本信息保存成功！');
  };

  const handleAddShippingRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newZone || !newCarrier || !newRate) return;
    const newR = {
      id: `sh_${Date.now()}`,
      zone: newZone,
      carrier: newCarrier,
      rate: parseFloat(newRate),
      freeMin: newFreeMin ? parseFloat(newFreeMin) : 0
    };
    setShippingRates(prev => [...prev, newR]);
    addAuditLog(`新增物流配属区域: ${newZone} 采用 ${newCarrier}`, '物流设置', 'success');
    showToast(`新建运费区域: ${newZone} 成功！`);
    setNewZone('');
    setNewCarrier('');
    setNewRate('');
    setNewFreeMin('');
  };

  const handleCreateMetafield = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMetaKey) return;
    const keyClean = newMetaKey.trim().toLowerCase().replace(/\s+/g, '_');
    const item = {
      id: `meta_${Date.now()}`,
      resource: newMetaResource === 'Products' ? '商品 (Products)' : '顾客 (Customers)',
      key: keyClean,
      type: 'Single line text',
      desc: newMetaDesc || '自定义元数据描述字段。'
    };
    setMetafields(prev => [...prev, item]);
    addAuditLog(`在资源 ${item.resource} 下定义通用元数据 key: ${keyClean}`, '自定义数据', 'success');
    showToast(`高阶自定义属性库 '${keyClean}' 写入成功`);
    setNewMetaKey('');
    setNewMetaDesc('');
  };

  const handleAddDomain = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDomainInput) return;
    const d = {
      domain: newDomainInput,
      role: 'Secondary',
      certificate: 'SSL Active / Pending handshake'
    };
    setDomains(prev => [...prev, d]);
    addAuditLog(`增加新的外部映射域名: ${newDomainInput}`, '域名系统', 'success');
    showToast(`域名 ${newDomainInput} 配置完毕，同步中...`);
    setNewDomainInput('');
  };


  const rolesList = [
    { 
      role: 'SUPER_ADMIN', 
      name: '超级管理员 (Super Admin)', 
      desc: '最高无上限管理授权。负责多租户大盘全局资源调度、全账期收支结算核销、及微服务密钥。',
      color: 'border-indigo-500/30 text-indigo-400 bg-indigo-950/20'
    },
    { 
      role: 'OPS_ADMIN', 
      name: '运营管理员 (Ops Manager)', 
      desc: '全权负责商城前台商品上架、系列(Collections)管理、促销方案以及客户分组。',
      color: 'border-emerald-500/30 text-emerald-400 bg-emerald-950/20'
    },
    { 
      role: 'FINANCE_ADMIN', 
      name: '财务管理员 (Finance Auditor)', 
      desc: '全面核算利润。查看账单发票、关税汇率对齐。可进入财务跟进 Shopify 进账历史。',
      color: 'border-amber-500/30 text-amber-500 bg-amber-950/20'
    },
    { 
      role: 'WAREHOUSE_ADMIN', 
      name: '仓储管理员 (Warehouse Admin)', 
      desc: '管理物理仓库及地点库存(Locations)。处理出库发货、库存分拔、低存货警戒。',
      color: 'border-violet-500/30 text-violet-400 bg-violet-950/20'
    },
    { 
      role: 'DEVELOPER', 
      name: '系统开发者 (SaaS Developer)', 
      desc: '生成微服务API Client Keys，编写 Webhooks。对开发者中心拥有完全权限。',
      color: 'border-cyan-500/30 text-cyan-400 bg-cyan-950/20'
    },
    { 
      role: 'STAFF_USER', 
      name: '普通业务员 (General Staff)', 
      desc: '查看基本订单详情，协助客户解答疑惑，没有系统底层更改权。',
      color: 'border-slate-500/30 text-slate-400 bg-slate-900/50'
    }
  ];

  // Tab Sidebar Elements Configuration List
  const settingsSidebarTabs: { id: SettingsTab; label: string; icon: React.ReactNode }[] = [
    { id: 'STORE_DETAILS', label: '🏪 店铺信息 (Details)', icon: <Store className="h-3.5 w-3.5" /> },
    { id: 'SHIPPING_DELIVERY', label: '📦 配送与发货 (Shipping)', icon: <Truck className="h-3.5 w-3.5" /> },
    { id: 'PAYMENTS', label: '💳 支付设置 (Payments)', icon: <CreditCard className="h-3.5 w-3.5" /> },
    { id: 'CHECKOUT', label: '🛒 结账流程 (Checkout)', icon: <ShoppingBag className="h-3.5 w-3.5" /> },
    { id: 'NOTIFICATIONS', label: '📧 告警与通知 (Alerts)', icon: <Mail className="h-3.5 w-3.5" /> },
    { id: 'TAXES_DUTIES', label: '🌍 税费制度 (Taxes & Duties)', icon: <Globe className="h-3.5 w-3.5" /> },
    { id: 'LOCATIONS', label: '📍 地点与多仓 (Locations)', icon: <MapPin className="h-3.5 w-3.5" /> },
    { id: 'USERS_PERMISSIONS', label: '🔒 角色与权限 (RBAC Users)', icon: <Users className="h-3.5 w-3.5" /> },
    { id: 'BILLING', label: '💰 订阅与账单 (Billing Plan)', icon: <Receipt className="h-3.5 w-3.5" /> },
    { id: 'DOMAINS', label: '🔗 域名配属 (Domains)', icon: <Link2 className="h-3.5 w-3.5" /> },
    { id: 'LANGUAGES', label: '🌐 语言与翻译 (Languages)', icon: <Languages className="h-3.5 w-3.5" /> },
    { id: 'SALES_CHANNELS', label: '📱 销售渠道 (Channels)', icon: <Share2 className="h-3.5 w-3.5" /> },
    { id: 'APPS_CHANNELS', label: '🔌 应用凭证授权 (App Auth)', icon: <Puzzle className="h-3.5 w-3.5" /> },
    { id: 'CUSTOM_DATA', label: '🤖 自定义元属性 (Metafields)', icon: <Database className="h-3.5 w-3.5" /> },
    { id: 'TRACKING_PIXELS', label: '📊 流量统计与 Pixels', icon: <BarChart2 className="h-3.5 w-3.5" /> },
    { id: 'PRIVACY_COMPLIANCE', label: '🔐 隐私合规 (GDPR/Compliance)', icon: <Eye className="h-3.5 w-3.5" /> }
  ];

  return (
    <div className="flex-1 flex flex-col md:flex-row h-[calc(100vh-140px)] max-h-[820px] bg-slate-950 p-3 md:p-6 text-slate-200">
      
      {/* Toast Notifier */}
      {notification && (
        <div className="fixed top-20 right-6 bg-indigo-600 font-extrabold text-white text-[10.5px] px-4 py-2.5 rounded-xl border border-indigo-500/30 shadow-xl z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle2 className="h-4 w-4 shrink-0 bg-white text-indigo-600 rounded-full" />
          <span>{notification}</span>
        </div>
      )}

      {/* LEFT SECTION: 16-TABS SIDEBAR LIST */}
      <aside className="w-full md:w-64 bg-slate-900 border border-slate-850 p-3.5 rounded-3xl flex flex-col relative shrink-0 overflow-y-auto style-scrollbar mb-4 md:mb-0 mr-0 md:mr-6">
        <div className="pb-3 border-b border-slate-800 mb-3 ml-1.5">
          <span className="text-[8px] bg-indigo-950 text-indigo-400 border border-indigo-900 px-2 py-0.5 rounded font-black font-mono">STARLINK GLOBAL ERP</span>
          <h3 className="font-extrabold text-xs text-slate-250 mt-1 uppercase tracking-widest">Shopify 全局设置</h3>
          <p className="text-[8px] text-slate-500">Settings Configuration Engine</p>
        </div>

        {/* List of sidebar triggers */}
        <nav className="flex-1 space-y-1">
          {settingsSidebarTabs.map((ts) => (
            <button
              type="button"
              key={ts.id}
              onClick={() => setActiveTab(ts.id)}
              className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-xl transition duration-150 cursor-pointer ${
                activeTab === ts.id 
                  ? 'bg-indigo-650 bg-indigo-600 text-white font-black shadow-md' 
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/60'
              }`}
            >
              <div className="flex items-center gap-2 py-0.5 truncate text-[10px] sm:text-[10.5px]">
                <span className={activeTab === ts.id ? 'text-white' : 'text-slate-500 shrink-0'}>{ts.icon}</span>
                <span className="truncate">{ts.label.substring(0, ts.label.indexOf('(') !== -1 ? ts.label.indexOf('(') : ts.label.length)}</span>
              </div>
              <span className="text-[8px] text-slate-500 font-normal shrink-0">
                {activeTab === ts.id && '●'}
              </span>
            </button>
          ))}
        </nav>

        {/* Security indicators */}
        <div className="mt-4 pt-3 border-t border-slate-800 text-[8px] text-slate-600 font-mono flex items-center gap-1.5 ml-1.5 shrink-0">
          <CircleDot className="h-2 w-2 text-emerald-400 animate-pulse shrink-0" />
          <span>SaaS Security Core Connected v4.2</span>
        </div>
      </aside>

      {/* RIGHT DISPLAY PANEL: SETTINGS DETAILS */}
      <section className="flex-1 bg-slate-900 border border-slate-850 rounded-3xl relative overflow-y-auto style-scrollbar p-6 flex flex-col justify-between">
        
        <div className="space-y-6">
          
          {/* Active Tab Heading */}
          <div className="border-b border-slate-800 pb-3 flex justify-between items-start flex-wrap gap-2">
            <div>
              <span className="text-[10px] bg-slate-950 text-slate-400 border border-slate-800 px-2 py-0.5 rounded font-mono font-bold uppercase">
                ⚙️ Shopify Setting Block : {activeTab}
              </span>
              <h1 className="text-sm font-black text-slate-100 tracking-wider mt-1.5 uppercase">
                {settingsSidebarTabs.find(t => t.id === activeTab)?.label}
              </h1>
            </div>
            
            <span className="text-[9px] bg-indigo-950 text-indigo-400 border border-indigo-900/60 px-2.5 py-1 rounded-xl font-bold font-mono">
              Role: {activeRole}
            </span>
          </div>

          {/* TAB CONTENT RENDERERS */}

          {/* Tab 1: Store details */}
          {activeTab === 'STORE_DETAILS' && (
            <div className="space-y-4 max-w-2xl text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                在此管理您的主要零售实体档案。本项参数直接影响最终在线商城的结算系统币种以及买家发票单据模板展示。
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-slate-450 text-[9px] uppercase">当前商城法定名称 *</label>
                  <input 
                    type="text" 
                    value={storeName} 
                    onChange={e => setStoreName(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-450 text-[9px] uppercase">商户联络邮箱 (财务与技术对齐) *</label>
                  <input 
                    type="email" 
                    value={contactEmail} 
                    onChange={e => setContactEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-450 text-[9px] uppercase">商城客服热线座机</label>
                  <input 
                    type="text" 
                    value={storePhone} 
                    onChange={e => setStorePhone(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-slate-450 text-[9px] uppercase">本地时区选择 (影响结算与日报截单时间)</label>
                  <select 
                    value={timezone} 
                    onChange={e => setTimezone(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500"
                  >
                    <option value="Asia/Shanghai (GMT+8)">Asia/Shanghai (GMT+8) 北京时间</option>
                    <option value="America/New_York (GMT-5)">America/New_York (GMT-5) 纽约东部</option>
                    <option value="Europe/London (GMT+0)">Europe/London (GMT+0) 格林威治</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-450 text-[9px] uppercase">默认商城基础本币 (国际市场自适应缩水兑换)</label>
                <div className="grid grid-cols-3 gap-3">
                  {['CNY', 'USD', 'EUR'].map(c => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setCurrency(c)}
                      className={`p-2.5 rounded-xl border text-center transition cursor-pointer text-[10px] sm:text-[10.5px] ${currency === c ? 'border-indigo-500 bg-indigo-950/20 text-white' : 'bg-slate-950 border-slate-850 text-slate-400'}`}
                    >
                      {c === 'CNY' ? '人民币元 (¥ CNY)' : c === 'USD' ? '美元 ($ USD)' : '欧元 (€ EUR)'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-450 text-[9px] uppercase">物理注册账单详细地址 *</label>
                <input 
                  type="text" 
                  value={storeAddress} 
                  onChange={e => setStoreAddress(e.target.value)}
                  className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="pt-2">
                <button 
                  type="button" 
                  onClick={handleSaveStoreDetails}
                  className="bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-5 py-2 rounded-xl transition text-[10px]"
                >
                  保存店铺物理属性
                </button>
              </div>
            </div>
          )}

          {/* Tab 2: Shipping and Delivery */}
          {activeTab === 'SHIPPING_DELIVERY' && (
            <div className="space-y-5 text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                建立多层物理发运条件规则。当在线商品下单金额、重量对齐对应条件时，前台将根据配送地址进行运费自动加载扣除。
              </p>

              {/* Rates table */}
              <div className="space-y-2">
                <span className="text-slate-450 text-[9px] uppercase block font-black">现有跨境配属运费区 (Active Delivery Zones)</span>
                <div className="space-y-2 max-h-40 overflow-y-auto style-scrollbar">
                  {shippingRates.map((sr) => (
                    <div key={sr.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex justify-between items-center text-[10px]">
                      <div>
                        <p className="text-slate-200 font-extrabold">{sr.zone} <span className="text-[8px] text-slate-500 bg-slate-900 border border-slate-800 px-1 py-0.2 rounded font-mono ml-2">{sr.carrier}</span></p>
                        <p className="text-[8.5px] text-slate-500 font-mono mt-0.5">条件: 满 ¥{sr.freeMin} 送免费托运 | 否则加收 ¥{sr.rate}</p>
                      </div>
                      <button 
                        type="button"
                        onClick={() => {
                          setShippingRates(prev => prev.filter(item => item.id !== sr.id));
                          addAuditLog(`吊销运费规则: ${sr.zone}`, '物流规则', 'warning');
                        }}
                        className="text-[8px] text-rose-450 font-bold hover:underline"
                      >
                        删除
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add shipping rate builder form */}
              <form onSubmit={handleAddShippingRate} className="bg-slate-950/50 p-4 border border-slate-850 rounded-2xl space-y-3">
                <span className="text-indigo-400 text-[8.5px] tracking-wider uppercase block">➕ 新增国际发货配送专线</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input 
                    type="text" 
                    required
                    value={newZone}
                    onChange={e => setNewZone(e.target.value)}
                    placeholder="发货目的国，如: 新加坡及亚太直邮"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none"
                  />
                  <input 
                    type="text" 
                    required
                    value={newCarrier}
                    onChange={e => setNewCarrier(e.target.value)}
                    placeholder="物流承运商，如: 联邦快递/DHL"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none"
                  />
                  <input 
                    type="number" 
                    required
                    value={newRate}
                    onChange={e => setNewRate(e.target.value)}
                    placeholder="基础运费金额 (CNY)"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none"
                  />
                  <input 
                    type="number" 
                    required
                    value={newFreeMin}
                    onChange={e => setNewFreeMin(e.target.value)}
                    placeholder="满足免费托运的最低消费限额"
                    className="p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none"
                  />
                </div>
                <button 
                  type="submit" 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-1.5 rounded-xl transition text-[9px]"
                >
                  添加物理物流网专线
                </button>
              </form>
            </div>
          )}

          {/* Tab 3: Payments */}
          {activeTab === 'PAYMENTS' && (
            <div className="space-y-4 max-w-2xl text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                连接国际主流发卡组织清算通道。支持多币种即时授信扣款、原路退款与财务对账结算。
              </p>

              <div className="space-y-3">
                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="space-y-0.5">
                    <p className="text-slate-200 font-extrabold text-[12px] flex items-center gap-2">
                      <CreditCard className="h-4 w-4 text-emerald-400 shrink-0" />
                      <span>Shopify Payments (星联自建自连收单行专线)</span>
                    </p>
                    <p className="text-slate-500 text-[8.5px]">当前直接连接 Visa, MasterCard, Apple Pay 与 银联国际 清算网关。</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const st = !shopifyPaymentsActive;
                      setShopifyPaymentsActive(st);
                      addAuditLog(`${st ? '开通' : '临时关闭'} Shopify Payments 通道备用层`, '支付管理', 'warning');
                      showToast(`Shopify Payments : ${st ? '已激活' : '已归档停用'}`);
                    }}
                    className={`py-1 px-3 rounded-lg text-[9px] font-extrabold cursor-pointer transition ${shopifyPaymentsActive ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}
                  >
                    {shopifyPaymentsActive ? '● 通道运行中 (Active)' : '已停用 (Inactive)'}
                  </button>
                </div>

                <div className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                  <div className="space-y-0.5">
                    <p className="text-slate-200 font-extrabold text-[12px] flex items-center gap-2">
                      <span>PayPal Express Checkout (美国贝宝高速结账)</span>
                    </p>
                    <p className="text-slate-505 text-slate-500 text-[8.5px]">专为大北美/欧洲提供邮箱快速结账。授权完成后自动拉起结账层。</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const st = !paypalActive;
                      setPaypalActive(st);
                      addAuditLog(`${st ? '开通' : '临时关闭'} PayPal Express Checkout 通道`, '支付管理', 'warning');
                      showToast(`PayPal Express 通道: ${st ? '已激活' : '已停用'}`);
                    }}
                    className={`py-1 px-3 rounded-lg text-[9px] font-extrabold cursor-pointer transition ${paypalActive ? 'bg-emerald-950 text-emerald-400' : 'bg-slate-800 text-slate-400'}`}
                  >
                    {paypalActive ? '● 接入线上 (Active)' : '点按开通 (Click Connect)'}
                  </button>
                </div>
              </div>

              <div className="bg-slate-950/50 p-4 border border-slate-850 rounded-2xl space-y-3">
                <span className="text-slate-450 block uppercase text-[9px]">Stripe API 虚拟收单网关沙盘配置</span>
                <div className="flex gap-4 items-center">
                  <label className="flex items-center gap-2 cursor-pointer text-slate-300">
                    <input 
                      type="checkbox" 
                      checked={stripeLiveMode} 
                      onChange={e => {
                        setStripeLiveMode(e.target.checked);
                        addAuditLog(`Stripe 支付组件模式调整。LiveMode = ${e.target.checked}`, '支付管理', 'success');
                        showToast(`Stripe 模式调整为: ${e.target.checked ? '正式生产环境' : '沙盒測試'}`);
                      }}
                      className="rounded accent-indigo-600" 
                    />
                    <span>对齐正式生产环境 (Stripe Live Mode)</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {/* Tab 4: Checkout */}
          {activeTab === 'CHECKOUT' && (
            <div className="space-y-4 max-w-xl text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                定义买家完成订单购买时的前端表格要素规则，提高订单付款顺滑度并收集完整画像。
              </p>

              <div className="space-y-4">
                <div className="space-y-1.5 font-bold text-slate-300">
                  <p className="text-slate-455 text-[9px] uppercase">1. 顾客登入偏好 (Customer accounts)</p>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="accounts_req" 
                        checked={!requireLogin} 
                        onChange={() => {
                          setRequireLogin(false);
                          addAuditLog('允许访客直接免密结账订单', '结账设置', 'success');
                        }}
                        className="accent-indigo-600" 
                      />
                      <span>允许顾客以访客身份(Guest Checkout)直接结账 (最快转化)</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <input 
                        type="radio" 
                        name="accounts_req" 
                        checked={requireLogin} 
                        onChange={() => {
                          setRequireLogin(true);
                          addAuditLog('强制结账账号注册策略激活', '结账设置', 'warning');
                        }}
                        className="accent-indigo-600" 
                      />
                      <span>强制必须注册/登录系统账户后方能启动付款 (防止恶意机器单)</span>
                    </label>
                  </div>
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-900">
                  <p className="text-slate-455 text-[9px] uppercase">2. 买家结算联络凭据信息 (Collect elements)</p>
                  <select 
                    value={checkoutMethod}
                    onChange={e => setCheckoutMethod(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none"
                  >
                    <option value="phone_email">通过 手机号 或 电子邮箱 寻回包裹物流信息 (推荐)</option>
                    <option value="email">仅限使用 电子邮箱 联络配送通知</option>
                  </select>
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-900 font-bold text-slate-405 text-slate-350">
                  <p className="text-slate-455 text-[9px] uppercase">3. 前端结账小费自选模式 (Checkout Tipping)</p>
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center text-[10px]">
                    <div>
                      <span>激活结账支付小费附加项 (感谢快递小哥或商家)</span>
                      <p className="text-[8px] text-slate-500">顾客付款时，可在结账模块自定义打赏 {customTips.join('%, ')}%</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setTipsEnabled(!tipsEnabled);
                        showToast(`小费体系: ${!tipsEnabled ? '已就绪' : '已废止'}`);
                      }}
                      className={`px-3 py-1 rounded text-[8.5px] uppercase font-bold ${tipsEnabled ? 'bg-indigo-950 text-indigo-400 border border-indigo-900' : 'bg-slate-800 text-slate-550'}`}
                    >
                      {tipsEnabled ? 'Enabled' : 'Disabled'}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Tab 5: Notifications */}
          {activeTab === 'NOTIFICATIONS' && (
            <div className="space-y-4 text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                全自动的流程向买家发出的回执通知规范模板中心。星联内置 SMTP 告警外发引擎。
              </p>

              <div className="space-y-2">
                {notifTemplates.map((nt) => (
                  <div key={nt.code} className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex justify-between items-center text-[10px]">
                    <div>
                      <p className="text-slate-250 font-bold">{nt.name}</p>
                      <p className="text-[8px] text-slate-505 text-slate-500 font-mono mt-0.5">通道类型: {nt.channel} | 事件码: {nt.code}.html</p>
                    </div>

                    <div className="flex gap-2.5 items-center">
                      <button 
                        type="button"
                        onClick={() => {
                          showToast(`已向超级管理员邮箱发送 [${nt.name}] 测试推送副本！`);
                          addAuditLog(`触发通知测试: ${nt.code}`, '通知管理', 'success');
                        }}
                        className="text-[8px] bg-slate-900 border border-slate-800 hover:text-white px-2 py-0.8 rounded text-slate-400 transition"
                      >
                        测试副本
                      </button>
                      <span className="text-[8px] bg-emerald-955 text-emerald-400 border border-emerald-900/50 px-1.5 py-0.2 rounded-md uppercase font-mono font-bold">
                        {nt.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 6: Taxes and duties */}
          {activeTab === 'TAXES_DUTIES' && (
            <div className="space-y-4 max-w-xl text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                定制商城跨国实体的征税形式、税率及进口清关预缴关税比例。
              </p>

              <div className="space-y-3 font-bold text-slate-350">
                <span className="text-slate-455 text-[9px] uppercase">当前结算征税声明规则 (Pricing rules)</span>
                <div className="grid grid-cols-2 gap-3 pb-2 border-b border-slate-900">
                  <button
                    type="button"
                    onClick={() => {
                      setTaxMode('inclusive');
                      addAuditLog('全局售价调整为: 售价已包含目的地国家法定所得税模式', '税务设置', 'success');
                      showToast('售价设定变动：此后前台显示“含税划线价”');
                    }}
                    className={`p-3 rounded-xl border text-center transition cursor-pointer text-[10.5px] ${taxMode === 'inclusive' ? 'border-indigo-500 bg-indigo-950/20 text-white font-extrabold' : 'bg-slate-950 border-slate-850 text-slate-450'}`}
                  >
                    🛍️ 商品售价已含税 (Tax Included)
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTaxMode('exclusive');
                      addAuditLog('全局售价调整为: 售价为税外净值，结账时再行征收', '税务设置', 'success');
                      showToast('售价设定变动：前台不含税，结账步骤独立计税');
                    }}
                    className={`p-3 rounded-xl border text-center transition cursor-pointer text-[10.5px] ${taxMode === 'exclusive' ? 'border-indigo-500 bg-indigo-950/20 text-white font-extrabold' : 'bg-slate-950 border-slate-850 text-slate-450'}`}
                  >
                    📊 结账步骤额外计税 (Taxes Excluded)
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <span className="text-slate-455 text-[9px] uppercase block font-black">不同物理贸易协定的基础税率汇总</span>
                {taxRegions.map((tr) => (
                  <div key={tr.region} className="p-2.5 bg-slate-950 border border-slate-850 rounded-xl flex justify-between items-center text-[10px] font-mono text-slate-350">
                    <span>{tr.region}</span>
                    <span className="font-extrabold text-indigo-400">{tr.rate}% 基础折税率</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 7: Locations */}
          {activeTab === 'LOCATIONS' && (
            <div className="space-y-4 text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                建立商品的实物存放网点。大宗订单发生提货时，智能库存算法将按距离、库容分配最佳的仓库提货发运。
              </p>

              <div className="space-y-3">
                {locations.map((loc) => (
                  <div key={loc.id} className="p-4 bg-slate-950 border border-slate-850 rounded-2xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-slate-205">{loc.name}</span>
                        <span className="text-[7.5px] bg-indigo-950 text-indigo-400 border border-indigo-900/60 font-mono px-1.5 py-0.2 rounded font-bold uppercase">{loc.type}</span>
                      </div>
                      <p className="text-[9px] text-slate-450 font-mono text-slate-502">{loc.address}</p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const nextA = !loc.active;
                        setLocations(prev => prev.map(item => item.id === loc.id ? { ...item, active: nextA } : item));
                        addAuditLog(`更新实物仓网点 ${loc.name} 运营状态 to: ${nextA ? '激活' : '禁用'}`, '仓储备件', 'success');
                        showToast(`网点运营变更 : ${loc.name} 已${nextA ? '挂卡运行' : '锁定归档'}`);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-[8.5px] font-black cursor-pointer transition ${loc.active ? 'bg-emerald-950/20 text-emerald-400 border border-emerald-900/30' : 'bg-slate-800 text-slate-500'}`}
                    >
                      {loc.active ? '● 在线配箱发货中' : '休息中 (Offline)'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 8: Users and Permissions */}
          {activeTab === 'USERS_PERMISSIONS' && (
            <div className="space-y-6 text-[11px] font-bold">
              
              {/* Swapper */}
              <div className="bg-slate-950/40 p-5 rounded-2xl border border-slate-850 space-y-3.5">
                <div className="border-b border-slate-900 pb-2.5 flex justify-between items-center">
                  <h3 className="font-extrabold text-slate-200 text-xs flex items-center gap-1.5">
                    <Shield className="h-4.5 w-4.5 text-indigo-400" />
                    <span>现场工作会话角色提权/切换 (RBAC Switcher)</span>
                  </h3>
                  <span className="text-[8.5px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-2 py-0.5 rounded font-mono">Live Session</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {rolesList.map(r => (
                    <button 
                      type="button"
                      key={r.role}
                      onClick={() => {
                        setActiveRole(r.role as any);
                        addAuditLog(`RBAC 安全策略变更：将会话执行权限提升切换为 [${r.name}]`, '安全审计', 'success');
                        showToast(`提权切换为: ${r.role} 会话`);
                      }}
                      id={`btn-swap-role-${r.role}`}
                      className={`text-left p-3 rounded-xl border transition flex flex-col justify-between h-36 ${
                        activeRole === r.role 
                          ? 'border-indigo-500 bg-indigo-950/20 text-white shadow-lg' 
                          : 'bg-slate-950 border-slate-850 text-slate-400 hover:border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      <div>
                        <h4 className="text-[10px] sm:text-[10.5px] font-extrabold flex justify-between items-center w-full">
                          <span className={activeRole === r.role ? 'text-indigo-400' : 'text-slate-250'}>{r.name.substring(0, r.name.indexOf('('))}</span>
                          {activeRole === r.role && <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400 shrink-0" />}
                        </h4>
                        <p className="text-[8.5px] text-slate-500 leading-relaxed mt-2 line-clamp-3 font-normal">{r.desc}</p>
                      </div>
                      <span className={`text-[7.5px] font-black uppercase tracking-wider px-1.5 py-0.2 rounded self-start ${
                        activeRole === r.role ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-500'
                      }`}>
                        {r.role} Scope
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Staff users directory */}
              <div className="space-y-2">
                <span className="text-slate-455 text-[9px] uppercase tracking-widest block font-black">商城在册内部协作者 (Organizational Staff)</span>
                <div className="space-y-1.5">
                  {staffUsers.map((su) => (
                    <div key={su.email} className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex justify-between items-center text-[10px]">
                      <div>
                        <span className="text-slate-205 font-extrabold">{su.name}</span>
                        <span className="text-slate-500 font-mono ml-3">({su.email})</span>
                      </div>

                      <div className="flex gap-4 items-center">
                        <span className="text-[8px] font-black uppercase font-mono px-2 py-0.5 rounded-full bg-slate-900 text-indigo-400 border border-slate-805">
                          {su.role}
                        </span>
                        <span className={`h-2 w-2 rounded-full ${su.status === 'Active' ? 'bg-emerald-400 animate-pulse' : 'bg-rose-500'}`} title={su.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* Tab 9: Billing Plan */}
          {activeTab === 'BILLING' && (
            <div className="space-y-5 text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                查阅您的 Shopify Plan 多租户软件订阅状况、第三方对接应用分成结算表单以及绑定信用发卡渠道。
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl relative">
                  <p className="text-[9.5px] text-slate-400 uppercase font-bold text-slate-500">主订阅计划方案 (CURRENT PLAN)</p>
                  <h3 className="text-base font-black text-indigo-400 mt-1">Shopify Plus 企业尊享计划</h3>
                  <p className="text-[9px] text-slate-500 mt-2 font-mono">计费模式: 79.00 USD/月 | 全接口高频流控 QPS 无上限放开</p>

                  <div className="mt-4 pt-3 border-t border-slate-850 flex justify-between text-[8px] text-slate-450">
                    <span>下账期账单时间: 2026-07-01</span>
                    <span>待扣除未付账款: {pendingBill}</span>
                  </div>
                </div>

                <div className="bg-slate-950 border border-slate-850 p-4 rounded-2xl space-y-3">
                  <p className="text-[9.5px] text-slate-400 uppercase font-bold text-slate-500">记账结算支付渠道 (PAY METHOD)</p>
                  <p className="text-[10px] text-slate-100 font-mono flex items-center gap-2 font-black">
                    <CreditCard className="h-4 w-4 text-emerald-450 text-emerald-400" />
                    <span>{paymentCard}</span>
                  </p>

                  <button 
                    type="button"
                    onClick={() => {
                      const nextC = prompt('请输入您的新企业主 Visa / MasterCard 卡号进行更换绑定: ', '4005 1205 9201 5562');
                      if (nextC) {
                        setPaymentCard(`**** **** **** ${nextC.substring(nextC.length - 4)} (VISA)`);
                        addAuditLog(`更新绑定多租户结算信用卡`, '结算计划', 'success');
                        showToast(`结算卡更名成功！`);
                      }
                    }}
                    className="mt-2 py-1 px-3 bg-slate-900 hover:bg-slate-800 text-[8.5px] text-slate-350 rounded-xl border border-slate-800 cursor-pointer"
                  >
                    替换信用卡
                  </button>
                </div>
              </div>

              {/* Billing logs */}
              <div className="space-y-2">
                <span className="text-slate-455 text-[9px] uppercase tracking-widest block font-black">历史扣缴交易清算详情</span>
                {billingHistory.map((bh) => (
                  <div key={bh.id} className="p-3 bg-slate-950 border border-slate-855 rounded-xl flex justify-between items-center text-[10px] font-mono text-slate-350">
                    <div>
                      <p className="font-extrabold text-slate-205">{bh.item}</p>
                      <p className="text-[8px] text-slate-500">下账交易号: {bh.id} | 日期: {bh.date}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-slate-102 text-indigo-400">{bh.amount}</p>
                      <span className="text-[8px] text-emerald-400 uppercase">Paid 发票已开具已核销</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 10: Domains */}
          {activeTab === 'DOMAINS' && (
            <div className="space-y-4 max-w-xl text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                将您的品牌独立二级域名(YourStore.com)连接至星联 SaaS 多出口负载均衡网关，实现买家端高速 HTTPS 加密安全会话。
              </p>

              <div className="space-y-3.5">
                {domains.map((dom) => (
                  <div key={dom.domain} className="p-3 bg-slate-950 border border-slate-850 rounded-xl flex justify-between items-center text-[10px]">
                    <div>
                      <p className="text-slate-205 font-extrabold flex items-center gap-1.5">
                        <Link2 className="h-3.5 w-3.5 text-indigo-400" />
                        <span>{dom.domain}</span>
                      </p>
                      <p className="text-[8px] text-slate-500 font-mono mt-0.5">SSL验证状态: {dom.certificate}</p>
                    </div>
                    <span className="text-[8px] bg-indigo-950 text-indigo-400 border border-indigo-900 border-indigo-900/50 px-2 py-0.5 rounded uppercase font-mono">
                      {dom.role}
                    </span>
                  </div>
                ))}
              </div>

              <form onSubmit={handleAddDomain} className="flex gap-2 bg-slate-950/40 p-3 rounded-2xl border border-slate-850">
                <input 
                  type="text" 
                  value={newDomainInput}
                  onChange={e => setNewDomainInput(e.target.value)}
                  placeholder="例如: shop.starlink-global.com"
                  className="w-full px-2.5 py-1.5 border border-slate-800 bg-slate-950 rounded-lg focus:outline-none text-[10px]" 
                />
                <button 
                  type="submit" 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] px-4 py-1 rounded-lg shrink-0 transition"
                >
                  解析连接新域名
                </button>
              </form>
            </div>
          )}

          {/* Tab 11: Languages */}
          {activeTab === 'LANGUAGES' && (
            <div className="space-y-4 max-w-lg text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                商城前台多语言支持列表。Shopify Magic AI 模型可自动根据配置将产品描述、通知书、以及结算要素自动翻译映射。
              </p>

              <div className="space-y-3.5">
                <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-1">
                  <span className="text-[8px] text-slate-500 uppercase font-black font-mono">系统主控默认语言 (PRIMARY LANGUAGE)</span>
                  <p className="text-slate-200 font-extrabold">{defaultLang}</p>
                </div>

                <div className="space-y-1.5">
                  <span className="text-slate-455 text-[9px] uppercase tracking-widest block font-black">已开通译文自适应语系 (ACTIVE LANGUAGES)</span>
                  <div className="flex flex-wrap gap-2">
                    {supportedLangs.map((lang) => (
                      <span key={lang} className="px-3 py-1 bg-slate-950 border border-slate-855 rounded-xl text-slate-300 font-mono text-[9px] flex items-center gap-1.5">
                        <span>● {lang}</span>
                        <button 
                          type="button" 
                          onClick={() => {
                            setSupportedLangs(prev => prev.filter(x => x !== lang));
                            addAuditLog(`废止语种前台同步: ${lang}`, '语系变更', 'warning');
                          }}
                          className="text-slate-500 hover:text-rose-500 font-bold ml-1 text-[8.5px]"
                        >
                          ✕
                        </button>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="bg-slate-955 p-3 rounded-xl border border-slate-850 mt-2">
                  <button 
                    type="button"
                    onClick={() => {
                      const nextL = prompt('请输入您想新增开通翻译的前台语系名称: ', 'Français (法语)');
                      if (nextL) {
                        setSupportedLangs(prev => Array.from(new Set([...prev, nextL])));
                        addAuditLog(`商户在在线频道增加新语系: ${nextL}`, '语系语言', 'success');
                        showToast(`已开通法语多国语言自适应翻译！`);
                      }
                    }}
                    className="w-full text-center py-2 bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10px] transition font-extrabold"
                  >
                    ➕ 开通并同步生成新外语系
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Tab 12: Sales Channels */}
          {activeTab === 'SALES_CHANNELS' && (
            <div className="space-y-4 text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                星联自封的全天候销售发货渠道。您可通过 API 或者 Meta 商业中心，快速同步目录并在其他社交及电商多端挂载产品。
              </p>

              <div className="space-y-3.5">
                {channels.map((ch) => (
                  <div key={ch.name} className="p-3.5 bg-slate-950 border border-slate-855 rounded-2xl flex justify-between items-center text-[10px]">
                    <div className="space-y-0.5">
                      <p className="text-slate-205 font-extrabold">{ch.name}</p>
                      <p className="text-[8px] text-slate-500 font-mono">本月拉取交易数: {ch.ordersTracked} 笔</p>
                    </div>

                    <div className="flex gap-3 items-center">
                      <span className={`text-[8.5px] font-mono font-bold px-2 py-0.5 rounded-full ${ch.status === 'Connected' ? 'bg-emerald-950/20 text-emerald-400' : 'bg-slate-800 text-slate-550'}`}>
                        {ch.status}
                      </span>
                      <button 
                        type="button" 
                        onClick={() => {
                          const nextS = ch.status === 'Connected' ? 'Disconnected' : 'Connected';
                          setChannels(prev => prev.map(item => item.name === ch.name ? { ...item, status: nextS } : item));
                          addAuditLog(`销售渠道同步状态变更: ${ch.name} -> ${nextS}`, '渠道管理', 'warning');
                        }}
                        className="text-[8px] text-slate-400 hover:text-white underline font-bold"
                      >
                        切换状态
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Tab 13: Apps and permissions */}
          {activeTab === 'APPS_CHANNELS' && (
            <div className="space-y-4 text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                审核、批准或吊销已安装三方插件应用的 OAuth2 API 敏感资产读写权限。保障租户级底层数据安全。
              </p>

              <div className="space-y-3.5">
                {sandboxClients.map((client) => (
                  <div key={client.appName} className="p-4 bg-slate-950 border border-slate-850 rounded-2xl relative">
                    <p className="text-[12.5px] font-extrabold text-slate-100 flex items-center gap-1.5">
                      <Puzzle className="h-4 w-4 text-indigo-400 shrink-0" />
                      <span>{client.appName}</span>
                    </p>
                    
                    <div className="mt-2.5 space-y-1">
                      <span className="block text-[8px] text-slate-500 uppercase font-black tracking-widest font-mono">已授信数据读写凭据 (GRANTED SCOPES)</span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {client.scopeRequired.map(s => (
                          <span key={s} className="px-2 py-0.2 bg-slate-900 border border-slate-805 text-slate-402 text-indigo-400 text-[8.5px] rounded-md font-mono font-bold">
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-900/60 flex justify-between items-center text-[8.5px] text-slate-505">
                      <span>授权对齐时间: {client.authorizedDate}</span>
                      <button
                        type="button"
                        onClick={() => {
                          setSandboxClients(prev => prev.filter(x => x.appName !== client.appName));
                          addAuditLog(`强制注销吊销第三方对齐凭据: ${client.appName}`, '应用权限限制', 'error');
                          showToast(`已成功强制注销并废除 ${client.appName} 权限，阻断一切API调用！`);
                        }}
                        className="text-[8px] font-black text-rose-455 hover:underline uppercase"
                      >
                        🚨 强制吊销此应用数据授权
                      </button>
                    </div>
                  </div>
                ))}

                {sandboxClients.length === 0 && (
                  <p className="text-center py-12 text-[10px] text-slate-600">当前没有被授权的 SaaS App 插件读写记录。</p>
                )}
              </div>
            </div>
          )}

          {/* Tab 14: Custom Data - Metafields */}
          {activeTab === 'CUSTOM_DATA' && (
            <div className="space-y-5 text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                扩展 Shopify 核心商品、订单、客户数据实体的数据契约。可供 Liquid 前台、API 或 开发者调试控制模块随取调阅。
              </p>

              {/* Metafields list */}
              <div className="space-y-2">
                <span className="text-slate-455 text-[9px] uppercase tracking-wider block font-black">当前已定义的 Metafields 元字段方案表</span>
                {metafields.map((mf) => (
                  <div key={mf.id} className="p-3 bg-slate-950 border border-slate-855 rounded-xl flex justify-between items-center text-[10px] font-mono text-slate-350">
                    <div>
                      <p className="font-extrabold text-slate-205">
                        <span className="text-indigo-400 bg-slate-900 border border-slate-805 px-1.5 py-0.2 rounded mr-2 text-[8px]">{mf.resource}</span>
                        <span>{mf.key}</span>
                      </p>
                      <p className="text-[8px] text-slate-500 mt-0.5">描述及用处: {mf.desc}</p>
                    </div>
                    <span className="text-[8px] bg-slate-900 border border-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono uppercase">
                      {mf.type}
                    </span>
                  </div>
                ))}
              </div>

              {/* Add metafield */}
              <form onSubmit={handleCreateMetafield} className="bg-slate-950/40 p-4 border border-slate-850 rounded-2xl space-y-3.5">
                <span className="text-slate-450 block uppercase text-[8.5px]">➕ 定义商品与客户的新 Metafield 原子字段</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[8px] text-slate-450 uppercase">绑定宿主实体类型</label>
                    <select 
                      value={newMetaResource}
                      onChange={e => setNewMetaResource(e.target.value as any)}
                      className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px]"
                    >
                      <option value="Products">商品主体 (Products Metafields)</option>
                      <option value="Customers">客户信息 (Customers Metafields)</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] text-slate-450 uppercase">元字段索引 Key (唯一性命名数字)</label>
                    <input 
                      type="text" 
                      required
                      value={newMetaKey}
                      onChange={e => setNewMetaKey(e.target.value)}
                      placeholder="例：wash_temperature"
                      className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] font-mono focus:outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] text-slate-450 uppercase">本元字段用处详情描述</label>
                  <input 
                    type="text" 
                    value={newMetaDesc}
                    onChange={e => setNewMetaDesc(e.target.value)}
                    placeholder="例：指示商品可以耐受的最高烘干温度限制..."
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none"
                  />
                </div>

                <button 
                  type="submit" 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-3.5 py-1.5 rounded-xl transition text-[9px]"
                >
                  创建并下发定义
                </button>
              </form>
            </div>
          )}

          {/* Tab 15: Pixels Analytics tracking */}
          {activeTab === 'TRACKING_PIXELS' && (
            <div className="space-y-4 max-w-xl text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                无缝将 Google Analytics, Facebook Meta Pixel 与 TikTok 转化跟踪代码段注入前台，实时记录用户加入购物车及支付行为转化漏洞。
              </p>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-slate-450 text-[9px] uppercase font-black block">1. Google Analytics (V4) 计量识别号</label>
                  <input 
                    type="text" 
                    value={gaMeasurementId} 
                    onChange={e => {
                      setGaMeasurementId(e.target.value);
                      addAuditLog(`流量追踪 GA V4 ID 更换 to: ${e.target.value}`, '统计追踪', 'success');
                    }}
                    className="w-full p-2.5 bg-slate-955 bg-slate-950 border border-slate-800 rounded-xl text-emerald-400 text-[10px] font-mono focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-900">
                  <label className="text-slate-450 text-[9px] uppercase font-black block">2. Meta Facebook Pixel 专属像素追踪码</label>
                  <input 
                    type="text" 
                    value={fbPixelId} 
                    onChange={e => {
                      setFbPixelId(e.target.value);
                      addAuditLog(`流量追踪 Facebook Pixel 更换 to: ${e.target.value}`, '统计追踪', 'success');
                    }}
                    className="w-full p-2.5 bg-slate-955 bg-slate-950 border border-slate-800 rounded-xl text-indigo-400 text-[10px] font-mono focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5 pt-2 border-t border-slate-900">
                  <label className="text-slate-450 text-[9px] uppercase font-black block">3. TikTok Ads conversion Pixel ID</label>
                  <input 
                    type="text" 
                    value={tiktokPixelId} 
                    onChange={e => {
                      setTiktokPixelId(e.target.value);
                      addAuditLog(`流量追踪 TikTok Pixel 更换 to: ${e.target.value}`, '统计追踪', 'success');
                    }}
                    className="w-full p-2.5 bg-slate-955 bg-slate-950 border border-slate-800 rounded-xl text-slate-205 text-[10px] font-mono focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-2">
                <button 
                  type="button" 
                  onClick={() => {
                    showToast('流量转化统计密钥已向在线商城页面全局成功发布！');
                  }}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-4 py-2 rounded-xl transition text-[10px]"
                >
                  测试并全网广播生效
                </button>
              </div>
            </div>
          )}

          {/* Tab 16: Privacy Compliance */}
          {activeTab === 'PRIVACY_COMPLIANCE' && (
            <div className="space-y-4 max-w-xl text-[11px] font-bold">
              <p className="text-slate-400 leading-relaxed text-[9.5px]">
                符合全球 GDPR 隐私安全规范，配置商城买家的第三方 Cookies 授权控制面板。
              </p>

              <div className="space-y-4">
                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center text-[10px]">
                  <div>
                    <span>在买家浏览器加载星联 Cookie GDPR 接受同意横幅</span>
                    <p className="text-[8px] text-slate-505 text-slate-500">开启后引导欧洲、海外买家确认隐私同意框，否则拒绝记录 Tracker</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setCookieConsentActive(!cookieConsentActive);
                      addAuditLog(`调整 Cookie 隐私横幅开关为: ${!cookieConsentActive}`, '隐私合规', 'success');
                    }}
                    className={`px-3 py-1 rounded text-[8.5px] uppercase font-bold ${cookieConsentActive ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/60' : 'bg-slate-800 text-slate-550'}`}
                  >
                    {cookieConsentActive ? 'Active' : 'Deactivated'}
                  </button>
                </div>

                <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex justify-between items-center text-[10px]">
                  <div>
                    <span>对非欧洲地区顾客也强制执行严格数据擦除政策</span>
                    <p className="text-[8px] text-slate-505 text-slate-500">若买家超过 365 天无任何活跃订单，则自动清理归档，保护合规</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setGdprStrict(!gdprStrict);
                      addAuditLog(`调整 GDPR 数据严格剔除开关为: ${!gdprStrict}`, '隐私合规', 'success');
                    }}
                    className={`px-3 py-1 rounded text-[8.5px] uppercase font-bold ${gdprStrict ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/60' : 'bg-slate-800 text-slate-550'}`}
                  >
                    {gdprStrict ? 'Strict Mode' : 'Standard'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <label className="text-slate-450 text-[9px] uppercase font-black block">店铺官方隐私声明政策法定条款链接 (Privacy Law Link)</label>
                  <input 
                    type="text" 
                    value={privacyPolicyLink} 
                    onChange={e => setPrivacyPolicyLink(e.target.value)}
                    className="w-full p-2.5 bg-slate-950 border border-slate-800 rounded-xl text-slate-200 text-[10px] font-mono focus:outline-none"
                  />
                </div>
              </div>
            </div>
          )}

        </div>

        {/* BOTTOM SECTION FOOTER: IP WHITELIST & SECURITY GATE */}
        <div className="mt-8 pt-4 border-t border-slate-800 grid grid-cols-1 lg:grid-cols-3 gap-6 items-start font-bold">
          
          {/* Form IP white */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-3 lg:col-span-2 text-[10px]">
            <h4 className="font-extrabold text-slate-202 text-xs flex items-center gap-1.5">
              <Lock className="h-4 w-4 text-indigo-400" />
              <span>智能反欺诈与跨租户 IP 安全黑洞过滤网关</span>
            </h4>
            <p className="text-slate-500 text-[8.5px] font-normal leading-normal">
              边缘流控网关可限制非授权集群/节点，对供应链、微服务分发及财务调包命令执行握手防护拦截。
            </p>

            <form onSubmit={handleAddIp} className="flex gap-2">
              <input 
                type="text" 
                value={typedIp}
                onChange={e => setTypedIp(e.target.value)}
                placeholder="例如要加白的 IP 规则: 52.12.94.200"
                className="w-full px-2.5 py-1.5 border border-slate-800 bg-slate-900 rounded-xl focus:outline-none text-[9.5px] text-slate-200 font-mono" 
              />
              <button 
                type="submit" 
                className="bg-indigo-650 bg-indigo-600 hover:bg-indigo-700 text-white text-[9.5px] px-3.5 py-1 rounded-xl font-bold shrink-0 transition"
              >
                加白 IP
              </button>
            </form>

            <div className="flex flex-wrap gap-1.5 pt-1 max-h-16 overflow-y-auto style-scrollbar">
              {ips.map((ip, i) => (
                <span key={i} className="flex items-center gap-1 text-[8.5px] px-2 py-0.5 bg-slate-900 border border-slate-805 rounded-xl text-slate-300 font-mono">
                  <span>{ip}</span>
                  <button 
                    type="button" 
                    onClick={() => handleRemoveIp(i)}
                    className="text-rose-455 hover:text-rose-600 font-black ml-1.5 text-[11px]"
                    title="移除"
                  >
                    &times;
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* Secure details summary */}
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-850 space-y-2.5 text-[10px]">
            <h4 className="font-extrabold text-slate-205 text-xs flex items-center gap-1.5">
              <Terminal className="h-4 w-4 text-indigo-400" />
              <span>多租户网关物理沙盒防护技术参数</span>
            </h4>
            
            <div className="space-y-1.5 font-mono text-[8.5px] text-slate-505 text-slate-400">
              <div className="flex justify-between">
                <span>端口映射:</span>
                <span className="text-slate-300">Port 3000 (HTTPS Bound)</span>
              </div>
              <div className="flex justify-between">
                <span>安全过滤层:</span>
                <span className="text-slate-300">Nginx Reverse Inbound Shield</span>
              </div>
              <div className="flex justify-between">
                <span>流控并发阈值:</span>
                <span className="text-emerald-400">100 QPS Rate Limit Active</span>
              </div>
              <div className="flex justify-between">
                <span>企业数据库:</span>
                <span className="text-indigo-400">Cloud FireStore Sync</span>
              </div>
            </div>
          </div>

        </div>

      </section>
    </div>
  );
};
