import React, { useState } from 'react';
import { useLocation, useNavigate, Outlet } from 'react-router-dom';
import { useAppState } from '../../../context/AppContext';

import { 
  Home, ShoppingBag, Box, Users, BarChart3, Megaphone, Tag, FolderOpen, 
  Globe2, Landmark, Brain, Puzzle, Code, Settings, ChevronRight, 
  Menu, X, ShieldAlert, Bell, Info, CheckCircle2, AlertTriangle, AlertCircle
} from 'lucide-react';
import { SysRoleCode } from '../../../types';

type MerchantModuleId = 
  | 'HOME' | 'ORDINI' | 'PRODOTTI' | 'CLIENTI' | 'MERCATI' | 'ANALISI' | 'MARKETING' 
  | 'SCONTI' | 'CONTENUTO' | 'FINANZE' | 'AI_AGENT' | 'APP_MARKET' | 'DEVELOPER_CENTER' | 'SETTINGS';

export const AdminPortal: React.FC = () => {
  const { activeRole, todaySales, todayOrdersCount, auditLogs } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);

  // Dynamically increase unread count when new logs arrive (unless popover is open) to provide live feedback
  const prevLogsLengthRef = React.useRef(auditLogs?.length || 0);
  React.useEffect(() => {
    if (auditLogs && auditLogs.length > prevLogsLengthRef.current) {
      if (!isNotificationsOpen) {
        setUnreadCount(prev => prev + (auditLogs.length - prevLogsLengthRef.current));
      }
    }
    prevLogsLengthRef.current = auditLogs?.length || 0;
  }, [auditLogs, isNotificationsOpen]);

  // Compute active module reactively from URL path
  const path = location.pathname;
  let activeMerchantModule: MerchantModuleId = 'HOME';
  if (path === '/home') activeMerchantModule = 'HOME';
  else if (path === '/orders') activeMerchantModule = 'ORDINI';
  else if (path === '/products') activeMerchantModule = 'PRODOTTI';
  else if (path === '/customers') activeMerchantModule = 'CLIENTI';
  else if (path === '/markets') activeMerchantModule = 'MERCATI';
  else if (path === '/marketing') activeMerchantModule = 'MARKETING';
  else if (path === '/discounts') activeMerchantModule = 'SCONTI';
  else if (path === '/content') activeMerchantModule = 'CONTENUTO';
  else if (path === '/finances') activeMerchantModule = 'FINANZE';
  else if (path === '/analyses') activeMerchantModule = 'ANALISI';
  else if (path === '/ai-agent') activeMerchantModule = 'AI_AGENT';
  else if (path === '/app-market') activeMerchantModule = 'APP_MARKET';
  else if (path === '/developer-center') activeMerchantModule = 'DEVELOPER_CENTER';
  else if (path === '/settings') activeMerchantModule = 'SETTINGS';

  const merchantMenuItems = [
    { id: 'HOME', name: '智能大盘', icon: Home, color: 'text-blue-500', route: '/home' },
    { id: 'ORDINI', name: '销售中心', icon: ShoppingBag, color: 'text-emerald-500', route: '/orders' },
    { id: 'PRODOTTI', name: '商品中心', icon: Box, color: 'text-violet-500', route: '/products' },
    { id: 'MERCATI', name: '供应链中心', icon: Globe2, color: 'text-green-500', route: '/markets' },
    { id: 'CLIENTI', name: '客户中心', icon: Users, color: 'text-pink-500', route: '/customers' },
    { id: 'MARKETING', name: '营销中心', icon: Megaphone, color: 'text-orange-500', route: '/marketing' },
    { id: 'SCONTI', name: '优惠折扣', icon: Tag, color: 'text-rose-500', route: '/discounts' },
    { id: 'CONTENUTO', name: '内容中心', icon: FolderOpen, color: 'text-teal-500', route: '/content' },
    { id: 'FINANZE', name: '财务中心', icon: Landmark, color: 'text-indigo-500', route: '/finances' },
    { id: 'ANALISI', name: '智能分析', icon: BarChart3, color: 'text-amber-500', route: '/analyses' },
    { id: 'AI_AGENT', name: 'AI员工中心', icon: Brain, color: 'text-purple-500 animate-pulse', route: '/ai-agent' },
    { id: 'APP_MARKET', name: '应用市场', icon: Puzzle, color: 'text-yellow-405', route: '/app-market' },
    { id: 'DEVELOPER_CENTER', name: '开发者中心', icon: Code, color: 'text-cyan-405', route: '/developer-center' },
    { id: 'SETTINGS', name: '设置中心', icon: Settings, color: 'text-slate-500', route: '/settings' }
  ] as const;

  const roleNameMap: Record<SysRoleCode, string> = {
    'SUPER_ADMIN': '超级管理员 (SUPER_ADMIN)',
    'OPS_ADMIN': '运营管理员 (OPS_ADMIN)',
    'FINANCE_ADMIN': '财务管理员 (FINANCE_ADMIN)',
    'WAREHOUSE_ADMIN': '仓储管理员 (WAREHOUSE_ADMIN)',
    'DEVELOPER': '系统开发者 (DEVELOPER)',
    'STAFF_USER': '普通业务员 (STAFF_USER)'
  };

  const hasModuleAccess = (role: SysRoleCode, module: MerchantModuleId): boolean => {
    if (role === 'SUPER_ADMIN') return true;

    switch (role) {
      case 'OPS_ADMIN':
        return ['HOME', 'ORDINI', 'PRODOTTI', 'CLIENTI', 'MARKETING', 'SCONTI', 'CONTENUTO', 'AI_AGENT', 'APP_MARKET'].includes(module);
      case 'FINANCE_ADMIN':
        return ['HOME', 'FINANZE', 'ANALISI', 'MERCATI', 'SETTINGS'].includes(module);
      case 'WAREHOUSE_ADMIN':
        return ['HOME', 'ORDINI', 'PRODOTTI', 'MERCATI'].includes(module);
      case 'DEVELOPER':
        return ['HOME', 'DEVELOPER_CENTER', 'APP_MARKET'].includes(module);
      case 'STAFF_USER':
        return ['HOME', 'ORDINI', 'CLIENTI'].includes(module);
      default:
        return false;
    }
  };

  const renderAccessLockedScreen = (module: MerchantModuleId) => {
    const activeMenuName = merchantMenuItems.find(m => m.id === module)?.name || '未知业务';
    return (
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-950 text-slate-200">
        <div className="max-w-md w-full bg-slate-900 border border-slate-855 p-8 rounded-3xl text-center space-y-6 shadow-2xl">
          <div className="mx-auto h-16 w-16 rounded-2xl bg-rose-950/20 border border-rose-900/50 flex items-center justify-center text-rose-500">
            <ShieldAlert className="h-8 w-8 animate-bounce" />
          </div>
          
          <div className="space-y-2">
            <span className="text-[10px] bg-rose-950 text-rose-455 border border-rose-900 px-2.5 py-0.5 rounded font-mono font-bold">
              SECURITY SHIELD ACCESS BLOCK
            </span>
            <h3 className="text-sm font-black text-slate-100 uppercase tracking-wider">
              {activeMenuName} - 权限网关访问被拦截
            </h3>
            <p className="text-[9.5px] text-slate-450 leading-relaxed pt-2">
              您当前的工作身份为 <span className="font-bold text-slate-205">{roleNameMap[activeRole]}</span>，
              此身份并未被授予处理 <span className="font-bold text-indigo-400">{activeMenuName} (Module ID: {module})</span> 实物资产或账单核算流的安全通行证。
            </p>
          </div>

          <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-left text-[9px] text-slate-500 font-mono space-y-1.5">
            <p className="flex justify-between">
              <span>SECURITY_GATEWAY:</span>
              <span className="text-rose-455">NL-OS RBAC v2.8</span>
            </p>
            <p className="flex justify-between">
              <span>REQUIRED_SCOPE:</span>
              <span className="text-slate-350">{module.toUpperCase()}_ADMIN_SCOPE</span>
            </p>
            <p className="flex justify-between">
              <span>CLIENT_IP:</span>
              <span>192.168.1.15 (White-listed)</span>
            </p>
          </div>

          <p className="text-[9px] text-slate-500 leading-normal">
            请前往应用侧边栏底盘的 <button type="button" onClick={() => navigate('/settings')} className="text-indigo-400 font-bold hover:underline cursor-pointer">【设置中心 (Settings)】</button> 模拟切换到 <span className="font-bold text-indigo-400">超级管理员 (SUPER_ADMIN)</span> 身份后重新载入。
          </p>
        </div>
      </div>
    );
  };

  const renderMerchantPortal = () => {
    if (!hasModuleAccess(activeRole, activeMerchantModule)) {
      return renderAccessLockedScreen(activeMerchantModule);
    }

    return <Outlet />;
  };

  return (
    <>
      <aside 
        className={`bg-slate-900 text-slate-355 w-60 flex flex-col justify-between border-r border-slate-850 transition-all duration-300 shrink-0 ${
          isSidebarOpen ? 'translate-x-0 ml-0' : '-translate-x-full -ml-60'
        }`}
      >
        <div className="flex flex-col flex-1 min-h-0">
          <div className="p-4 border-b border-slate-850 flex justify-between items-center bg-slate-900">
            <div className="space-y-0.5">
              <h5 className="font-extrabold text-[11.5px] text-slate-100 uppercase tracking-widest">商家业务大盘导航</h5>
              <p className="text-[8px] text-slate-500 font-bold font-mono">ERP & CRM WORKFLOW CENTER</p>
            </div>
            <button 
              type="button" 
              onClick={() => setIsSidebarOpen(false)}
              className="p-1 hover:bg-slate-800 rounded text-slate-400 cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex-1 overflow-y-auto px-2.5 space-y-0.5 py-2.5 style-scrollbar">
            {merchantMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeMerchantModule === item.id;
              return (
                <button 
                  type="button"
                  key={item.id}
                  id={`merchant-side-nav-${item.id}`}
                  onClick={() => {
                    navigate(item.route);
                  }}
                  className={`w-full text-left px-3 py-2 rounded-xl transition-all flex items-center justify-between text-[11px] font-bold group cursor-pointer ${
                    isActive 
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25' 
                      : 'hover:bg-slate-800 text-slate-400 hover:text-slate-100'
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={`h-4.5 w-4.5 shrink-0 ${isActive ? 'text-white' : item.color}`} />
                    <span>{item.name}</span>
                    {(item.id === 'APP_MARKET' || item.id === 'DEVELOPER_CENTER') && (
                      <span className="text-[8px] bg-slate-855 text-slate-350 px-1 py-0.2 rounded shrink-0">云</span>
                    )}
                  </span>
                  <ChevronRight className={`h-3 w-3 opacity-0 group-hover:opacity-100 transition ${isActive ? 'text-white' : 'text-slate-500'}`} />
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-3 bg-slate-950/80 border-t border-slate-850 text-[9px] space-y-1.5 shrink-0 select-none">
          <div className="flex justify-between items-center text-slate-500">
            <span>当前会话所有者:</span>
            <span className="font-bold text-slate-300">ADMIN-ELENA</span>
          </div>
          <div className="flex justify-between items-center text-slate-500 font-mono">
            <span>安全沙盒签名校验:</span>
            <span className="font-bold text-emerald-400">PASSED</span>
          </div>
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden bg-slate-950">
        <header className="bg-slate-900 border-b border-slate-850 px-6 py-3 flex justify-between items-center shrink-0">
          <div className="flex items-center gap-3">
            {!isSidebarOpen && (
              <button 
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                className="p-1.5 bg-slate-800 hover:bg-slate-755 text-slate-300 rounded border border-slate-700 transition cursor-pointer"
              >
                <Menu className="h-4 w-4" />
              </button>
            )}
            <div>
              <h2 className="font-extrabold text-xs text-slate-200 tracking-wider flex items-center gap-2">
                <span className="h-1.5 w-1.5 bg-indigo-500 rounded-full animate-ping"></span>
                <span>{merchantMenuItems.find(m => m.id === activeMerchantModule)?.name}</span>
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold text-slate-400">
            <div className="text-right">
              <p className="text-[10px] text-slate-500">今日销售额</p>
              <p className="text-xs font-extrabold text-emerald-400">¥{(todaySales).toLocaleString()}</p>
            </div>
            <div className="h-5 w-px bg-slate-850"></div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 font-mono">今日核销单</p>
              <p className="text-xs font-extrabold text-slate-200">{todayOrdersCount} 份</p>
            </div>
            <div className="h-5 w-px bg-slate-850"></div>

            {/* Notification Bell Component */}
            <div className="relative">
              <button
                type="button"
                id="btn-portal-notification-bell"
                onClick={() => {
                  setIsNotificationsOpen(!isNotificationsOpen);
                  if (!isNotificationsOpen) {
                    setUnreadCount(0);
                  }
                }}
                className={`p-1.5 rounded-lg border transition-all duration-200 flex items-center justify-center cursor-pointer relative ${
                  isNotificationsOpen
                    ? 'bg-indigo-600/30 border-indigo-500 text-indigo-400 animate-none'
                    : 'bg-slate-800 hover:bg-slate-750 border-slate-700 hover:border-slate-655 text-slate-400 hover:text-slate-100'
                }`}
                title="系统动态 & 安全审计"
              >
                <Bell className="h-4 w-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 h-3.5 w-3.5 bg-rose-600 text-white font-sans text-[7px] font-black rounded-full flex items-center justify-center animate-pulse border border-slate-900">
                    {unreadCount}
                  </span>
                )}
              </button>

              {isNotificationsOpen && (
                <>
                  {/* Overlay for closing popover when clicking outside */}
                  <div 
                    className="fixed inset-0 z-40 cursor-default" 
                    onClick={() => setIsNotificationsOpen(false)}
                  />

                  {/* Popover Dropdown Frame */}
                  <div className="absolute right-0 top-10 w-80 sm:w-96 bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl z-50 overflow-hidden flex flex-col transition-all duration-200 animate-in fade-in slide-in-from-top-1">
                    {/* Header */}
                    <div className="bg-slate-850 border-b border-slate-800 px-4 py-3 flex justify-between items-center shrink-0">
                      <div className="flex items-center gap-2">
                        <span className="h-2 w-2 rounded-full bg-indigo-500 animate-ping"></span>
                        <h4 className="text-[11px] font-extrabold text-slate-200 uppercase tracking-widest font-mono">
                          系统动态 & 安全监控
                        </h4>
                      </div>
                      {unreadCount > 0 ? (
                        <button
                          type="button"
                          onClick={() => setUnreadCount(0)}
                          className="text-[9px] font-bold text-indigo-400 hover:text-indigo-300 border border-indigo-900/45 hover:border-indigo-800/80 px-2 py-0.5 rounded bg-slate-950/40 cursor-pointer"
                        >
                          全部已读
                        </button>
                      ) : (
                        <span className="text-[8px] text-slate-500 font-bold font-mono">已全网同步</span>
                      )}
                    </div>

                    {/* Content List */}
                    <div className="max-h-80 overflow-y-auto style-scrollbar divide-y divide-slate-850 bg-slate-900/90 text-left">
                      {auditLogs && auditLogs.length > 0 ? (
                        auditLogs.slice(0, 8).map((log) => {
                          const isSuccess = log.status === 'success';
                          const isWarning = log.status === 'warning';
                          const isError = log.status === 'error';
                          
                          let IconComp = Info;
                          let iconColor = 'text-blue-400 bg-blue-950/40 border-blue-900/20';
                          if (isSuccess) {
                            IconComp = CheckCircle2;
                            iconColor = 'text-emerald-400 bg-emerald-950/30 border-emerald-900/20';
                          } else if (isWarning) {
                            IconComp = AlertTriangle;
                            iconColor = 'text-amber-500 bg-amber-950/20 border-amber-900/10';
                          } else if (isError) {
                            IconComp = AlertCircle;
                            iconColor = 'text-rose-500 bg-rose-950/20 border-rose-900/20';
                          }

                          return (
                            <div key={log.id} className="p-3 hover:bg-slate-850/60 transition duration-150 flex gap-3">
                              <span className={`h-6 w-6 rounded-lg flex items-center justify-center border text-[10px] shrink-0 ${iconColor}`}>
                                <IconComp className="h-3.5 w-3.5" />
                              </span>
                              <div className="min-w-0 flex-1 space-y-1">
                                <p className="text-[10.5px] text-slate-300 leading-normal font-sans font-medium">
                                  {log.action}
                                </p>
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[8px] font-mono text-slate-500 leading-none">
                                  <span className="bg-slate-855 text-slate-350 px-1 py-0.2 rounded font-sans font-bold">
                                    {log.module}
                                  </span>
                                  <span>•</span>
                                  <span>{log.timestamp}</span>
                                  <span>•</span>
                                  <span>IP: {log.ip || '127.0.0.1'}</span>
                                  <span>•</span>
                                  <span className="text-slate-450 uppercase">{log.role}</span>
                                </div>
                              </div>
                            </div>
                          );
                        })
                      ) : (
                        <div className="p-8 text-center text-slate-500 space-y-2">
                          <Bell className="h-6 w-6 text-slate-600 mx-auto" />
                          <p className="text-[10px] font-mono animate-pulse">暂无新系统动态与安全事件</p>
                        </div>
                      )}
                    </div>

                    {/* Footer */}
                    <div className="bg-slate-850 border-t border-slate-800 px-4 py-2.5 flex justify-between items-center text-[9px] text-slate-500 font-mono">
                      <span>已监视物理端口: 3000</span>
                      <button
                        type="button"
                        onClick={() => {
                          setIsNotificationsOpen(false);
                          navigate('/settings');
                        }}
                        className="text-indigo-400 font-extrabold hover:underline cursor-pointer flex items-center gap-0.5"
                      >
                        前往设置大盘 <span>→</span>
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto style-scrollbar">
          {renderMerchantPortal()}
        </div>
      </main>
    </>
  );
};
