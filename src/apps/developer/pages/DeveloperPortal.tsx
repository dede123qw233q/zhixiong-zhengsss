import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAppState } from '../../../context/AppContext';
import { AppMarket } from '../../../components/AppMarket';
import { DeveloperCenter } from '../../../components/DeveloperCenter';

import { 
  Puzzle, Terminal, Activity, Key, Cpu
} from 'lucide-react';

type DeveloperSubTab = 'MARKET' | 'CONSOLE' | 'GATE_AUDITS';

export const DeveloperPortal: React.FC = () => {
  const { auditLogs, webhookLogs, developerLogs } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  // Compute activeDevTab reactively from the URL pathname
  let activeDevTab: DeveloperSubTab = 'MARKET';
  const path = location.pathname;
  if (path === '/developer/console') {
    activeDevTab = 'CONSOLE';
  } else if (path === '/developer/audits') {
    activeDevTab = 'GATE_AUDITS';
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Dedicated partners bar */}
      <header className="bg-slate-900 border-b border-slate-850 px-6 py-3 flex flex-col sm:flex-row justify-between items-center shrink-0 z-10 gap-3">
        <div className="flex items-center gap-2">
          <span className="text-xs bg-yellow-500/15 text-yellow-500 border border-yellow-500/30 px-2 py-0.5 rounded font-black font-mono uppercase">PARTNER API HUB</span>
          <div>
            <h2 className="font-extrabold text-xs text-slate-200 tracking-wider">星联自研与开放 API 开发者沙盒</h2>
            <p className="text-[9px] text-slate-400 mt-0.5">联调推送 Webhook 回调、生成多环境 Client Keys 凭证</p>
          </div>
        </div>

        {/* Sub tab tabs inside dev portal */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 font-bold text-[10px]">
          <button 
            type="button"
            onClick={() => {
              navigate('/developer/market');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${activeDevTab === 'MARKET' ? 'bg-indigo-600 text-white' : 'text-slate-450 hover:text-slate-200'}`}
          >
            <Puzzle className="h-3.5 w-3.5" />
            <span>🔌 插件市场 (App Market)</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              navigate('/developer/console');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${activeDevTab === 'CONSOLE' ? 'bg-indigo-600 text-white' : 'text-slate-455 hover:text-slate-200'}`}
          >
            <Terminal className="h-3.5 w-3.5" />
            <span>⚙️ API 调试与 Webhook</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              navigate('/developer/audits');
            }}
            className={`px-3 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${activeDevTab === 'GATE_AUDITS' ? 'bg-indigo-600 text-white' : 'text-slate-455 hover:text-slate-200'}`}
          >
            <Activity className="h-3.5 w-3.5" />
            <span>🪵 沙盒安全审计日志</span>
          </button>
        </div>
      </header>

      {/* Developer tabs view content */}
      <div className="flex-1 overflow-y-auto style-scrollbar bg-slate-950">
        {activeDevTab === 'MARKET' && <AppMarket />}
        {activeDevTab === 'CONSOLE' && <DeveloperCenter />}
        {activeDevTab === 'GATE_AUDITS' && (
          <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
            
            {/* Status header widgets */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">SSL TLS STATUS</span>
                <p className="text-xs font-black text-emerald-400">● 智能流控网关安全在线</p>
                <p className="text-[9px] text-slate-500">2048-bit SSL 端对端握手保驾</p>
              </div>
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">API CALL FLOW THRESHOLD</span>
                <p className="text-xs font-black text-indigo-400">Active Node JS SDK 就绪</p>
                <p className="text-[9px] text-slate-500">QPS 上限 100 自动流控限制保护</p>
              </div>
              <div className="bg-slate-900 border border-slate-850 p-4 rounded-xl space-y-1">
                <span className="text-[10px] text-slate-500 font-bold uppercase">WEBHOOK DELIVERIES</span>
                <p className="text-xs font-black text-slate-205">{webhookLogs.length + developerLogs.length} 回调调度记录</p>
                <p className="text-[9px] text-slate-500">200 OK 成功响应转化率: 100%</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
              
              {/* Security specs */}
              <div className="bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4 text-[10px]">
                <h4 className="font-extrabold text-slate-200 text-xs">开放平台安全规范摘要</h4>
                <div className="space-y-3 font-mono text-[9px] leading-relaxed text-slate-400">
                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-2">
                    <p className="text-slate-300 font-bold flex items-center gap-1 px-1 py-0.5">
                      <Key className="h-3.5 w-3.5 text-yellow-500 shrink-0 inline-block mr-1" />
                      <span>1. 签名防篡改 (SHA256)</span>
                    </p>
                    <p className="text-slate-500 text-[8.5px]">每一个 API 请求头部必须携带 `X-Omg-Signature`。其生成依靠客户端 AppSecret + 随机时间戳拼接散列。</p>
                  </div>

                  <div className="p-3 bg-slate-950 rounded-xl border border-slate-850 space-y-2">
                    <p className="text-slate-300 font-bold flex items-center gap-1.5">
                      <Cpu className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                      <span>2. Webhooks 容错重试机制</span>
                    </p>
                    <p className="text-slate-500 text-[8.5px]">如果商户接收服务器在接收到 order.created 时返回 503 等异常，网关会递增延迟重试 3 次，防止丢单。</p>
                  </div>
                </div>
              </div>

              {/* Audit Logs */}
              <div className="lg:col-span-2 bg-slate-900 border border-slate-850 p-5 rounded-2xl space-y-4 text-[10px]">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <span className="font-extrabold text-slate-205 text-xs">安全会话访问与操作日志统计 (Audit Logs)</span>
                  <span className="text-[9px] bg-slate-950 text-slate-500 px-2 py-0.5 rounded font-mono">Real-time Stream</span>
                </div>

                <div className="space-y-2 max-h-[440px] overflow-y-auto style-scrollbar text-[9.5px]">
                  {auditLogs.map((log) => (
                    <div key={log.id} className="p-3 bg-slate-950 rounded-xl border border-slate-850 flex flex-col sm:flex-row justify-between items-start sm:items-center font-mono gap-2 text-slate-350">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`inline-block px-1.5 py-0.2 rounded-md font-bold text-[8px] ${
                            log.status === 'success' 
                              ? 'bg-emerald-950 text-emerald-400 border border-emerald-900/50' 
                              : log.status === 'warning'
                              ? 'bg-amber-955 text-amber-400 border border-amber-900/50'
                              : 'bg-rose-955 text-rose-455 border border-rose-900/50'
                          }`}>
                            {log.status.toUpperCase()}
                          </span>
                          <span className="font-bold text-slate-202">{log.action}</span>
                        </div>
                        <div className="flex gap-4 text-slate-500 text-[8px]">
                          <span>功能板块: {log.module}</span>
                          <span>发起者: {log.user} ({log.role})</span>
                        </div>
                      </div>
                      
                      <div className="text-right text-[8px] text-slate-500 space-y-0.5 shrink-0 self-end sm:self-center">
                        <p>IP: {log.ip}</p>
                        <p className="font-normal text-slate-500">{log.timestamp}</p>
                      </div>
                    </div>
                  ))}

                  {auditLogs.length === 0 && (
                    <div className="text-center py-20 text-slate-605">暂无系统流水的审计纪录。</div>
                  )}
                </div>
              </div>

            </div>

          </div>
        )}
      </div>
    </div>
  );
};
