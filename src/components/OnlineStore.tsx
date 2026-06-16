import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { Product, Order, Discount } from '../types';
import { 
  Layout, Edit, List, Heart, MoveUp, MoveDown, Check, Save, 
  ShoppingBag, Trash2, ArrowRight, Sparkles, CheckCircle2, 
  ChevronRight, ClipboardCheck, Info, Gift, Tag, User, MapPin, 
  CreditCard, Search, X, CheckCircle 
} from 'lucide-react';

interface CartItem {
  id: string; // unique cart row id (productId + variantId)
  product: Product;
  variantId?: string;
  variantTitle?: string;
  quantity: number;
  price: number;
  image: string;
}

export const OnlineStore: React.FC = () => {
  const { 
    products, 
    discounts, 
    createOrder, 
    addAuditLog, 
    triggerWebhookSimulation,
    developerApps
  } = useAppState();

  // Theme blocks layout configuration state
  const [blocks, setBlocks] = useState([
    { id: '1', name: '首屏高清海报 (Hero Banner)', desc: '展示北欧橡木奢华主题海报', active: true },
    { id: '2', name: '爆款推荐滚动卡片 (Trending Products Grid)', desc: '动态拉取并展示系统大盘热销商品', active: true },
    { id: '3', name: '品牌环保倡议专栏 (Brand Narrative Card)', desc: '宣示环保实木溯源及供应链ESG保障', active: true },
    { id: '4', name: '页脚多链信息栅格 (Footer Help links)', desc: '快速链向退换政策与合规细则', active: true }
  ]);

  // Shopper Simulator States
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Customizer controls visibility
  const [showEditor, setShowEditor] = useState(true);

  // Selected product details modal
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [chosenVariantId, setChosenVariantId] = useState<string>('');
  const [chosenQty, setChosenQty] = useState<number>(1);

  // Checkout and Coupon flows
  const [couponCode, setCouponCode] = useState('');
  const [activeDiscount, setActiveDiscount] = useState<Discount | null>(null);
  const [couponError, setCouponError] = useState('');

  // Shipping details form
  const [custName, setCustName] = useState('Elena Vance');
  const [custEmail, setCustEmail] = useState('elena.vance@blackmesa.org');
  const [shippingAddress, setShippingAddress] = useState('304 Sector C Lambda Complex');
  const [shippingCity, setShippingCity] = useState('White Sands');
  const [shippingCountry, setShippingCountry] = useState('United States');
  const [shippingPostal, setShippingPostal] = useState('87002');
  const [orderNotes, setOrderNotes] = useState('Please pack with maximum ecological padding.');

  // checkout success info
  const [finalInvoice, setFinalInvoice] = useState<any | null>(null);

  const toggleBlock = (id: string) => {
    setBlocks(prev => prev.map(ev => ev.id === id ? { ...ev, active: !ev.active } : ev));
  };

  const moveBlock = (index: number, direction: 'up' | 'down') => {
    const nextArr = [...blocks];
    if (direction === 'up' && index > 0) {
      const temp = nextArr[index];
      nextArr[index] = nextArr[index - 1];
      nextArr[index - 1] = temp;
    } else if (direction === 'down' && index < nextArr.length - 1) {
      const temp = nextArr[index];
      nextArr[index] = nextArr[index + 1];
      nextArr[index + 1] = temp;
    }
    setBlocks(nextArr);
  };

  // Cart operations
  const handleAddToCart = (product: Product, variantId?: string, variantTitle?: string, customPrice?: number) => {
    const targetPrice = customPrice !== undefined ? customPrice : product.price;
    const cartRowId = variantId ? `${product.id}-${variantId}` : product.id;
    const targetImage = product.images?.[0] || 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=400';

    setCart(prev => {
      const existing = prev.find(item => item.id === cartRowId);
      if (existing) {
        return prev.map(item => item.id === cartRowId ? { ...item, quantity: item.quantity + chosenQty } : item);
      } else {
        return [...prev, {
          id: cartRowId,
          product,
          variantId,
          variantTitle,
          quantity: chosenQty,
          price: targetPrice,
          image: targetImage
        }];
      }
    });

    setChosenQty(1);
    setSelectedProduct(null);
    setIsCartOpen(true);
    addAuditLog(`顾客将 ${product.title} (${variantTitle || '标准规格'}) 加入前台购物车`, '线上网店', 'success');
  };

  const adjustCartQty = (rowId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === rowId) {
        const newQty = item.quantity + delta;
        return newQty > 0 ? { ...item, quantity: newQty } : item;
      }
      return item;
    }).filter(item => item.quantity > 0));
  };

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError('');
    if (!couponCode) return;

    const codeUpper = couponCode.trim().toUpperCase();
    const found = discounts.find(d => d.code.toUpperCase() === codeUpper);

    if (found) {
      if (found.status === 'active') {
        setActiveDiscount(found);
        setCouponError('');
      } else {
        setCouponError(`该折扣码状态为: ${found.status}，暂无法在前台应用`);
      }
    } else {
      // Allow custom creation or smart simulation if user creates one
      setCouponError('未找到对应的优惠券条目，请确认商家后台折扣中心已配置该代码');
    }
  };

  // Math totals
  const subtotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  
  // Calculate discount deductions
  let discountAmount = 0;
  if (activeDiscount) {
    if (activeDiscount.type === 'percentage') {
      discountAmount = Math.round(subtotal * (activeDiscount.value / 100));
    } else if (activeDiscount.type === 'fixed_amount') {
      discountAmount = Math.min(activeDiscount.value, subtotal);
    } else if (activeDiscount.type === 'free_shipping') {
      discountAmount = 0; // handled at shipping level
    }
  }

  const shippingCost = activeDiscount?.type === 'free_shipping' || subtotal > 1500 ? 0 : 25;
  const taxCost = Math.round((subtotal - discountAmount) * 0.08);
  const finalTotal = subtotal - discountAmount + taxCost + shippingCost;

  // Checkout process
  const triggerOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // construct items as required by Order Interface
    const orderItems = cart.map(item => ({
      productId: item.product.id,
      variantId: item.variantId,
      title: `${item.product.title} ${item.variantTitle ? `(${item.variantTitle})` : ''}`,
      quantity: item.quantity,
      price: item.price,
      image: item.image
    }));

    // Trigger AppContext order creation
    createOrder({
      customerName: custName,
      customerEmail: custEmail,
      items: orderItems,
      subtotal: subtotal,
      tax: taxCost,
      total: finalTotal,
      paymentStatus: 'paid', // Standard instant cleared simulation
      shippingStatus: 'unshipped',
      status: 'pending',
      shipping: shippingCost,
      shippingAddress: {
        address: shippingAddress,
        city: shippingCity,
        country: shippingCountry,
        postalCode: shippingPostal
      },
      notes: orderNotes
    });

    // Simulated Stripe receipt
    const mockOrderNum = `SO-STORE-${Date.now().toString().substring(7, 13)}`;
    const finalInvoiceObj = {
      orderNumber: mockOrderNum,
      customerName: custName,
      customerEmail: custEmail,
      items: orderItems,
      subtotal,
      discount: discountAmount,
      discountCode: activeDiscount?.code,
      tax: taxCost,
      shipping: shippingCost,
      total: finalTotal,
      time: new Date().toISOString().replace('T', ' ').substring(0, 16),
      address: `${shippingAddress}, ${shippingCity}, ${shippingCountry}, ${shippingPostal}`
    };

    setFinalInvoice(finalInvoiceObj);

    // Run active developer webhooks simulation if any developer app exists
    const firstDevApp = developerApps[0];
    if (firstDevApp) {
      triggerWebhookSimulation(firstDevApp.id, 'order.created', {
        event: 'order.created',
        timestamp: new Date().toISOString(),
        orderNumber: mockOrderNum,
        payload: {
          clientName: custName,
          clientEmail: custEmail,
          total_cny: finalTotal,
          items_count: orderItems.length
        }
      });
    }

    addAuditLog(`前台商城支付扣款成功。生成订单 #${mockOrderNum}. 账单金额 ¥${finalTotal}`, '订单中心', 'success');
    
    // clear cart
    setCart([]);
    setIsCartOpen(false);
    setActiveDiscount(null);
    setCouponCode('');
  };

  const filteredProducts = products.filter(p => p.status === 'active' &&
    (p.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
     p.category.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="flex flex-col min-h-screen bg-slate-950 font-sans text-slate-100">
      
      {/* Top Banner indicating custom shop mode */}
      <div className="bg-gradient-to-r from-emerald-600 to-indigo-700 py-2.5 px-4 text-xs font-semibold flex justify-between items-center shrink-0 shadow-lg text-white">
        <div className="flex items-center gap-2">
          <span className="flex h-2 w-2 rounded-full bg-emerald-300 animate-pulse"></span>
          <span>客商网店前台正在运行中 • Live Storefront Sandbox Mode</span>
        </div>
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={() => setShowEditor(p => !p)}
            className="bg-white/10 hover:bg-white/20 px-3 py-1 rounded-md text-[10px] font-black tracking-wide border border-white/20 transition flex items-center gap-1.5"
          >
            <Edit className="h-3 w-3" /> {showEditor ? '隐藏主题定制器' : '展开实时主题定制板'}
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        
        {/* Main interactive Shop panel */}
        <div className="flex-1 overflow-y-auto style-scrollbar p-6 space-y-6">
          
          {/* Mock InnoStore Header */}
          <header className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex justify-between items-center shadow-lg">
            <div className="flex items-center gap-2.5">
              <span className="text-2xl">🌱</span>
              <div>
                <h1 className="text-sm font-black tracking-wider text-slate-100 uppercase">InnoStore 北欧品牌</h1>
                <p className="text-[10px] text-slate-400">Shopify 专业直营网店示例端</p>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="relative max-w-44 hidden md:block">
                <Search className="absolute left-2.5 top-2.5 h-3 w-3 text-slate-550" />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="检索网店商品..."
                  className="w-full text-[10px] bg-slate-950 border border-slate-800 rounded-xl pl-8 pr-3 py-1.5 text-slate-200 focus:outline-none focus:border-indigo-600 text-xs"
                />
              </div>

              {/* Cart trigger button */}
              <button 
                type="button" 
                onClick={() => setIsCartOpen(true)}
                className="relative bg-indigo-600 hover:bg-indigo-700 text-white font-bold p-2.5 rounded-xl shadow-lg shadow-indigo-600/10 flex items-center gap-1.5 transition"
              >
                <ShoppingBag className="h-4.5 w-4.5" />
                {cart.length > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-rose-600 border-2 border-slate-950 text-white font-black text-[9px] rounded-full h-5 w-5 flex items-center justify-center animate-bounce">
                    {cart.reduce((s, x) => s + x.quantity, 0)}
                  </span>
                )}
                <span className="text-xs font-black hidden sm:inline">我的购物篮</span>
              </button>
            </div>
          </header>

          {/* Rendering web blocks customized by the theme customizer */}
          {blocks.map((block, idx) => {
            if (!block.active) return null;

            // 1. Hero Block
            if (block.id === '1') {
              return (
                <div 
                  key={block.id} 
                  className="relative overflow-hidden bg-gradient-to-r from-indigo-900 via-slate-900 to-blue-900 rounded-3xl p-8 border border-slate-800 shadow-xl flex flex-col justify-center min-h-[180px] animate-fadeIn"
                >
                  <div className="absolute top-0 right-0 p-8 opacity-10">
                    <ShoppingBag className="h-56 w-56 text-white" />
                  </div>
                  <div className="relative space-y-2.5 max-w-xl">
                    <span className="text-[10px] bg-indigo-600/30 text-indigo-300 font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-full border border-indigo-700/60">
                      2026 旗舰主推设计专栏
                    </span>
                    <h2 className="text-xl font-black text-slate-100 tracking-tight md:text-2xl">
                      北欧实木橡木桌 & 奢雅空间家居系列
                    </h2>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      原木取材源自瑞典林地。支持100% WMS全球智慧流转与智能退税保理，下单配置可直享企业会员多重立减折扣、24小时快运配送响应网络。
                    </p>
                    <div className="flex gap-2.5 pt-1.5">
                      <a 
                        href="#products-catalog" 
                        className="bg-white text-slate-900 hover:bg-slate-100 px-4 py-2 text-[11px] font-black rounded-xl shadow flex items-center gap-1.5 transition"
                      >
                        立即选购系列商品 <ArrowRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              );
            }

            // 2. Products Showcase Block
            if (block.id === '2') {
              return (
                <div key={block.id} id="products-catalog" className="space-y-4 animate-fadeIn">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-xs font-black text-indigo-400 bg-indigo-950/40 border border-indigo-900/60 rounded-md px-2 py-0.5 inline-block uppercase tracking-wider">
                        大盘实时精品推荐 • Live Catalog
                      </h3>
                      <h4 className="text-sm font-extrabold text-slate-200 mt-1">
                        精美工艺生活，自研 ERP 数据库实时拉取
                      </h4>
                    </div>
                    <span className="text-[10px] text-slate-500 font-bold">显示 {filteredProducts.length} 款活跃商品</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProducts.map(p => (
                      <div 
                        key={p.id} 
                        className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-slate-700 transition flex flex-col justify-between shadow-md"
                      >
                        <div className="relative">
                          <img 
                            src={p.images?.[0] || 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?auto=format&fit=crop&q=80&w=400'} 
                            alt={p.title} 
                            className="h-44 w-full object-cover" 
                          />
                          <span className="absolute top-3 left-3 bg-slate-950/80 text-indigo-400 border border-slate-700 text-[9px] px-2 py-0.5 rounded-full font-bold">
                            {p.category}
                          </span>
                          
                          {p.compareAtPrice && p.compareAtPrice > p.price && (
                            <span className="absolute top-3 right-3 bg-rose-600 text-white text-[9px] px-2 py-0.5 rounded-full font-black animate-pulse">
                              限时特惠
                            </span>
                          )}
                        </div>

                        <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                          <div className="space-y-1.5">
                            <h5 className="font-extrabold text-slate-100 text-xs line-clamp-1">{p.title}</h5>
                            <p className="text-slate-400 text-[10px] line-clamp-2 leading-relaxed">{p.description}</p>
                          </div>

                          <div className="space-y-3.5 pt-2">
                            <div className="flex justify-between items-baseline">
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-sm font-black text-emerald-400">¥{p.price}</span>
                                {p.compareAtPrice && p.compareAtPrice > p.price && (
                                  <span className="text-[10px] text-slate-500 line-through">¥{p.compareAtPrice}</span>
                                )}
                              </div>
                              <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded ${p.inventory > 5 ? 'bg-slate-800 text-slate-400' : 'bg-amber-950 text-amber-500 border border-amber-900/60'}`}>
                                {p.inventory > 5 ? `原厂余剩量: ${p.inventory}` : `紧缺库存: ${p.inventory}`}
                              </span>
                            </div>

                            <button 
                              type="button"
                              onClick={() => {
                                setSelectedProduct(p);
                                setChosenQty(1);
                                if (p.variants && p.variants.length > 0) {
                                  setChosenVariantId(p.variants[0].id);
                                } else {
                                  setChosenVariantId('');
                                }
                              }}
                              className="w-full py-2 bg-indigo-650 hover:bg-indigo-705 text-white font-bold rounded-xl text-[10px] transition text-center shadow"
                            >
                              配置选购 & 加购
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}

                    {filteredProducts.length === 0 && (
                      <div className="col-span-full text-center text-slate-600 py-12 bg-slate-900/40 border border-slate-800/60 rounded-2xl">
                        未检索出对应的商铺商品目录；请重置搜索词条
                      </div>
                    )}
                  </div>
                </div>
              );
            }

            // 3. Editorial ESG Block
            if (block.id === '3') {
              return (
                <div key={block.id} className="bg-slate-900/60 border border-slate-800 rounded-3xl p-6 grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px] leading-relaxed animate-fadeIn">
                  <div className="flex gap-3">
                    <span className="text-2xl p-2 bg-emerald-950/50 text-emerald-400 border border-emerald-900 rounded-2xl h-10 w-10 flex items-center justify-center font-bold">🌲</span>
                    <div className="space-y-1">
                      <h5 className="font-extrabold text-slate-200">林产源头追溯合规</h5>
                      <p className="text-slate-400 text-[9.5px]">原产地经过FSC林木认证环保砍伐。不损耗生态多样平衡指标。</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-2xl p-2 bg-indigo-950/50 text-indigo-400 border border-indigo-900 rounded-2xl h-10 w-10 flex items-center justify-center font-bold">💳</span>
                    <div className="space-y-1">
                      <h5 className="font-extrabold text-slate-200">Stripe 安全加密通道</h5>
                      <p className="text-slate-400 text-[9.5px]">双重API安全代扣与退款结算。卡号无服务器落盘备份，保障信息安全。</p>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <span className="text-2xl p-2 bg-amber-950/50 text-amber-400 border border-amber-900 rounded-2xl h-10 w-10 flex items-center justify-center font-bold">🤖</span>
                    <div className="space-y-1">
                      <h5 className="font-extrabold text-slate-200">AI 员工 24h 运营</h5>
                      <p className="text-slate-400 text-[9.5px]">Sidekick 智能销售及客服员工无缝拦截物流疑问并提供 10s 退货机制。</p>
                    </div>
                  </div>
                </div>
              );
            }

            // 4. Footer Block
            if (block.id === '4') {
              return (
                <div key={block.id} className="bg-slate-900 p-5 rounded-2xl text-slate-500 text-[9px] flex flex-col md:flex-row justify-between items-center gap-3 border border-slate-850 animate-fadeIn">
                  <span>© 2026 InnoStore 跨境直营电商大盘版图. 基于 NL-OS SaaS 架构多端统一通信。</span>
                  <div className="flex gap-4 font-bold">
                    <span className="hover:underline hover:text-slate-350 cursor-pointer">退换款准则声明</span>
                    <span className="hover:underline hover:text-slate-350 cursor-pointer">服务法律条款</span>
                    <span className="hover:underline hover:text-slate-350 cursor-pointer">WMS发运准时率对赌</span>
                  </div>
                </div>
              );
            }

            return null;
          })}
        </div>

        {/* Floating Side Visual Customizer Editor Panel */}
        {showEditor && (
          <aside className="w-80 border-l border-slate-800 bg-slate-900 p-5 overflow-y-auto style-scrollbar shrink-0 text-[10px] space-y-6 animate-slideIn">
            <div className="border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-slate-900 bg-yellow-500 rounded p-1 font-bold">
                  <Layout className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="font-black text-slate-200">Shopify 实时可视化编辑器</h3>
                  <p className="text-slate-400 text-[9px]">可对前台网页板块进行排程/显隐</p>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <p className="font-extrabold text-slate-300">网页模块组件排布</p>
              <div className="space-y-3">
                {blocks.map((b, idx) => (
                  <div 
                    key={b.id} 
                    className="p-3 border border-slate-808 bg-slate-950/60 rounded-xl space-y-2 hover:border-slate-700 transition"
                  >
                    <div className="flex justify-between items-start">
                      <div className="max-w-[180px]">
                        <h4 className="text-[10px] font-bold text-slate-200">{b.name}</h4>
                        <p className="text-[8px] text-slate-500 mt-0.5">{b.desc}</p>
                      </div>
                      <input 
                        type="checkbox" 
                        checked={b.active}
                        onChange={() => toggleBlock(b.id)}
                        className="h-3.5 w-3.5 shrink-0 cursor-pointer rounded border-slate-800 text-indigo-600 focus:ring-0 focus:ring-offset-0" 
                      />
                    </div>

                    <div className="flex justify-between items-center pt-2 border-t border-slate-800/80 text-[8px] text-slate-500 font-mono">
                      <span>状态: {b.active ? '✅ 在前台渲染' : '❌ 隐藏此专栏'}</span>
                      <div className="flex gap-1 bg-slate-900 rounded p-0.5">
                        <button 
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveBlock(idx, 'up')}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 disabled:opacity-20"
                        >
                          <MoveUp className="h-3 w-3" />
                        </button>
                        <button 
                          type="button"
                          disabled={idx === blocks.length - 1}
                          onClick={() => moveBlock(idx, 'down')}
                          className="p-1 hover:bg-slate-800 rounded text-slate-400 disabled:opacity-20"
                        >
                          <MoveDown className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-3 bg-slate-950 rounded-xl border border-slate-808 text-slate-400 leading-relaxed text-[9px] space-y-1.5">
              <span className="font-extrabold text-indigo-400 flex items-center gap-1">
                <Info className="h-3 w-3" /> 商家测试锦囊：
              </span>
              <p>您在前台直接下单付款，该订单会**完美实时同步**至您的**『销售中心』原厂ERP底座**！您能实时切回后台进行『打印发运』、『原路退款』及『WMS对接收尾』测试。</p>
            </div>
          </aside>
        )}
      </div>

      {/* Shopper Detail Customizer modal */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn text-[10px]">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl max-w-md w-full space-y-4 shadow-2xl relative">
            <button 
              type="button"
              onClick={() => setSelectedProduct(null)}
              className="absolute top-4 right-4 p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="flex gap-4">
              <img 
                src={selectedProduct.images?.[0]} 
                alt={selectedProduct.title} 
                className="h-20 w-20 object-cover rounded-xl border border-slate-800" 
              />
              <div className="space-y-1">
                <span className="text-[8px] bg-slate-950 text-slate-400 border border-slate-800 px-1.5 py-0.2 rounded">
                  {selectedProduct.category}
                </span>
                <h4 className="font-extrabold text-slate-100 text-xs">{selectedProduct.title}</h4>
                <p className="text-emerald-400 font-black text-xs">¥{selectedProduct.price}</p>
              </div>
            </div>

            {selectedProduct.variants && selectedProduct.variants.length > 0 && (
              <div className="space-y-1.5">
                <label className="block text-slate-400">选择产品规格 / Variant Option :</label>
                <div className="grid grid-cols-2 gap-2">
                  {selectedProduct.variants.map(v => (
                    <button 
                      key={v.id}
                      type="button"
                      onClick={() => {
                        setChosenVariantId(v.id);
                      }}
                      className={`py-2 px-1.5 border rounded-lg text-left text-[9px] font-bold ${chosenVariantId === v.id ? 'border-indigo-650 bg-indigo-950/40 text-indigo-400' : 'border-slate-800 bg-slate-950 text-slate-450'}`}
                    >
                      <span className="block text-slate-200">{v.title}</span>
                      <span className="block text-[8px] text-slate-450 font-bold mt-0.5">¥{v.price} (余量: {v.inventory})</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="flex gap-4 items-center">
              <div className="space-y-1.5 flex-1">
                <label className="block text-slate-400">设定采购量 (数量):</label>
                <div className="flex items-center bg-slate-950 rounded-lg border border-slate-800 p-1">
                  <button 
                    type="button" 
                    onClick={() => setChosenQty(q => Math.max(1, q - 1))}
                    className="p-1 px-3 text-slate-400 hover:text-white"
                  >
                    -
                  </button>
                  <span className="flex-1 text-center font-bold text-slate-100">{chosenQty}</span>
                  <button 
                    type="button" 
                    onClick={() => setChosenQty(q => q + 1)}
                    className="p-1 px-3 text-slate-400 hover:text-white"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="space-y-1.5 pt-4 flex-1">
                <button 
                  type="button"
                  onClick={() => {
                    const foundV = selectedProduct.variants?.find(x => x.id === chosenVariantId);
                    handleAddToCart(
                      selectedProduct, 
                      chosenVariantId || undefined, 
                      foundV?.title || undefined,
                      foundV?.price || undefined
                    );
                  }}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs transition"
                >
                  确认加入我的购物篮
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Shopping Cart Drawer / Checkout Tray */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex justify-end z-50 text-[10px] animate-fadeIn">
          <div className="bg-slate-900 border-l border-slate-800 max-w-md w-full h-full flex flex-col justify-between shadow-2xl overflow-hidden p-6 text-slate-200">
            
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="h-4.5 w-4.5 text-indigo-400" />
                  <span className="font-extrabold text-slate-150 text-xs uppercase tracking-wider">我的购物折盘签单</span>
                </div>
                <button 
                  type="button" 
                  onClick={() => setIsCartOpen(false)}
                  className="text-slate-400 hover:text-white p-1"
                >
                  <X className="h-4.5 w-4.5" />
                </button>
              </div>

              {/* Cart List items */}
              <div className="max-h-[220px] overflow-y-auto style-scrollbar space-y-3">
                {cart.map(item => (
                  <div key={item.id} className="bg-slate-950 border border-slate-850 p-2 text-[9px] rounded-xl flex gap-3.5 items-center relative">
                    <img src={item.image} alt={item.product.title} className="h-10 w-10 object-cover rounded-lg" />
                    <div className="flex-1 min-w-0 space-y-0.5">
                      <h5 className="font-bold text-slate-200 truncate">{item.product.title}</h5>
                      <span className="text-slate-500 font-mono text-[8px]">
                        规格: {item.variantTitle || '标准规格'} | 单价: ¥{item.price}
                      </span>
                    </div>

                    <div className="flex items-center bg-slate-900 rounded p-0.5">
                      <button 
                        type="button" 
                        onClick={() => adjustCartQty(item.id, -1)}
                        className="px-1 text-slate-400 text-xs"
                      >
                        -
                      </button>
                      <span className="px-2 font-bold text-slate-100">{item.quantity}</span>
                      <button 
                        type="button" 
                        onClick={() => adjustCartQty(item.id, 1)}
                        className="px-1 text-slate-400 text-xs"
                      >
                        +
                      </button>
                    </div>

                    <button 
                      type="button" 
                      onClick={() => adjustCartQty(item.id, -item.quantity)}
                      className="p-1 hover:text-rose-550 text-slate-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}

                {cart.length === 0 && (
                  <div className="text-center py-10 text-slate-600">您的箱子目前是空的。去前台挑选精品吧。</div>
                )}
              </div>

              {/* Applied Discount Status Tag */}
              {activeDiscount && (
                <div className="bg-emerald-950/40 border border-emerald-900 p-2 rounded-lg flex justify-between items-center text-[9px] text-emerald-450">
                  <div className="flex items-center gap-1.5 font-bold font-mono">
                    <Tag className="h-3.5 w-3.5 animate-pulse" />
                    <span>券码已适配: {activeDiscount.code} </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-[8px] bg-emerald-900 text-white px-1.5 py-0.2 rounded">
                      {activeDiscount.type === 'percentage' ? `-${activeDiscount.value}% 折扣` : `-¥${activeDiscount.value} 满减`}
                    </span>
                    <button 
                      type="button" 
                      onClick={() => setActiveDiscount(null)} 
                      className="text-slate-400 hover:text-white"
                    >
                      ×
                    </button>
                  </div>
                </div>
              )}

              {/* Subtotal metrics list */}
              <div className="bg-slate-950 border border-slate-850 p-3 rounded-xl space-y-1.5 text-[9px] text-slate-400">
                <div className="flex justify-between">
                  <span>商品小计金額:</span>
                  <span className="text-slate-200 font-mono">¥{subtotal}</span>
                </div>
                {activeDiscount && (
                  <div className="flex justify-between text-emerald-450 font-bold">
                    <span>大奖/满减抵扣 (Discount):</span>
                    <span className="font-mono">-¥{discountAmount}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>估计保额综合消费税 (8% Tax):</span>
                  <span className="text-slate-200 font-mono">¥{taxCost}</span>
                </div>
                <div className="flex justify-between">
                  <span>WMS跨境专线保费及运费:</span>
                  <span className="text-slate-200 font-mono">
                    {shippingCost > 0 ? `¥${shippingCost}` : '¥0 (已享免邮)'}
                  </span>
                </div>
                <div className="border-t border-slate-900 pt-1.5 flex justify-between font-black text-xs text-slate-150">
                  <span>估计结账总金额:</span>
                  <span className="text-emerald-400 font-mono">¥{finalTotal}</span>
                </div>
              </div>
            </div>

            {/* Simulated Checkout shipping details form */}
            <form onSubmit={triggerOrderSubmit} className="space-y-3 pt-3 border-t border-slate-800">
              <span className="font-extrabold text-[10px] text-slate-350 block">配送及支付确认</span>
              
              <div className="grid grid-cols-2 gap-2 text-[8.5px]">
                <div>
                  <label className="block text-slate-500 mb-0.5">顾客姓名</label>
                  <input 
                    type="text" 
                    required 
                    value={custName}
                    onChange={e => setCustName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 text-[9px] focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-0.5">顾客邮箱</label>
                  <input 
                    type="email" 
                    required 
                    value={custEmail}
                    onChange={e => setCustEmail(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 text-[9px] focus:outline-none" 
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-500 mb-0.5 text-[8.5px]">发货配送详细地址*</label>
                <input 
                  type="text" 
                  required 
                  value={shippingAddress}
                  onChange={e => setShippingAddress(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-200 text-[9px] focus:outline-none" 
                />
              </div>

              <div className="grid grid-cols-2 gap-2 text-[8.5px]">
                <div>
                  <label className="block text-slate-500 mb-0.5">发货城市</label>
                  <input 
                    type="text" 
                    required 
                    value={shippingCity}
                    onChange={e => setShippingCity(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-205 text-[9px] focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-slate-500 mb-0.5">发运国家</label>
                  <input 
                    type="text" 
                    required 
                    value={shippingCountry}
                    onChange={e => setShippingCountry(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded p-1.5 text-slate-205 text-[9px] focus:outline-none" 
                  />
                </div>
              </div>

              {/* Coupon formulation trigger */}
              <div className="flex gap-1">
                <input 
                  type="text" 
                  placeholder="礼品折扣券条码..."
                  value={couponCode}
                  onChange={e => setCouponCode(e.target.value)}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded p-1.5 text-[9px] text-slate-200 focus:outline-none font-mono" 
                />
                <button 
                  type="button"
                  onClick={handleApplyCoupon}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 font-bold rounded"
                >
                  应用
                </button>
              </div>

              {couponError && <p className="text-[8px] text-rose-500">{couponError}</p>}

              <button 
                type="submit"
                disabled={cart.length === 0}
                className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 disabled:bg-slate-800 text-white font-black text-xs rounded-xl shadow-lg flex items-center justify-center gap-1.5 transition"
              >
                <CreditCard className="h-4 w-4" /> 确认信用卡支付 & 提交定单 ¥{finalTotal}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Checkout Success Invoice Modal dialog */}
      {finalInvoice && (
        <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-[10px] animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl max-w-md w-full space-y-4 shadow-2xl relative text-slate-200">
            
            <div className="text-center space-y-1.5 pb-4 border-b border-slate-800">
              <div className="mx-auto h-12 w-12 bg-emerald-950 text-emerald-400 border border-emerald-900 rounded-full flex items-center justify-center font-bold">
                <CheckCircle className="h-7 w-7" />
              </div>
              <h3 className="font-black text-sm text-slate-100">签单付款已经受理！</h3>
              <p className="text-slate-400 text-[10px]">定单单号: <span className="font-mono text-emerald-400 font-bold">{finalInvoice.orderNumber}</span></p>
            </div>

            <div className="space-y-2 text-[9.5px]">
              <p className="font-bold text-slate-350">定单财务详情 (ERP Synchronized)</p>
              
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 space-y-1.5 font-mono">
                {finalInvoice.items.map((it: any, idx: number) => (
                  <div key={idx} className="flex justify-between">
                    <span className="truncate max-w-[240px] text-slate-300">{it.title} x{it.quantity}</span>
                    <span className="text-slate-400">¥{it.price * it.quantity}</span>
                  </div>
                ))}
                
                <div className="border-t border-slate-900 pt-1.5 space-y-1 text-[8.5px] text-slate-500">
                  <div className="flex justify-between">
                    <span>商品小计金額:</span>
                    <span>¥{finalInvoice.subtotal}</span>
                  </div>
                  {finalInvoice.discount > 0 && (
                    <div className="flex justify-between text-emerald-450">
                      <span>优惠减免 ({finalInvoice.discountCode}):</span>
                      <span>-¥{finalInvoice.discount}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>消费税:</span>
                    <span>¥{finalInvoice.tax}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>配送费:</span>
                    <span>¥{finalInvoice.shipping}</span>
                  </div>
                  <div className="flex justify-between text-xs font-black text-emerald-400 pt-1 border-t border-slate-900/60 font-mono">
                    <span>实代金(Total Paid):</span>
                    <span>¥{finalInvoice.total}</span>
                  </div>
                </div>
              </div>

              <div className="space-y-1 bg-slate-900 border border-slate-800 p-2.5 rounded-xl text-slate-400 text-[8.5px] leading-relaxed">
                <div><span className="font-bold text-slate-300">收件会员:</span> {finalInvoice.customerName} ({finalInvoice.customerEmail})</div>
                <div><span className="font-bold text-slate-300">送递地址:</span> {finalInvoice.address}</div>
                <div className="flex items-center gap-1.5 text-[8.5px] text-emerald-500 mt-1 bg-emerald-950/20 px-1.5 py-0.5 rounded border border-emerald-900/40">
                  <span className="h-1 w-1 bg-emerald-400 rounded-full animate-ping"></span>
                  <span>WMS已发起物流匹配排程。您可以点击上方或切出网店，在商家后台底座中进行发运。</span>
                </div>
              </div>
            </div>

            <div className="pt-2 text-center">
              <button 
                type="button" 
                onClick={() => setFinalInvoice(null)}
                className="px-6 py-2 bg-indigo-650 hover:bg-indigo-700 text-white font-black rounded-xl text-[10px]"
              >
                我已了解，继续浏览网店
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
