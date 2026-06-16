import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { DeveloperApp } from '../types';
import { 
  Code, Key, Radio, Layers, ShieldAlert, Sparkles, AlertTriangle, 
  Check, RefreshCw, Send, Play, Terminal, BookOpen, Download
} from 'lucide-react';

export const DeveloperCenter: React.FC = () => {
  const { 
    developerApps, 
    createDeveloperApp, 
    webhookLogs, 
    triggerWebhookSimulation,
    developerLogs,
    addAuditLog,
    orders
  } = useAppState();

  const [activeSubTab, setActiveSubTab] = useState<'apps' | 'webhooks' | 'oauth' | 'sdk'>('apps');

  // Create client form
  const [appName, setAppName] = useState('');
  const [appDesc, setAppDesc] = useState('');
  const [appWebhookUrl, setAppWebhookUrl] = useState('');
  const [appScopes, setAppScopes] = useState<string[]>(['orders:read', 'products:read']);
  
  // Environment Mode State
  const [envMode, setEnvMode] = useState<'sandbox' | 'live'>('sandbox');

  // Webhook Simulator states
  const [selectedAppId, setSelectedAppId] = useState('');
  const [webhookEvent, setWebhookEvent] = useState('order.created');

  // OAuth Simulator states
  const [oauthStep, setOauthStep] = useState<number>(0);
  const [oauthResultToken, setOauthResultToken] = useState<string | null>(null);
  const [isAuthorizing, setIsAuthorizing] = useState(false);

  const handleCreateApp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!appName) return;
    createDeveloperApp({
      name: appName,
      description: appDesc || '自主开发的 ERP 供应链连接网关',
      webhookUrl: appWebhookUrl || 'https://api.merchant-corp.com/v1/webhook',
      appStatus: envMode,
      logo: '🛠️',
      scopes: appScopes
    });
    setAppName('');
    setAppDesc('');
    setAppWebhookUrl('');
    addAuditLog(`创建自研客户端: ${appName}`, '开发者中心', 'success');
  };

  const handleTriggerWebhook = () => {
    if (!selectedAppId) return;
    const latestOrder = orders[0] || { id: 'o_simulated', total: 699, customerName: '测试买盘' };
    const payload = {
      event: webhookEvent,
      timestamp: new Date().toISOString(),
      triggeredBy: 'Sandbox Automation Hub',
      gatewayVersion: 'V2.8.1-SOC',
      data: {
        order_refer: latestOrder.id,
        sales_net: latestOrder.total,
        currency: 'CNY',
        checksum: Math.random().toString(36).substring(2, 10).toUpperCase()
      }
    };
    triggerWebhookSimulation(selectedAppId, webhookEvent, payload);
    addAuditLog(`向第三方推送事件 [${webhookEvent}] 成功`, 'Webhooks 事件分发', 'success');
  };

  const triggerOAuthFlow = () => {
    setIsAuthorizing(true);
    setOauthStep(1);
    setOauthResultToken(null);
    
    setTimeout(() => {
      setOauthStep(2);
      setTimeout(() => {
        setOauthStep(3);
        setOauthResultToken(`at_live_${Math.random().toString(36).substring(2, 15)}_${Math.random().toString(36).substring(2, 15)}`);
        setIsAuthorizing(false);
        addAuditLog(`OAuth2.0 沙箱沙盘联调握手通过`, '开发者鉴权', 'success');
      }, 700);
    }, 500);
  };

  const toggleScope = (scope: string) => {
    if (appScopes.includes(scope)) {
      setAppScopes(prev => prev.filter(s => s !== scope));
    } else {
      setAppScopes(prev => [...prev, scope]);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            开发者中心
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            定义 API 凭证、安全对接回调 Webhooks、模拟 OAuth2.0 握手流转
          </p>
        </div>

        {/* Sub tab navigation */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 font-bold text-[10px]">
          <button 
            type="button" 
            onClick={() => setActiveSubTab('apps')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeSubTab === 'apps' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            API客户端
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSubTab('webhooks')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeSubTab === 'webhooks' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Webhook
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSubTab('oauth')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeSubTab === 'oauth' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            OAuth鉴权
          </button>
          <button 
            type="button" 
            onClick={() => setActiveSubTab('sdk')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeSubTab === 'sdk' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            SDK联调
          </button>
        </div>
      </div>

      {activeSubTab === 'apps' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Creator form */}
          <div className="bg-slate-900 border border-slate-850 p-5 rounded-xl space-y-4 text-[10px]">
            <div className="flex justify-between items-center border-b border-slate-800 pb-2">
              <span className="font-extrabold text-slate-200">创建新 API 应用端点</span>
              <div className="flex bg-slate-950 rounded border border-slate-800 p-0.5">
                <button 
                  type="button"
                  onClick={() => setEnvMode('sandbox')}
                  className={`px-2 py-0.5 rounded text-[8px] font-bold ${envMode === 'sandbox' ? 'bg-indigo-600 text-white' : 'text-slate-450 hover:text-slate-200'}`}
                >
                  沙箱
                </button>
                <button 
                  type="button"
                  onClick={() => setEnvMode('live')}
                  className={`px-2 py-0.5 rounded text-[8px] font-bold ${envMode === 'live' ? 'bg-rose-600 text-white' : 'text-slate-455 hover:text-slate-200'}`}
                >
                  生产
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateApp} className="space-y-3.5">
              <div>
                <label className="block text-slate-400 mb-1">客户端应用总称*</label>
                <input 
                  type="text" 
                  required
                  value={appName}
                  onChange={e => setAppName(e.target.value)}
                  placeholder="例: 全域WMS自动化同步机"
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">功能描述文案</label>
                <input 
                  type="text" 
                  value={appDesc}
                  onChange={e => setAppDesc(e.target.value)}
                  placeholder="例: 负责同步中仓WMS发货以及自动回填快递追踪号..."
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">Webhook 发送端 (URL)</label>
                <input 
                  type="url" 
                  value={appWebhookUrl}
                  onChange={e => setAppWebhookUrl(e.target.value)}
                  placeholder="https://api.yourdomain.com/callbacks"
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 font-mono focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">勾选 API 安全权限范围 (Scopes)</label>
                <div className="grid grid-cols-2 gap-2 text-[9px]">
                  {['orders:read', 'orders:write', 'products:read', 'products:write', 'customers:read', 'finances:read'].map(scope => (
                    <button 
                      key={scope}
                      type="button"
                      onClick={() => toggleScope(scope)}
                      className={`py-1 px-1.5 border rounded text-left flex items-center justify-between font-mono ${appScopes.includes(scope) ? 'border-indigo-650 bg-indigo-950/40 text-indigo-400' : 'border-slate-850 bg-slate-950 text-slate-500'}`}
                    >
                      <span>{scope}</span>
                      {appScopes.includes(scope) && <Check className="h-3 w-3" />}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-750 text-white font-bold rounded-lg shadow"
              >
                生成安全凭据 (Client Key)
              </button>
            </form>
          </div>

          {/* Registered apps lists */}
          <div className="lg:col-span-2 space-y-4">
            <p className="font-extrabold text-[11px] text-slate-300">当前已注册的系统级别鉴权密钥</p>
            <div className="space-y-3">
              {developerApps.map(app => (
                <div key={app.id} className="bg-slate-900 border border-slate-850 rounded-xl p-4 space-y-3 hover:border-slate-700 transition text-[10px]">
                  <div className="flex justify-between items-start border-b border-slate-850 pb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl bg-slate-950 p-2 rounded-lg border border-slate-800">{app.logo}</span>
                      <div>
                        <h4 className="font-extrabold text-slate-200 text-xs">{app.name}</h4>
                        <p className="text-slate-500 text-[9px]">建立于: {new Date(app.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>
                    <span className={`text-[8px] font-bold px-2 py-0.5 rounded ${app.appStatus === 'live' ? 'bg-rose-955 text-rose-400 border border-rose-900' : 'bg-slate-950 text-indigo-450 border border-slate-800'}`}>
                      {app.appStatus === 'live' ? '生产环境 (LIVE)' : '沙箱测试 (SANDBOX)'}
                    </span>
                  </div>

                  <div className="space-y-2 text-[9px] text-slate-400 font-mono">
                    <div className="flex items-center justify-between bg-slate-950 p-1.5 rounded">
                      <span>CLIENT_ID (ApiKey):</span>
                      <span className="text-slate-200 select-all font-bold">{app.apiKey}</span>
                    </div>

                    <div className="flex items-center justify-between bg-slate-950 p-1.5 rounded">
                      <span>CLIENT_SECRET:</span>
                      <span className="text-slate-450 select-all font-bold">••••••••••••••••••••</span>
                    </div>

                    <div className="flex justify-between text-slate-500 text-[8px]">
                      <span>下发 Webhook URL: {app.webhookUrl || '未配置'}</span>
                      <span className="font-bold text-slate-400">作用域: {app.scopes.join(', ')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'webhooks' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          
          {/* Dispatch simulator control panel */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-855 space-y-4 text-[10px]">
            <p className="font-bold text-slate-200">事件总线模拟控制台 (Webhook Simulator)</p>
            <div className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1">选择接收应用目标</label>
                <select 
                  value={selectedAppId}
                  onChange={e => setSelectedAppId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
                >
                  <option value="">-- 请选择应用 --</option>
                  {developerApps.map(app => (
                    <option key={app.id} value={app.id}>{app.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">模拟事件库 (Webhook Event)</label>
                <select 
                  value={webhookEvent}
                  onChange={e => setWebhookEvent(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-250"
                >
                  <option value="order.created">order.created (新销售下单)</option>
                  <option value="order.shipped">order.shipped (包块完成出库)</option>
                  <option value="product.created">product.created (大盘发布新品)</option>
                </select>
              </div>

              <button 
                type="button" 
                onClick={handleTriggerWebhook}
                disabled={!selectedAppId}
                className="w-full py-2 bg-indigo-600 hover:bg-indigo-750 disabled:bg-slate-800 text-white font-bold rounded-lg flex items-center justify-center gap-1.5"
              >
                <Send className="h-3.5 w-3.5" /> 模拟推送调度
              </button>
            </div>
          </div>

          {/* Webhook logs dispatch status */}
          <div className="lg:col-span-2 bg-slate-950 p-5 rounded-xl border border-slate-850 h-[400px] flex flex-col justify-between">
            <div className="pb-3 border-b border-slate-850 flex justify-between items-center text-[10px]">
              <span className="font-bold text-slate-200">沙箱事件分发日志流水 (50条上限)</span>
              <span className="text-[9px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded">监听中</span>
            </div>

            <div className="flex-1 overflow-y-auto style-scrollbar text-[10px] space-y-3 my-3">
              {webhookLogs.map(log => (
                <div key={log.id} className="p-3 bg-slate-900 rounded-lg border border-slate-850 space-y-2 font-mono">
                  <div className="flex justify-between text-[9px] items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-emerald-400 bg-emerald-950/40 border border-emerald-900 px-1 py-0.2 rounded font-bold font-mono">
                        {log.responseCode} OK
                      </span>
                      <span className="text-slate-305 font-bold text-indigo-400">{log.event}</span>
                    </div>
                    <span className="text-slate-500">{log.timestamp}</span>
                  </div>

                  <div className="grid grid-cols-2 text-[8px] text-slate-500">
                    <span className="truncate">分发网关:{log.url}</span>
                    <span className="text-right truncate">单证哈希:{log.id}</span>
                  </div>

                  <pre className="p-2 bg-slate-955 rounded text-[8px] text-slate-400 overflow-x-auto whitespace-pre-wrap leading-relaxed truncate">
                    {log.payload}
                  </pre>
                </div>
              ))}

              {webhookLogs.length === 0 && (
                <div className="text-center text-slate-600 py-20">沙箱未调度任何事件；请选择左侧客户端发送测试</div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'oauth' && (
        <div className="bg-slate-900 border border-slate-850 p-6 rounded-2xl max-w-2xl mx-auto text-[10px] space-y-4">
          <div className="space-y-1">
            <h3 className="font-bold text-slate-100 text-xs">OAuth2.0 安全沙盘鉴权调试机制</h3>
            <p className="text-slate-400">模拟商用外部 ERP / CRM 单点登录联调逻辑，规避真实场景密钥泄露风险。</p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl space-y-4 border border-slate-850">
            <div className="flex justify-between items-center text-[10px]">
              <span className="font-bold text-slate-350">安全认证单向沙盒</span>
              <button 
                type="button" 
                onClick={triggerOAuthFlow}
                disabled={isAuthorizing}
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1.5 rounded disabled:bg-slate-800"
              >
                {isAuthorizing ? '鉴权握手中...' : '触发OAuth安全握手'}
              </button>
            </div>

            {oauthStep > 0 && (
              <div className="p-4 bg-slate-900 rounded border border-slate-800 font-mono text-[9px] space-y-2 leading-relaxed">
                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${oauthStep >= 1 ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`}></span>
                  <span className={oauthStep >= 1 ? 'text-indigo-300' : 'text-slate-500'}>
                    {"1. REDIRECT_URI 重定向拉取授权凭证 CODE码... OK"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${oauthStep >= 2 ? 'bg-indigo-400 animate-pulse' : 'bg-slate-600'}`}></span>
                  <span className={oauthStep >= 2 ? 'text-indigo-300' : 'text-slate-500'}>
                    {"2. CLIENT_SECRET 安全加密体端对端自校验... OK"}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 rounded-full ${oauthStep >= 3 ? 'bg-emerald-400' : 'bg-slate-600'}`}></span>
                  <span className={oauthStep >= 3 ? 'text-emerald-400 font-extrabold' : 'text-slate-500'}>
                    {"3. 鉴权服务器成功下发大盘 OAuth 临时 AccessToken 证书"}
                  </span>
                </div>

                {oauthResultToken && (
                  <div className="mt-3 p-2 bg-slate-955 rounded border border-slate-850 break-all select-all text-center text-[10px] text-emerald-400 font-bold font-mono">
                    {oauthResultToken}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {activeSubTab === 'sdk' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-850 p-6 space-y-6 text-[10px]">
          <div className="space-y-1 pb-3 border-b border-slate-800">
            <h3 className="font-bold text-slate-100 text-xs">NL-OS 开发者 SDK 联调套件</h3>
            <p className="text-slate-400">使用原生 JavaScript / Python SDK 安全连接大盘供应链和财务网关流水</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 leading-relaxed">
            <div className="space-y-3 text-[10px]">
              <p className="font-bold text-indigo-400">1. 安装依赖包 (Shell)</p>
              <pre className="p-3 bg-slate-950 rounded border border-slate-850 font-mono text-[9px] text-slate-400">
                {"npm install @omega-system/nl-sdk-core"}
              </pre>

              <p className="font-bold text-indigo-400 mt-4">2. 原生客户端初始化联调 (NodeJS)</p>
              <pre className="p-3 bg-slate-950 rounded border border-slate-850 font-mono text-[8.5px] text-slate-400 leading-relaxed overflow-x-auto">
{`const { OmegaClient } = require('@omega-system/nl-sdk');

const client = new OmegaClient({
  clientId: 'pk_live_your_api_key_here',
  clientSecret: 'sk_live_your_api_secret_here',
  environment: 'sandbox'
});

// 拉取销售订单流水对账
client.orders.list({ limit: 10 }).then(res => {
  console.log('今日大盘扣除税率后毛利润:', res.profit_total);
});`}
              </pre>
            </div>

            <div className="space-y-3.5">
              <p className="font-bold text-indigo-400">常见故障对照与排查 (SO-Audit)</p>
              <div className="space-y-3.5 text-slate-400 text-[9.5px]">
                <div>
                  <h5 className="font-bold text-slate-200">❌ 401 Unauthorized (认证不通过)</h5>
                  <p className="text-[9px] text-slate-500">
                    请校验 Client ID 对应沙箱还是生产。如果切换至生产，客户端需要拥有 profiles:write 等高等级 Scopes 授权。
                  </p>
                </div>
                <div>
                  <h5 className="font-bold text-slate-200">❌ 429 Rate Limit Exceeded (流控机制)</h5>
                  <p className="text-[9px] text-slate-500">
                    沙盒多线程接口模拟压测上限为 100 QPS。如果在大宗促销期间产生超量请求，建议由 Webhooks 异步回调机制接收派单状态。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
