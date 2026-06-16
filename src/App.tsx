import React from 'react';
import { createHashRouter, RouterProvider, Outlet, useLocation, useNavigate, Navigate } from 'react-router-dom';
import { AppProvider, useAppState } from './context/AppContext';
import { AdminPortal } from './apps/admin/pages/AdminPortal';
import { Dashboard } from './apps/admin/pages/Dashboard';
import { Orders } from './apps/admin/pages/Orders';
import { Products } from './apps/admin/pages/Products';
import { Markets } from './apps/admin/pages/Markets';
import { Customers } from './apps/admin/pages/Customers';
import { Marketing } from './apps/admin/pages/Marketing';
import { Discounts } from './apps/admin/pages/Discounts';
import { Content } from './apps/admin/pages/Content';
import { Finances } from './apps/admin/pages/Finances';
import { Analyses } from './apps/admin/pages/Analyses';
import { AiAgent } from './apps/admin/pages/AiAgent';
import { AppMarketPage } from './apps/admin/pages/AppMarket';
import { DeveloperCenterPage } from './apps/admin/pages/DeveloperCenter';
import { Settings } from './apps/admin/pages/Settings';
import { StorefrontPortal } from './apps/storefront/pages/StorefrontPortal';
import { DeveloperPortal } from './apps/developer/pages/DeveloperPortal';

import { 
  Server, Laptop2, Code, ShieldCheck
} from 'lucide-react';
import { SysRoleCode } from './types';

const MainLayout: React.FC = () => {
  const { activeRole, addAuditLog } = useAppState();
  const location = useLocation();
  const navigate = useNavigate();

  // Determine active portal based on current pathname
  const path = location.pathname;
  let activePortal: 'MERCHANT' | 'STOREFRONT' | 'DEVELOPER' = 'MERCHANT';
  if (path.startsWith('/storefront')) {
    activePortal = 'STOREFRONT';
  } else if (path.startsWith('/developer')) {
    activePortal = 'DEVELOPER';
  }

  const roleNameMap: Record<SysRoleCode, string> = {
    'SUPER_ADMIN': '超级管理员 (SUPER_ADMIN)',
    'OPS_ADMIN': '运营管理员 (OPS_ADMIN)',
    'FINANCE_ADMIN': '财务管理员 (FINANCE_ADMIN)',
    'WAREHOUSE_ADMIN': '仓储管理员 (WAREHOUSE_ADMIN)',
    'DEVELOPER': '系统开发者 (DEVELOPER)',
    'STAFF_USER': '普通业务员 (STAFF_USER)'
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans leading-normal tracking-normal overflow-hidden select-none">
      
      {/* Top Main Portals Selector Ribbon */}
      <nav id="master-portal-launcher" className="bg-slate-900 border-b border-slate-850 py-2.5 px-6 flex flex-col md:flex-row justify-between items-center shrink-0 z-30 gap-3">
        
        {/* Left Branding Logo */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 flex-nowrap">
            <span className="text-sm bg-indigo-600 px-2 py-0.5 rounded text-white font-black leading-none uppercase">nl-os</span>
            <span className="text-xs font-extrabold text-slate-100 tracking-wide">星联SaaS企业全场景云大盘</span>
          </div>
          <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-750 font-bold hidden lg:inline">
            Enterprise ERP + CRM Cloud OS
          </span>
        </div>

        {/* Center Portal Router Switchers */}
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs font-bold w-full md:w-auto relative justify-center">
          <button 
            type="button"
            onClick={() => {
              navigate('/home');
              addAuditLog('路由导航切入【商家核心管理后台 (Admin)】', '网大盘路径', 'success');
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg transition-all text-[11px] cursor-pointer ${
              activePortal === 'MERCHANT' 
                ? 'bg-indigo-600 text-white shadow shadow-indigo-650/40' 
                : 'text-slate-440 hover:text-slate-200'
            }`}
          >
            <Server className="h-3.5 w-3.5" />
            <span>🏢 商家管理后台 (Admin)</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              navigate('/storefront');
              addAuditLog('路由导航切入【顾客网店前台 (Storefont)】采购模拟环境', '前台网店', 'success');
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg transition-all text-[11px] cursor-pointer ${
              activePortal === 'STOREFRONT' 
                ? 'bg-emerald-600 text-white shadow shadow-emerald-650/40' 
                : 'text-slate-440 hover:text-slate-200'
            }`}
          >
            <Laptop2 className="h-3.5 w-3.5 animate-pulse" />
            <span>🛍️ 直营网店前台 (Store)</span>
          </button>

          <button 
            type="button"
            onClick={() => {
              navigate('/developer/market');
              addAuditLog('路由导航切入【开发者中枢 (Partner Hub)】', '自研通道', 'success');
            }}
            className={`flex items-center gap-2 px-4 py-1.5 rounded-lg transition-all text-[11px] cursor-pointer ${
              activePortal === 'DEVELOPER' 
                ? 'bg-yellow-600 text-slate-950 shadow shadow-yellow-600/20' 
                : 'text-slate-440 hover:text-slate-200'
            }`}
          >
            <Code className="h-3.5 w-3.5" />
            <span>🛠️ 合作伙伴开放网关 (Partner)</span>
          </button>
        </div>

        {/* Right Status Badge */}
        <div className="flex items-center gap-3.5 text-xs text-slate-400 font-semibold">
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-1 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-indigo-400" />
            <span className="text-[10px] text-slate-300 font-black">{roleNameMap[activeRole] || '普通员工'}</span>
          </div>
          <div className="flex items-center gap-1 text-emerald-500 bg-emerald-500/5 px-2.5 py-0.8 border border-emerald-900/30 rounded text-[9px] font-bold">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0"></span>
            <span>API TLS 1.3 握手保载</span>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden">
        <Outlet />
      </div>

    </div>
  );
};

// Define all routes matching Shopify architecture of multiple modules
const router = createHashRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      { path: '', element: <Navigate to="/home" replace /> },
      
      // Merchant Core Admin router hooks
      {
        element: <AdminPortal />,
        children: [
          { path: 'home', element: <Dashboard /> },
          { path: 'orders', element: <Orders /> },
          { path: 'products', element: <Products /> },
          { path: 'markets', element: <Markets /> },
          { path: 'customers', element: <Customers /> },
          { path: 'marketing', element: <Marketing /> },
          { path: 'discounts', element: <Discounts /> },
          { path: 'content', element: <Content /> },
          { path: 'finances', element: <Finances /> },
          { path: 'analyses', element: <Analyses /> },
          { path: 'ai-agent', element: <AiAgent /> },
          { path: 'app-market', element: <AppMarketPage /> },
          { path: 'developer-center', element: <DeveloperCenterPage /> },
          { path: 'settings', element: <Settings /> }
        ]
      },
      
      // Storefront Customer Portal router hooks
      { path: 'storefront', element: <StorefrontPortal /> },
      
      // Partners Developer Sandbox router hooks
      { path: 'developer', element: <Navigate to="/developer/market" replace /> },
      { path: 'developer/market', element: <DeveloperPortal /> },
      { path: 'developer/console', element: <DeveloperPortal /> },
      { path: 'developer/audits', element: <DeveloperPortal /> },
      
      // Fallback redirect
      { path: '*', element: <Navigate to="/home" replace /> }
    ]
  }
]);

export default function App() {
  return (
    <AppProvider>
      <RouterProvider router={router} />
    </AppProvider>
  );
}
