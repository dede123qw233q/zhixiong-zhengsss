import React, { useState, useEffect } from 'react';
import { useAppState } from '../context/AppContext';
import { 
  Play, Plus, Trash2, Settings, ListFilter, Cpu, Mail, Tag, AlertTriangle, 
  CheckCircle, PlusCircle, Sparkles, Activity, FileJson, ToggleLeft, ToggleRight,
  Shield, Check, ArrowRight, HelpCircle
} from 'lucide-react';
import { Customer, Order, Product, Discount } from '../types';

export interface FlowRule {
  id: string;
  name: string;
  description: string;
  trigger: 'ORDER_CREATED' | 'STOCK_LOW' | 'CUSTOMER_SIGNUP';
  conditionType: 'price_greater' | 'stock_under' | 'country_eq' | 'always';
  conditionValue: string;
  actionType: 'TAG_CUSTOMER' | 'NOTIFY_STAFF' | 'SEND_NOTIFICATION_MAIL' | 'GENERATE_COUPON';
  actionParams: string;
  isActive: boolean;
  totalRuns: number;
}

export const FlowAutomationCenter: React.FC = () => {
  const { 
    customers, setCustomers, 
    products, setProducts, 
    orders, setOrders, 
    discounts, setDiscounts,
    addAuditLog 
  } = useAppState();

  const [activeTab, setActiveTab] = useState<'LIST' | 'CREATE'>('LIST');

  // Prefilled Flow Rules
  const [flows, setFlows] = useState<FlowRule[]>(() => {
    const saved = localStorage.getItem('shopify_flow_rules');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'flow_v_1',
        name: '👑 大额订单客户自动升级 VIP 标签',
        description: '当顾客单笔支付订单金额超过 ¥2,000 时，系统全自动为该客户打上 [VIP特权阶层] 标签，助力高客单精准运营。',
        trigger: 'ORDER_CREATED',
        conditionType: 'price_greater',
        conditionValue: '2000',
        actionType: 'TAG_CUSTOMER',
        actionParams: 'VIP特权阶层',
        isActive: true,
        totalRuns: 28
      },
      {
        id: 'flow_v_2',
        name: '🚨 紧急警戒水位安全库存自动报警',
        description: '当任何核心在售商品的总库存低于 5 件时，防断仓网关自动被熔断，发起内部虚拟采购日志并发出补货警告。',
        trigger: 'STOCK_LOW',
        conditionType: 'stock_under',
        conditionValue: '5',
        actionType: 'NOTIFY_STAFF',
        actionParams: '🚨【库存警戒】核心SKU即将售罄，请迅速开展供应链调拔！',
        isActive: true,
        totalRuns: 142
      },
      {
        id: 'flow_v_3',
        name: '✉️ 海外新客首注全自动派发折扣码',
        description: '对注册国家为北美 (United States 及 Canada) 的新用户，无缝通过 SMTP 智能邮件外发专属首扣码，转化弃购。',
        trigger: 'CUSTOMER_SIGNUP',
        conditionType: 'country_eq',
        conditionValue: 'United States',
        actionType: 'GENERATE_COUPON',
        actionParams: 'WELCOME_US',
        isActive: true,
        totalRuns: 59
      }
    ];
  });

  // State log stream inside Flow center
  const [executionLogs, setExecutionLogs] = useState<{
    id: string;
    flowName: string;
    timestamp: string;
    status: 'success' | 'failed';
    traceSteps: string[];
  }[]>([
    {
      id: 'log_f_1',
      flowName: '👑 大额订单客户自动升级 VIP 标签',
      timestamp: '2026-06-16 09:30:12',
      status: 'success',
      traceSteps: [
        '⚡ [09:30:12] Webhook 触发器触发事件: ORDER_CREATED (订单创建)',
        '🔍 [09:30:12] 校验条件: 订单实付额 ¥3,200 >= 阈值 ¥2,000 (测试通过)',
        '🚀 [09:30:13] 调用 CRM API 查询客户 Elena Vance (ID: c1) 档案',
        '✅ [09:30:13] 增加用户标签 "VIP特权阶层"，已无感写入系统底层'
      ]
    },
    {
      id: 'log_f_2',
      flowName: '🚨 紧急警戒水位安全库存自动报警',
      timestamp: '2026-06-16 08:12:45',
      status: 'success',
      traceSteps: [
        '⚡ [08:12:45] 传感器触发器: STOCK_LOW (商品库存发生变动)',
        '🔍 [08:12:45] 校验条件: [Ergonomic Mesh Chair S3] 库存数 (4) <= 阈值 (5) (判断激活)',
        '🚀 [08:12:46] 调用 ERP 调度网关分派工作流推送',
        '✅ [08:12:46] 成功向超级管理员发出控制台告警并增加核心日志: "核心SKU即将售罄..."'
      ]
    }
  ]);

  // Sync flow rules to local storage
  useEffect(() => {
    localStorage.setItem('shopify_flow_rules', JSON.stringify(flows));
  }, [flows]);

  // --- Workflow builder Form State ---
  const [newFlowName, setNewFlowName] = useState('');
  const [newFlowDesc, setNewFlowDesc] = useState('');
  const [newTrigger, setNewTrigger] = useState<'ORDER_CREATED' | 'STOCK_LOW' | 'CUSTOMER_SIGNUP'>('ORDER_CREATED');
  const [newCondType, setNewCondType] = useState<'price_greater' | 'stock_under' | 'country_eq' | 'always'>('price_greater');
  const [newCondValue, setNewCondValue] = useState('');
  const [newActionType, setNewActionType] = useState<'TAG_CUSTOMER' | 'NOTIFY_STAFF' | 'SEND_NOTIFICATION_MAIL' | 'GENERATE_COUPON'>('TAG_CUSTOMER');
  const [newActionParams, setNewActionParams] = useState('');

  // Simulation run states
  const [simulatingRuleId, setSimulatingRuleId] = useState<string | null>(null);
  const [simulatedStepper, setSimulatedStepper] = useState<string[]>([]);
  const [simSuccess, setSimSuccess] = useState(false);

  const handleCreateRule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFlowName.trim()) return;

    const rule: FlowRule = {
      id: `flow_${Date.now()}`,
      name: newFlowName,
      description: newFlowDesc || '商户自定义星联高级自动化规则网络。',
      trigger: newTrigger,
      conditionType: newCondType,
      conditionValue: newCondValue || '0',
      actionType: newActionType,
      actionParams: newActionParams || 'DEFAULT',
      isActive: true,
      totalRuns: 0
    };

    setFlows(prev => [rule, ...prev]);
    addAuditLog(`创建 Shopify Flow 自动化工作流: ${rule.name}`, 'Flow 引擎', 'success');
    
    // Clear Form
    setNewFlowName('');
    setNewFlowDesc('');
    setNewTrigger('ORDER_CREATED');
    setNewCondType('price_greater');
    setNewCondValue('');
    setNewActionType('TAG_CUSTOMER');
    setNewActionParams('');
    setActiveTab('LIST');
  };

  const handleToggleRule = (id: string) => {
    setFlows(prev => prev.map(f => {
      if (f.id === id) {
        const nextActive = !f.isActive;
        addAuditLog(`工作流 [${f.name}] 状态切换为: ${nextActive ? '激活' : '禁用'}`, 'Flow 引擎', 'success');
        return { ...f, isActive: nextActive };
      }
      return f;
    }));
  };

  const handleDeleteRule = (id: string) => {
    const target = flows.find(f => f.id === id);
    setFlows(prev => prev.filter(f => f.id !== id));
    addAuditLog(`废弃并移除工作流: ${target?.name}`, 'Flow 引擎', 'warning');
  };

  // --- SIMULATION RUNNER (EXECUTE ACTUAL STATE MUTATIONS AND FLOW STREAMS!) ---
  const handleTriggerSimulation = (rule: FlowRule) => {
    setSimulatingRuleId(rule.id);
    setSimulatedStepper(['⏳ [Initializing] 星联 SaaS 多租户工作流沙盒引擎部署中...']);
    setSimSuccess(false);

    let progress = 0;
    const steps: string[] = [];

    const interval = setInterval(() => {
      progress += 1;
      const tStr = new Date().toTimeString().substring(0, 8);

      if (progress === 1) {
        steps.push(`⚡ [${tStr}] 激活触发器监听: \`${rule.trigger}\``);
        setSimulatedStepper([...steps]);
      } else if (progress === 2) {
        steps.push(`🔍 [${tStr}] 触发条件校验类型: \`${rule.conditionType}\` (参数值: "${rule.conditionValue}")`);
        
        let conditionMet = true;
        if (rule.trigger === 'ORDER_CREATED') {
          steps.push(`📦 [仿真数据] 模拟发生新订单付款，总金额: ¥2,850`);
          if (rule.conditionType === 'price_greater') {
            const req = parseFloat(rule.conditionValue);
            conditionMet = 2850 >= req;
            steps.push(`⚖️ [判断] 订单实付底额 ¥2,850 >= 阈值 ¥${req} ? ${conditionMet ? '✅ 触发成功' : '❌ 拦截不执行'}`);
          }
        } else if (rule.trigger === 'STOCK_LOW') {
          steps.push(`📦 [仿真数据] 模拟商品 [Minimalist Leather Sleeve] 发生大订单提货，现有库存降低至 3`);
          if (rule.conditionType === 'stock_under') {
            const req = parseFloat(rule.conditionValue);
            conditionMet = 3 <= req;
            steps.push(`⚖️ [判断] 变动后库存 3 <= 监测值 ${req} ? ${conditionMet ? '✅ 触发成功' : '❌ 拦截不执行'}`);
          }
        } else if (rule.trigger === 'CUSTOMER_SIGNUP') {
          steps.push(`📦 [仿真数据] 模拟新顾客 Sarah Connor (sarah@resistance.net) 提交注册表单，籍贯地: United States`);
          if (rule.conditionType === 'country_eq') {
            conditionMet = 'United States'.toLowerCase() === rule.conditionValue.toLowerCase();
            steps.push(`⚖️ [判断] 注册者籍地 "United States" == "${rule.conditionValue}" ? ${conditionMet ? '✅ 触发成功' : '❌ 拦截不执行'}`);
          }
        }

        if (!conditionMet) {
          steps.push(`⚠️ [中止] 沙盒条件拒绝，工作流程停止在当前级。`);
          setSimulatedStepper([...steps]);
          clearInterval(interval);
          setSimulatingRuleId(null);
          return;
        }
        setSimulatedStepper([...steps]);
      } else if (progress === 3) {
        steps.push(`🚀 [${tStr}] 规则校验通过！分发执行链: \`${rule.actionType}\``);
        
        // APPLY ACTUAL MUTATIONS ON MUTATORS TO TRACE BACK COMPLETE PATHS!
        if (rule.actionType === 'TAG_CUSTOMER') {
          const defaultCustId = 'c1'; // Elena Vance
          steps.push(`👥 [实体更改] 对目标高频客户 Elena Vance (ID: ${defaultCustId}) 追加标签: [${rule.actionParams}]`);
          setCustomers(prev => prev.map(c => {
            if (c.id === defaultCustId) {
              const nextTags = Array.from(new Set([...c.tags, rule.actionParams]));
              return { ...c, tags: nextTags, isVip: true };
            }
            return c;
          }));
        } else if (rule.actionType === 'NOTIFY_STAFF') {
          steps.push(`📣 [广播审计] 成功分发系统后台推送事件至通知总线，参数: "${rule.actionParams}"`);
        } else if (rule.actionType === 'SEND_NOTIFICATION_MAIL') {
          steps.push(`📨 [虚拟邮件] 通过 SendGrid SMTP 网关将系统响应推往: elena.vance@blackmesa.org`);
          steps.push(`📝 主题: "您的店铺已自动触发行走方案!"`);
        } else if (rule.actionType === 'GENERATE_COUPON') {
          steps.push(`🏷️ [实体更改] 规则触发生成高精营销折扣。`);
          // Actually create a voucher!
          const generatedCode = `${rule.actionParams}_${Math.floor(Math.random() * 900) + 100}`;
          steps.push(`🌟 [新券建立] 创建折扣券 \`${generatedCode}\` : 免去运费并自动锁定于新客包`);
          
          const newD: Discount = {
            id: `d_gen_${Date.now()}`,
            code: generatedCode,
            type: 'free_shipping',
            value: 0,
            minRequirement: 199,
            timesUsed: 0,
            status: 'active',
            startDate: new Date().toISOString().split('T')[0]
          };
          setDiscounts(prev => [newD, ...prev]);
        }
        setSimulatedStepper([...steps]);
      } else if (progress === 4) {
        steps.push(`🎉 [${tStr}] 工作流执行收尾，更新规则调用汇总。`);
        setFlows(prev => prev.map(f => {
          if (f.id === rule.id) {
            return { ...f, totalRuns: f.totalRuns + 1 };
          }
          return f;
        }));

        setSimSuccess(true);
        setSimulatedStepper([...steps]);

        // Add to historical runs of flow center
        const newExLog = {
          id: `log_f_sim_${Date.now()}`,
          flowName: rule.name,
          timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
          status: 'success' as const,
          traceSteps: [...steps]
        };
        setExecutionLogs(prev => [newExLog, ...prev]);
        addAuditLog(`【仿真成功】Flow自动化触发成功: ${rule.name}`, 'Flow 自动化', 'success');

        clearInterval(interval);
        setTimeout(() => setSimulatingRuleId(null), 2500);
      }
    }, 1100);
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto p-4 md:p-6 text-slate-200">
      
      {/* Dynamic Summary Stats Widget */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl relative overflow-hidden">
          <div className="absolute right-3 top-3 h-10 w-10 text-indigo-500/10 shrink-0">
            <Cpu className="h-full w-full" />
          </div>
          <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">星联 AI Rule Engine</p>
          <h3 className="text-xl font-extrabold text-slate-100 mt-1">{flows.length} 条可用规则</h3>
          <p className="text-[9px] text-slate-500 mt-2">支持 Trigger-Condition-Action 完整闭环设计</p>
        </div>

        <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl relative overflow-hidden">
          <div className="absolute right-3 top-3 h-10 w-10 text-emerald-500/10 shrink-0">
            <CheckCircle className="h-full w-full" />
          </div>
          <p className="text-[10px] text-emerald-450 font-bold uppercase tracking-wider">自动化已节省工时</p>
          <h3 className="text-xl font-extrabold text-emerald-400 mt-1">314 小时</h3>
          <p className="text-[9px] text-slate-500 mt-2">基于平均每次执行人工审核节省 3.5 分钟估算</p>
        </div>

        <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl relative overflow-hidden">
          <div className="absolute right-3 top-3 h-10 w-10 text-indigo-500/10 shrink-0">
            <Activity className="h-full w-full" />
          </div>
          <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">累计自动化总流转</p>
          <h3 className="text-xl font-extrabold text-indigo-400 mt-1">
            {flows.reduce((sum, f) => sum + f.totalRuns, 0)} 次 firing
          </h3>
          <p className="text-[9px] text-slate-500 mt-2">实机无损操作命中系统实体</p>
        </div>

        <div className="bg-slate-900 border border-slate-850 p-4 rounded-2xl relative overflow-hidden">
          <div className="absolute right-3 top-3 h-10 w-10 text-amber-500/10 shrink-0">
            <Shield className="h-full w-full" />
          </div>
          <p className="text-[10px] text-slate-455 font-bold uppercase tracking-wider">容灾及熔断系数</p>
          <h3 className="text-xl font-extrabold text-amber-400 mt-1">100.0%</h3>
          <p className="text-[9px] text-slate-500 mt-2">多节点安全沙盒部署，容灾级别 Tier-4</p>
        </div>
      </div>

      {/* Main interactive Tab controller */}
      <div className="flex bg-slate-900 p-1 border border-slate-800 rounded-xl max-w-xs font-bold text-[10.5px]">
        <button 
          type="button"
          onClick={() => setActiveTab('LIST')}
          className={`flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer ${activeTab === 'LIST' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
        >
          ⚙️ 现有自动化规则
        </button>
        <button 
          type="button"
          onClick={() => setActiveTab('CREATE')}
          className={`flex-1 py-1.5 rounded-lg transition-all text-center cursor-pointer ${activeTab === 'CREATE' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}
        >
          <Plus className="h-3.5 w-3.5 inline-block mr-1" />
          <span>全新规则自定义</span>
        </button>
      </div>

      {activeTab === 'LIST' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Workflows lists column */}
          <div className="lg:col-span-2 space-y-4">
            {flows.map((f) => (
              <div 
                key={f.id} 
                className={`p-5 bg-slate-900 rounded-3xl border transition-all ${
                  f.isActive ? 'border-slate-850 hover:border-slate-800' : 'border-slate-900/60 opacity-60'
                }`}
              >
                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[10px] bg-indigo-950 text-indigo-400 border border-indigo-900/65 px-2 py-0.5 rounded-md font-mono font-bold uppercase">
                        {f.trigger}
                      </span>
                      <ArrowRight className="h-3 w-3 text-slate-500" />
                      <span className="text-[10px] bg-emerald-955 text-emerald-400 border border-emerald-900/65 px-2 py-0.5 rounded-md font-mono font-bold uppercase">
                        {f.actionType}
                      </span>
                    </div>
                    <h4 className="text-xs font-black text-slate-100 uppercase tracking-wider pt-1.5">{f.name}</h4>
                    <p className="text-[9.5px] text-slate-400 leading-relaxed pt-0.5">{f.description}</p>
                  </div>

                  {/* Flow rule controller toggle */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button 
                      type="button"
                      onClick={() => handleToggleRule(f.id)}
                      className="text-slate-400 hover:text-white transition cursor-pointer"
                      title={f.isActive ? "点按停用此流" : "点按激活此流"}
                    >
                      {f.isActive ? (
                        <ToggleRight className="h-7 w-7 text-emerald-400" />
                      ) : (
                        <ToggleLeft className="h-7 w-7 text-slate-600" />
                      )}
                    </button>
                    
                    <button 
                      type="button"
                      onClick={() => handleDeleteRule(f.id)}
                      className="p-1 text-slate-605 hover:text-rose-455 transition rounded hover:bg-slate-800 cursor-pointer"
                      title="废除自动化删除模板"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Automation trigger details specs card */}
                <div className="bg-slate-950/80 p-3 rounded-xl border border-slate-850 mt-4 text-[9.5px] font-mono grid grid-cols-2 md:grid-cols-3 gap-3.5 text-slate-405">
                  <div>
                    <span className="block text-slate-500 text-[8px] uppercase font-bold text-slate-500">2. 判断条件 (IF)</span>
                    <p className="text-slate-300 font-bold overflow-hidden truncate">
                      {f.conditionType === 'price_greater' && `订单总额 >= ¥${f.conditionValue}`}
                      {f.conditionType === 'stock_under' && `核心商品库存 <= ${f.conditionValue} 件`}
                      {f.conditionType === 'country_eq' && `注册籍地 == "${f.conditionValue}"`}
                      {f.conditionType === 'always' && '始终拦截满足条件推送'}
                    </p>
                  </div>
                  <div>
                    <span className="block text-slate-500 text-[8px] uppercase font-bold text-slate-500">3. 执行行动 (DO)</span>
                    <p className="text-indigo-400 font-bold overflow-hidden truncate">
                      {f.actionType === 'TAG_CUSTOMER' && `打标签: [${f.actionParams}]`}
                      {f.actionType === 'NOTIFY_STAFF' && '发出系统通知'}
                      {f.actionType === 'SEND_NOTIFICATION_MAIL' && '触发 SMTP 邮件推送'}
                      {f.actionType === 'GENERATE_COUPON' && `发新客券: [${f.actionParams}]`}
                    </p>
                  </div>
                  <div className="col-span-2 md:col-span-1 border-t md:border-t-0 md:border-l border-slate-800 pl-0 md:pl-3 mr-2 text-right md:text-left flex md:block justify-between items-center shrink-0">
                    <div>
                      <span className="block text-slate-505 text-[8.5px] uppercase font-bold text-slate-500">已部署累计点火 (STATS)</span>
                      <p className="text-emerald-400 font-extrabold text-[10.5px]">{f.totalRuns} 轮触发</p>
                    </div>

                    <button 
                      type="button"
                      disabled={simulatingRuleId !== null || !f.isActive}
                      onClick={() => handleTriggerSimulation(f)}
                      className={`mt-1 py-0.8 px-2 rounded font-bold text-[8.5px] flex items-center justify-center gap-1 cursor-pointer transition ${
                        !f.isActive 
                          ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                          : simulatingRuleId === f.id
                          ? 'bg-amber-600 text-white animate-pulse'
                          : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                      }`}
                    >
                      <Play className="h-2 w-2" />
                      <span>{simulatingRuleId === f.id ? '仿真点火中...' : '现场仿真测试'}</span>
                    </button>
                  </div>
                </div>

                {/* Simulate stepping window when actively simulating this rule */}
                {simulatingRuleId === f.id && (
                  <div className="mt-4 p-4 bg-slate-950 border border-indigo-700/50 rounded-2xl space-y-2 text-[9.5px] font-mono shadow-inner">
                    <p className="font-extrabold text-slate-200 border-b border-slate-850 pb-1.5 flex justify-between items-center">
                      <span className="flex items-center gap-1.5">
                        <Cpu className="h-3.5 w-3.5 text-indigo-400 animate-spin" />
                        <span>星联 SAAS FLOW 点火沙盘控制台</span>
                      </span>
                      <span className="text-[8px] bg-indigo-900 px-1.5 py-0.2 rounded uppercase">REAL-TIME</span>
                    </p>

                    <div className="space-y-1 py-1 max-h-48 overflow-y-auto style-scrollbar">
                      {simulatedStepper.map((step, idx) => (
                        <p key={idx} className="text-slate-300 leading-relaxed sm:flex sm:justify-start">
                          <span className={`${step.includes('✅') ? 'text-emerald-400 font-bold' : step.includes('❌') ? 'text-rose-500' : 'text-slate-450'}`}>{step}</span>
                        </p>
                      ))}
                    </div>

                    {simSuccess && (
                      <p className="bg-emerald-950/20 border border-emerald-900 text-emerald-450 p-2 rounded-xl font-bold flex items-center gap-1.5 text-[9px] animate-pulse">
                        <Check className="h-3.5 w-3.5 bg-emerald-500 text-slate-950 rounded-full p-0.5" />
                        <span>沙盘点火测试安全完成，状态变动已全链生效！可以前往对应板块(如“客户中心”或“折扣”)查阅！</span>
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Historical rule run logs */}
          <div className="space-y-4">
            <div className="bg-slate-900 border border-slate-850 p-5 rounded-3xl space-y-4">
              <div className="border-b border-slate-800 pb-3 flex justify-between items-center flex-nowrap">
                <div className="space-y-0.5">
                  <h4 className="font-extrabold text-slate-100 text-xs">点火实况与规则命中链线</h4>
                  <p className="text-[8px] text-slate-500 font-mono">FLOW TRIGGER HIT HISTORY FEED</p>
                </div>
                <span className="text-[8px] bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 px-1.5 py-0.2 rounded font-mono">Live</span>
              </div>

              <div className="space-y-3 max-h-[460px] overflow-y-auto style-scrollbar text-[9.5px]">
                {executionLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-slate-950 border border-slate-850 rounded-2xl space-y-2 font-mono">
                    <div className="flex justify-between items-center">
                      <span className="font-extrabold text-slate-205 block max-w-[150px] truncate">{log.flowName}</span>
                      <span className="text-[7.5px] text-slate-500 shrink-0">{log.timestamp.substring(11)}</span>
                    </div>

                    <div className="border-t border-slate-900 pt-2 space-y-1 text-slate-500 text-[8.5px]">
                      {log.traceSteps.slice(-2).map((step, sIdx) => (
                        <p key={sIdx} className="truncate">
                          {step}
                        </p>
                      ))}
                    </div>

                    <div className="text-[8px] flex justify-between items-center text-slate-550 border-t border-slate-900/60 pt-1.5 text-slate-500">
                      <span>状态: <span className="text-emerald-450 font-bold">SUCCESS</span></span>
                      <span>耗时: ~1.2s</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* General instruction card */}
            <div className="bg-gradient-to-br from-indigo-950/20 to-slate-900 border border-slate-850 p-5 rounded-3xl space-y-3">
              <h4 className="font-extrabold text-slate-200 text-xs flex items-center gap-1.5">
                <HelpCircle className="h-4 w-4 text-indigo-400" />
                <span>Shopify Flow 架构科普</span>
              </h4>
              <p className="text-[9px] text-slate-400 leading-relaxed">
                星联自动化 Flow 引擎使用<strong>订阅式触发侦听（Webhook Hooks）</strong>。当商城发生任意实物订单、客户注册和存货警报时，系统将不经过人工处理，自动计算条件（Condition）并发出针对性的动作（Actions）。
              </p>
              <ul className="text-[8.5px] text-slate-500 space-y-1 font-mono list-disc pl-4 leading-normal">
                <li>支持向 CRM 添加高转化特权 tags</li>
                <li>自动根据海外物理分区，外发 SMTP 营销码</li>
                <li>配合 Slack、SMS 提供无延迟断仓告警推送</li>
              </ul>
            </div>
          </div>

        </div>
      )}

      {activeTab === 'CREATE' && (
        <div className="bg-slate-900 border border-slate-850 p-6 rounded-3xl max-w-3xl mx-auto space-y-6">
          <div className="border-b border-slate-800 pb-3">
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-widest flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-indigo-500" />
              <span>定制星联高级智能自动化流程规则</span>
            </h3>
            <p className="text-[9px] text-slate-400 mt-1">完全无需编程，遵循 Trigger-Condition-Action 对齐现代高规模 ERP 所需</p>
          </div>

          <form onSubmit={handleCreateRule} className="space-y-4 text-[11px] font-bold">
            
            {/* Rule metadata */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-slate-400 block text-[9.5px] font-black uppercase">1. 工作流可读名称 *</label>
                <input 
                  type="text" 
                  required
                  value={newFlowName}
                  onChange={e => setNewFlowName(e.target.value)}
                  placeholder="例：大客专属黑卡消费提示并推送"
                  className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-slate-400 block text-[9.5px] font-black uppercase">流程描述及目的</label>
                <input 
                  type="text" 
                  value={newFlowDesc}
                  onChange={e => setNewFlowDesc(e.target.value)}
                  placeholder="可在此记录此自动逻辑对业务能产生何种关键闭环作用..."
                  className="w-full p-2.5 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            {/* Stepper Logic block builder */}
            <div className="p-4 bg-slate-950 rounded-3xl border border-slate-850 space-y-4">
              
              {/* Steps 1: Trigger selection */}
              <div className="space-y-2">
                <span className="inline-block bg-indigo-950 text-indigo-400 text-[8px] font-black font-mono uppercase px-1.5 py-0.2 rounded-md">
                  TRIGGER「当发生以下关键事件时 (WHEN)」
                </span>
                
                <select 
                  value={newTrigger}
                  onChange={e => {
                    const trig = e.target.value as any;
                    setNewTrigger(trig);
                    // Match default condition suggestion
                    if (trig === 'ORDER_CREATED') setNewCondType('price_greater');
                    else if (trig === 'STOCK_LOW') setNewCondType('stock_under');
                    else if (trig === 'CUSTOMER_SIGNUP') setNewCondType('country_eq');
                  }}
                  className="w-full p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500"
                >
                  <option value="ORDER_CREATED">🛍️ 新付款订单建立 (ORDER_CREATED)</option>
                  <option value="STOCK_LOW">🚨 任何商品发生低存货警报 (STOCK_LOW)</option>
                  <option value="CUSTOMER_SIGNUP">👥 新顾客首注个人资料成功 (CUSTOMER_SIGNUP)</option>
                </select>
              </div>

              {/* Steps 2: Condition builder */}
              <div className="space-y-2 border-t border-slate-900 pt-3">
                <span className="inline-block bg-indigo-950 text-indigo-400 text-[8px] font-black font-mono uppercase px-1.5 py-0.2 rounded-md">
                  CONDITION「如果系统校验满足此特定条件（IF）」
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <select 
                    value={newCondType}
                    onChange={e => setNewCondType(e.target.value as any)}
                    className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    {newTrigger === 'ORDER_CREATED' && (
                      <option value="price_greater">订单实付总额 大于等于 (¥)</option>
                    )}
                    {newTrigger === 'STOCK_LOW' && (
                      <option value="stock_under">实体SKU现有存货 低于等于 (件)</option>
                    )}
                    {newTrigger === 'CUSTOMER_SIGNUP' && (
                      <option value="country_eq">首注顾客物理国家 等于 (严格文本对齐)</option>
                    )}
                    <option value="always">无条件匹配 (始终执行后端)</option>
                  </select>

                  <input 
                    type="text"
                    required={newCondType !== 'always'}
                    disabled={newCondType === 'always'}
                    value={newCondValue}
                    onChange={e => setNewCondValue(e.target.value)}
                    placeholder={
                      newCondType === 'price_greater' ? '填写判断金额，例如：1500' :
                      newCondType === 'stock_under' ? '填写警戒存货量，例如：5' :
                      newCondType === 'country_eq' ? '填写国家，如：United States' : '无条件不需填写'
                    }
                    className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

              {/* Steps 3: Action parameters selection */}
              <div className="space-y-2 border-t border-slate-900 pt-3">
                <span className="inline-block bg-indigo-950 text-indigo-400 text-[8px] font-black font-mono uppercase px-1.5 py-0.2 rounded-md">
                  ACTION「那么立即调度执行以下流程命令（THEN）」
                </span>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <select 
                    value={newActionType}
                    onChange={e => {
                      const act = e.target.value as any;
                      setNewActionType(act);
                      // Suggest params
                      if (act === 'TAG_CUSTOMER') setNewActionParams('VIP金牌客户');
                      else if (act === 'NOTIFY_STAFF') setNewActionParams('🚨【流控警告】');
                      else if (act === 'GENERATE_COUPON') setNewActionParams('VOUCHER_AUTO');
                      else setNewActionParams('smtp.mail.notify');
                    }}
                    className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500 font-mono"
                  >
                    <option value="TAG_CUSTOMER">🏷️ 为该顾客更新 CRM 标签 (TAG_CUSTOMER)</option>
                    <option value="NOTIFY_STAFF">📣 发送通知至系统控制大局审计中心 (NOTIFY_STAFF)</option>
                    <option value="SEND_NOTIFICATION_MAIL">📨 触发 SMTP 外发新客感谢函邮件 (SEND_MAIL)</option>
                    <option value="GENERATE_COUPON">💡 自动生成一期临时买免运专用券 (CREATE_COUPON)</option>
                  </select>

                  <input 
                    type="text"
                    required
                    value={newActionParams}
                    onChange={e => setNewActionParams(e.target.value)}
                    placeholder={
                      newActionType === 'TAG_CUSTOMER' ? '填写标签名，例如：黑卡V10' :
                      newActionType === 'NOTIFY_STAFF' ? '填写警告消息文本内容' :
                      newActionType === 'GENERATE_COUPON' ? '优惠券标识，如: NEWBIE_FREE' : '收发器网关或邮箱参数'
                    }
                    className="p-2.5 bg-slate-900 border border-slate-800 rounded-xl text-slate-200 text-[10px] focus:outline-none focus:border-indigo-500 font-mono"
                  />
                </div>
              </div>

            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button 
                type="button"
                onClick={() => setActiveTab('LIST')}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-750 rounded-xl text-slate-400 text-[10.5px] cursor-pointer"
              >
                取消
              </button>
              
              <button 
                type="submit"
                id="btn-confirm-save-flow"
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-[10.5px] flex items-center gap-1 cursor-pointer font-extrabold"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>部署保存规则并激活侦听</span>
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
};
