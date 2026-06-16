import React, { useState, useRef, useEffect } from 'react';
import { useAppState } from '../context/AppContext';
import { 
  TrendingUp, ShoppingBag, Users, AlertCircle, RefreshCw, BarChart2, 
  DollarSign, Percent, Clock, MapPin, Send, Brain, Bot, Sparkles, 
  Upload, Database, Cpu, History, FileImage, CheckCircle2, ArrowRight,
  ChevronRight, ChevronDown, Play, Trash2, Layers, FileText, Check, ShieldAlert
} from 'lucide-react';
import { Product, Discount, Order } from '../types';

export const HomeDashboard: React.FC = () => {
  const { 
    products, 
    orders, 
    customers, 
    discounts,
    onlineVisitors, 
    todaySales, 
    todayOrdersCount,
    activeRole,
    setProducts,
    setOrders,
    setCustomers,
    setDiscounts,
    addProduct,
    updateProduct,
    shipOrder,
    addDiscount,
    addAuditLog
  } = useAppState();

  const [nlInput, setNlInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeStep, setActiveStep] = useState<number>(-1);
  const [terminalLog, setTerminalLog] = useState<string>('');
  const [latestToolOutput, setLatestToolOutput] = useState<any>(null);
  const [visionImage, setVisionImage] = useState<string | null>(null);
  const [visionCandidate, setVisionCandidate] = useState<any>(null);
  const [visionStatus, setVisionStatus] = useState<'idle' | 'analyzing' | 'ready'>('idle');

  const [chatHistory, setChatHistory] = useState<Array<{ sender: 'user' | 'assistant', text: string, time: string }>>([
    { 
      sender: 'assistant', 
      text: '已就绪。输入指令。', 
      time: '08:30' 
    }
  ]);

  const totalSalesVal = orders.reduce((acc, o) => o.paymentStatus === 'paid' ? acc + o.total : acc, 0) + todaySales;
  const paymentRate = orders.length > 0 ? Math.round((orders.filter(o => o.paymentStatus === 'paid').length / orders.length) * 100) : 0;
  const averageOrderValue = orders.length > 0 ? Math.round(orders.reduce((acc, o) => acc + o.total, 0) / orders.length) : 0;
  const lowStockItems = products.filter(p => p.inventory <= 12);
  const pendingOrders = orders.filter(o => o.shippingStatus === 'unshipped');

  const [agentStates, setAgentStates] = useState({
    orchestrator: 'READY',
    product: 'READY',
    marketing: 'READY',
    analytics: 'READY',
    vision: 'READY'
  });

  const suggestedPrompts = [
    { text: '低库存涨价', category: 'product' },
    { text: '一键打8折', category: 'marketing' },
    { text: '一键发货', category: 'orders' },
    { text: '自动补货', category: 'product' },
    { text: '查询大盘', category: 'analytics' }
  ];

  const visionPresets = [
    {
      name: '椅.png',
      image: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?auto=format&fit=crop&q=80&w=300',
      specs: {
        title: '智能网椅',
        description: '自动支撑',
        price: 1899,
        costPrice: 650,
        sku: 'HX-CHAIR',
        category: '办公家具',
        barcode: '6972002100800',
        inventory: 60
      }
    },
    {
      name: '灯.png',
      image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&q=80&w=300',
      specs: {
        title: '智能氛围灯',
        description: 'RGB七彩氛围',
        price: 389,
        costPrice: 95,
        sku: 'LAMP-RGB',
        category: '智能家居',
        barcode: '6972002100530',
        inventory: 150
      }
    }
  ];

  const handleNLOp = (instruction: string) => {
    if (!instruction.trim() || isProcessing) return;

    setIsProcessing(true);
    setLatestToolOutput(null);
    setNlInput('');

    const userMsg = {
      sender: 'user' as const,
      text: instruction,
      time: new Date().toTimeString().substring(0, 5)
    };
    setChatHistory(prev => [...prev, userMsg]);

    const cleanInst = instruction.trim().toLowerCase();

    setAgentStates(prev => ({ ...prev, orchestrator: 'RUN' }));
    setTerminalLog('规划路径...\n');
    setActiveStep(0);

    setTimeout(() => {
      let targetAgent: 'product' | 'marketing' | 'analytics' | 'vision' = 'product';
      let systemTermLog = '';

      if (cleanInst.includes('优惠') || cleanInst.includes('折扣') || cleanInst.includes('promo') || cleanInst.includes('折')) {
        targetAgent = 'marketing';
        systemTermLog = '调配营销';
      } else if (cleanInst.includes('发货') || cleanInst.includes('ship')) {
        targetAgent = 'product';
        systemTermLog = '调配物流';
      } else if (cleanInst.includes('报表') || cleanInst.includes('销售') || cleanInst.includes('分析') || cleanInst.includes('大盘')) {
        targetAgent = 'analytics';
        systemTermLog = '调配财务';
      } else {
        targetAgent = 'product';
        systemTermLog = '调配库存';
      }

      setAgentStates(prev => ({ ...prev, orchestrator: 'RUN', [targetAgent]: 'RUN' }));
      setTerminalLog(prev => prev + systemTermLog + '\n');
      setActiveStep(1);

      setTimeout(() => {
        setTerminalLog(prev => prev + '底层状态更新...\n');
        setActiveStep(2);

        setTimeout(() => {
          let outcomeText = '';
          let toolPayload: any = null;

          if (cleanInst.includes('低存') || cleanInst.includes('低于') || cleanInst.includes('涨价')) {
            const threshold = 15;
            let count = 0;
            const updatedProducts = products.map(p => {
              if (p.inventory <= threshold) {
                count++;
                const newPrice = Math.round(p.price * 1.05);
                return { ...p, price: newPrice };
              }
              return p;
            });
            setProducts(updatedProducts);
            
            toolPayload = {
              op: 'price_up_5%',
              items: count
            };
            outcomeText = `受影响:${count}件。已涨价5%`;
            addAuditLog('批量调整价格', '商品大盘', 'success');

          } else if (cleanInst.includes('扣') || cleanInst.includes('折')) {
            const code = `SALE${Math.floor(Math.random() * 90 + 10)}`;
            const value = 20;
            const newDiscount: Discount = {
              id: `d_nlos_${Date.now()}`,
              code,
              type: 'percentage',
              value,
              minRequirement: 500,
              timesUsed: 0,
              status: 'active',
              startDate: '2026-06-16',
              endDate: '2026-12-31'
            };
            setDiscounts(prev => [newDiscount, ...prev]);

            toolPayload = {
              op: 'create_promo',
              code,
              value: '20%'
            };
            outcomeText = `折扣:${code}已上线`;
            addAuditLog('自动生成特惠', '营销中枢', 'success');

          } else if (cleanInst.includes('发货') || cleanInst.includes('ship')) {
            const unshippedOrders = orders.filter(o => o.shippingStatus === 'unshipped');
            const count = unshippedOrders.length;

            if (count > 0) {
              const updatedOrders = orders.map(o => {
                if (o.shippingStatus === 'unshipped') {
                  return {
                    ...o,
                    shippingStatus: 'shipped' as const,
                    status: 'shipped' as const,
                    timeline: [
                      ...o.timeline,
                      { 
                        time: new Date().toISOString().replace('T', ' ').substring(0, 16), 
                        event: 'AI发货', 
                        actor: '智能体' 
                      }
                    ]
                  };
                }
                return o;
              });
              setOrders(updatedOrders);

              toolPayload = {
                op: 'ship_all',
                count
              };
              outcomeText = `出库完毕:${count}件`;
              addAuditLog('一键订单履约', '销售中心', 'success');
            } else {
              outcomeText = '暂无待发单';
            }

          } else if (cleanInst.includes('补')) {
            let count = 0;
            const updatedProducts = products.map(p => {
              if (p.inventory <= 12) {
                count++;
                return { ...p, inventory: 80 };
              }
              return p;
            });
            setProducts(updatedProducts);

            toolPayload = {
              op: 'restock',
              items: count
            };
            outcomeText = `补货完成:${count}品`;
            addAuditLog('智能预测补货', '库存系统', 'success');

          } else {
            const grossSum = orders.reduce((s, o) => o.paymentStatus === 'paid' ? s + o.total : s, 0) + todaySales;
            toolPayload = {
              op: 'audit_sales',
              sales: grossSum,
              items: products.length
            };
            outcomeText = `总销:¥${grossSum.toLocaleString()}`;
            addAuditLog('生成大盘审计', '财务审计', 'success');
          }

          setLatestToolOutput(toolPayload);

          const assistantMsg = {
            sender: 'assistant' as const,
            text: outcomeText,
            time: new Date().toTimeString().substring(0, 5)
          };
          setChatHistory(prev => [...prev, assistantMsg]);

          setIsProcessing(false);
          setActiveStep(3);
          setTerminalLog('执行完成\n');
          
          setAgentStates({
            orchestrator: 'READY',
            product: 'READY',
            marketing: 'READY',
            analytics: 'READY',
            vision: 'READY'
          });

        }, 400);
      }, 400);
    }, 400);
  };

  const handleQuickPreset = (promptText: string) => {
    handleNLOp(promptText);
  };

  const selectVisionPreset = (p: any) => {
    setVisionStatus('analyzing');
    setVisionImage(p.image);
    setVisionCandidate(p.specs);

    setAgentStates(prev => ({ ...prev, orchestrator: 'RUN', vision: 'RUN' }));
    setTerminalLog('解析图像...\n');

    setTimeout(() => {
      setVisionStatus('ready');
      setAgentStates(prev => ({ ...prev, orchestrator: 'READY', vision: 'READY' }));
      setTerminalLog('提取出商品。\n');
    }, 500);
  };

  const publishVisionDraft = () => {
    if (!visionCandidate) return;
    addProduct({
      title: visionCandidate.title,
      description: visionCandidate.description,
      price: visionCandidate.price,
      costPrice: visionCandidate.costPrice,
      sku: visionCandidate.sku,
      barcode: visionCandidate.barcode,
      inventory: visionCandidate.inventory,
      category: visionCandidate.category,
      collections: ['新品推荐'],
      status: 'active',
      images: [visionImage || ''],
      options: []
    });

    setChatHistory(prev => [
      ...prev,
      {
        sender: 'assistant',
        text: `已录入:${visionCandidate.title}`,
        time: new Date().toTimeString().substring(0, 5)
      }
    ]);

    setVisionCandidate(null);
    setVisionImage(null);
    setVisionStatus('idle');
    addAuditLog('图像解析商品录入', '商品中心', 'success');
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      
      {/* OS Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 relative overflow-hidden shadow-2xl">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-2xl shadow-lg">
              <Sparkles className="h-5 w-5 text-white animate-pulse" />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-widest text-slate-100">OMEGA神层</h1>
              <p className="text-[10px] text-slate-400 mt-1">自主商务操作网格</p>
            </div>
          </div>
          <div className="text-[10px] bg-slate-950 px-3 py-1.5 rounded-xl border border-slate-800 font-mono text-emerald-400 flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            运行中
          </div>
        </div>

        {/* Console Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5">
          
          {/* Left panel: Terminal Command line input */}
          <div className="lg:col-span-8 flex flex-col justify-between space-y-4">
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl">
              <p className="text-[9px] font-bold text-slate-400 tracking-wider mb-2">指令输入</p>

              <form 
                onSubmit={e => {
                  e.preventDefault();
                  handleNLOp(nlInput);
                }} 
                className="flex gap-2"
              >
                <div className="relative flex-1">
                  <Brain className="absolute left-3 top-3 h-4 w-4 text-indigo-500" />
                  <input 
                    type="text"
                    value={nlInput}
                    onChange={e => setNlInput(e.target.value)}
                    disabled={isProcessing}
                    placeholder="请输入您的智能商务目标..."
                    className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2 px-10 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-medium"
                  />
                </div>
                <button 
                  type="submit" 
                  disabled={isProcessing || !nlInput.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-30 text-white px-4 rounded-xl text-xs font-black shrink-0 transition"
                >
                  调度
                </button>
              </form>

              {/* Suggestions */}
              <div className="flex flex-wrap gap-2 mt-3.5 text-[9px]">
                <span className="text-slate-500 self-center">快速指令:</span>
                {suggestedPrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleQuickPreset(p.text)}
                    disabled={isProcessing}
                    className="bg-slate-900 hover:bg-slate-800 text-slate-300 px-2 py-1 rounded-lg border border-slate-800 transition font-bold"
                  >
                    {p.text}
                  </button>
                ))}
              </div>
            </div>

            {/* Chat Logs terminal */}
            <div className="bg-slate-950/80 border border-slate-800 rounded-2xl overflow-hidden h-60 flex flex-col justify-between">
              <div className="p-2 border-b border-slate-800 bg-slate-950 flex justify-between items-center text-[9px] font-bold text-slate-400">
                <span>运行日志</span>
                <span className="text-indigo-400">内存总线</span>
              </div>

              {/* Scroll log body */}
              <div className="flex-1 overflow-y-auto p-3 space-y-3 font-sans text-[11px] style-scrollbar bg-slate-950/30">
                {chatHistory.map((m, idx) => (
                  <div 
                    key={idx} 
                    className={`flex gap-2 max-w-[95%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                  >
                    <div className={`p-2.5 rounded-xl border leading-snug ${
                      m.sender === 'user' 
                        ? 'bg-indigo-600 border-indigo-500 text-white rounded-tr-none' 
                        : 'bg-slate-900 text-slate-200 border-slate-800 rounded-tl-none'
                    }`}>
                      {m.text}
                    </div>
                  </div>
                ))}
              </div>

              {latestToolOutput && (
                <div className="p-2 bg-slate-950 border-t border-slate-850 h-16 overflow-y-auto font-mono text-[8.5px] text-indigo-400">
                  <pre>{JSON.stringify(latestToolOutput)}</pre>
                </div>
              )}
            </div>

          </div>

          {/* Right panel: vision upload & micro matrix */}
          <div className="lg:col-span-4 flex flex-col justify-between space-y-4">
            
            {/* Multimodal upload */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between h-44">
              <div>
                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Upload className="h-3.5 w-3.5 text-indigo-400" />
                  图像识别录入
                </p>
              </div>

              <div className="flex gap-2 my-1">
                {visionPresets.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => selectVisionPreset(p)}
                    className="flex-1 flex items-center gap-1.5 p-1 bg-slate-900 rounded-lg border border-slate-800 hover:border-slate-700 transition"
                  >
                    <img src={p.image} className="w-6 h-6 rounded object-cover shrink-0" alt="" />
                    <span className="text-[9px] text-slate-300 truncate font-bold">{p.name}</span>
                  </button>
                ))}
              </div>

              {/* Upload candidate prompt and publish */}
              {visionImage && (
                <div className="flex items-center justify-between p-1.5 bg-slate-900 rounded-xl border border-slate-850">
                  <div className="flex items-center gap-2">
                    <img src={visionImage} className="w-5 h-5 rounded object-cover" alt="" />
                    {visionStatus === 'analyzing' ? (
                      <span className="text-[8px] text-indigo-400 animate-pulse">分析中...</span>
                    ) : (
                      <span className="text-[8px] text-emerald-400 font-bold truncate max-w-[80px]">{visionCandidate?.title}</span>
                    )}
                  </div>
                  {visionStatus === 'ready' && (
                    <button
                      type="button"
                      onClick={publishVisionDraft}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[8px] px-2 py-0.5 rounded"
                    >
                      录入上线
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Micro coordination grid */}
            <div className="bg-slate-950/80 border border-slate-800 p-4 rounded-2xl flex flex-col justify-between h-44">
              <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center gap-1">
                <Layers className="h-3 w-3 text-indigo-400" />
                群智网格
              </p>

              <div className="grid grid-cols-2 gap-1.5 text-[8px]">
                <div className="p-1.5 bg-slate-900 rounded-lg border border-slate-850 flex items-center justify-between">
                  <span className="text-slate-300">主调度脑</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${agentStates.orchestrator === 'RUN' ? 'bg-amber-500' : 'bg-emerald-500'}`}></span>
                </div>
                <div className="p-1.5 bg-slate-900 rounded-lg border border-slate-850 flex items-center justify-between">
                  <span className="text-slate-300">商品管家</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${agentStates.product === 'RUN' ? 'bg-indigo-400 animate-ping' : 'bg-slate-700'}`}></span>
                </div>
                <div className="p-1.5 bg-slate-900 rounded-lg border border-slate-850 flex items-center justify-between">
                  <span className="text-slate-300">营销精算</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${agentStates.marketing === 'RUN' ? 'bg-pink-400 animate-ping' : 'bg-slate-700'}`}></span>
                </div>
                <div className="p-1.5 bg-slate-900 rounded-lg border border-slate-850 flex items-center justify-between">
                  <span className="text-slate-300">财务审计</span>
                  <span className={`h-1.5 w-1.5 rounded-full ${agentStates.analytics === 'RUN' ? 'bg-amber-400 animate-ping' : 'bg-slate-700'}`}></span>
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* Stats KPI Widgets (all `<= 8` character title labels) */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[9px] font-bold text-slate-500 uppercase">今日销额</p>
            <h3 className="text-lg font-black text-slate-100">¥{todaySales.toLocaleString()}</h3>
          </div>
          <div className="h-8 w-8 rounded-lg bg-orange-950/20 text-orange-400 flex items-center justify-center">
            <DollarSign className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[9px] font-bold text-slate-500 uppercase">当前访客</p>
            <h3 className="text-lg font-black text-slate-100">{onlineVisitors}人</h3>
          </div>
          <div className="h-8 w-8 rounded-lg bg-emerald-950/20 text-emerald-400 flex items-center justify-center">
            <Users className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[9px] font-bold text-slate-500 uppercase">商品种类</p>
            <h3 className="text-lg font-black text-slate-100">{products.length}种</h3>
          </div>
          <div className="h-8 w-8 rounded-lg bg-blue-950/20 text-blue-400 flex items-center justify-center">
            <BarChart2 className="h-4 w-4" />
          </div>
        </div>

        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[9px] font-bold text-slate-500 uppercase">均单支付</p>
            <h3 className="text-lg font-black text-slate-100">¥{averageOrderValue}</h3>
          </div>
          <div className="h-8 w-8 rounded-lg bg-indigo-950/20 text-indigo-400 flex items-center justify-center">
            <Percent className="h-4 w-4" />
          </div>
        </div>

      </div>

      {/* Memory & Alerts block columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Memory elements */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800">
            <div className="flex justify-between items-center mb-3">
              <span className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
                <Database className="h-3.5 w-3.5 text-indigo-400" />
                系统内存变量
              </span>
              <span className="text-[8px] bg-slate-950 px-2 py-0.5 rounded text-slate-500">已对齐</span>
            </div>

            <div className="grid grid-cols-3 gap-3 text-[11px]">
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                <p className="text-[8px] text-slate-500">授权会话</p>
                <p className="font-bold text-slate-300">Elena</p>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                <p className="text-[8px] text-slate-500">活跃折扣</p>
                <p className="font-bold text-rose-400">{discounts.length}个</p>
              </div>
              <div className="p-2.5 bg-slate-950 rounded-xl border border-slate-850">
                <p className="text-[8px] text-slate-500">低库存数</p>
                <p className="font-bold text-emerald-400">{lowStockItems.length}个</p>
              </div>
            </div>

            {/* Quick Pricing monitor screen lines */}
            <div className="mt-4 space-y-2">
              <p className="text-[8px] font-bold text-slate-500 uppercase">商品零售价格监控</p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-[10px]">
                {products.slice(0, 4).map(p => (
                  <div key={p.id} className="p-1.5 bg-slate-950 rounded-lg border border-slate-850 flex justify-between items-center">
                    <span className="text-slate-400 truncate max-w-[60px]">{p.title}</span>
                    <span className="font-bold text-slate-200">¥{p.price}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Warning alerts lists Column */}
        <div className="bg-slate-900 p-4 rounded-2xl border border-slate-800 space-y-3">
          <p className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1">
            <AlertCircle className="h-3.5 w-3.5 text-orange-400" />
            待处理工作
          </p>

          <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1 style-scrollbar">
            {pendingOrders.map(o => (
              <div key={o.id} className="p-2 bg-slate-950 border border-slate-850 rounded-lg flex justify-between items-center text-[10px]">
                <div>
                  <p className="font-bold text-slate-300">{o.customerName}</p>
                  <p className="text-[8px] text-slate-500">¥{o.total}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    shipOrder(o.id, `SF-${Math.floor(Math.random() * 900000 + 100000)}`);
                    addAuditLog(`发货单-${o.id}`, '履约', 'success');
                  }}
                  className="bg-indigo-600/20 text-indigo-400 hover:bg-indigo-600 hover:text-white px-2 py-1 rounded text-[9px] font-bold transition shrink-0"
                >
                  发货
                </button>
              </div>
            ))}

            {pendingOrders.length === 0 && (
              <p className="text-[10px] text-slate-500 text-center py-4">主流程无阻断</p>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
