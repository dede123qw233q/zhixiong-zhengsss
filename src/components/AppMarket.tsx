import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { AppMarketItem, AppReview } from '../types';
import { 
  Puzzle, Star, Shield, ArrowUpRight, CheckCircle2, Clock, 
  Trash2, Plus, Check, Search, Download, AlertTriangle, Layers, ThumbsUp
} from 'lucide-react';

export const AppMarket: React.FC = () => {
  const { 
    appMarketItems, 
    installedApps, 
    installApp, 
    uninstallApp,
    appReviews,
    addAppReview,
    addAuditLog
  } = useAppState();

  const [filter, setFilter] = useState<'all' | 'installed' | 'Marketing' | 'Customer Service' | 'Loyalty & B2B'>('all');
  const [selectedApp, setSelectedApp] = useState<AppMarketItem | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  
  // Review form states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  
  // App purchase state simulation
  const [selectedTier, setSelectedTier] = useState<string>('free');
  const [showPurchaseModal, setShowPurchaseModal] = useState(false);
  const [licenseType, setLicenseType] = useState<'Standard' | 'Enterprise'>('Standard');

  // App submission simulation state
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [submitAppName, setSubmitAppName] = useState('');
  const [submitAppCat, setSubmitAppCat] = useState('Marketing');
  const [submitAppDesc, setSubmitAppDesc] = useState('');
  const [submittedApps, setSubmittedApps] = useState<Array<{ name: string; category: string; status: string; date: string }>>([
    { name: '智能财务对账通', category: 'Finance', status: '已通过', date: '2026-06-16' }
  ]);

  // Sync dev submissions from backend DB on load
  React.useEffect(() => {
    fetch('/api/developer/app/list')
      .then(res => res.json())
      .then(data => {
        if (data.submittedApps) {
          setSubmittedApps(data.submittedApps);
        }
      })
      .catch(err => console.log("Dev submissions list fallback to initial states.", err));
  }, []);

  const handleInstallToggle = (app: AppMarketItem) => {
    const isInstalled = installedApps.some(a => a.appId === app.id);
    if (isInstalled) {
      uninstallApp(app.id);
    } else {
      installApp(app.id);
    }
  };

  const handleBuyLicense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp) return;

    fetch('/api/apps/upgrade', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ appId: selectedApp.id, licenseType })
    })
      .then(res => res.json())
      .then(data => {
        addAuditLog(`购买并升级应用 [${selectedApp.name}] ${licenseType} 企业级无上限授权模块`, '应用市场', 'success');
        setShowPurchaseModal(false);
      })
      .catch(err => {
        console.error("License upgrade server error, falling back locally:", err);
        addAuditLog(`购买并升级应用 (Local Fallback) [${selectedApp.name}] ${licenseType} 升级成功`, '应用市场', 'success');
        setShowPurchaseModal(false);
      });
  };

  const handleAppSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!submitAppName) return;

    fetch('/api/developer/publish', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: submitAppName, category: submitAppCat, description: submitAppDesc })
    })
      .then(res => res.json())
      .then(data => {
        if (data.submittedApps) {
          setSubmittedApps(data.submittedApps);
        }
        setSubmitAppName('');
        setSubmitAppDesc('');
        setShowSubmitModal(false);
        addAuditLog(`商户提交自研应用大厅审核: ${submitAppName}`, '开发者合规', 'success');
      })
      .catch(err => {
        console.error("Plugin review submit server error, falling back locally:", err);
        const newSub = {
          name: submitAppName,
          category: submitAppCat,
          status: '审核中',
          date: new Date().toISOString().split('T')[0]
        };
        setSubmittedApps(prev => [newSub, ...prev]);
        setSubmitAppName('');
        setSubmitAppDesc('');
        setShowSubmitModal(false);
        addAuditLog(`商户提交自研应用审核 (Local Fallback): ${submitAppName}`, '开发者合规', 'success');
      });
  };

  const submitReviewComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedApp || !comment) return;
    addAppReview(selectedApp.id, rating, comment);
    setComment('');
    addAuditLog(`发表应用口碑评价: ${selectedApp.name}`, '应用市场', 'success');
  };

  const filteredApps = appMarketItems.filter(app => {
    const matchesSearch = app.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          app.tagline.toLowerCase().includes(searchTerm.toLowerCase());
    const isInstalled = installedApps.some(a => a.appId === app.id);
    
    if (filter === 'installed') return matchesSearch && isInstalled;
    if (filter !== 'all') return matchesSearch && app.category === filter;
    return matchesSearch;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      
      {/* Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            应用市场
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            企业 SaaS 的扩增器：一键发掘、授权购买、安全对接高可用插件
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={() => setShowSubmitModal(true)}
            className="text-[10px] px-3 py-1.5 font-bold rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            开发插件审核申请
          </button>
        </div>
      </div>

      {selectedApp ? (
        <div className="bg-slate-900 rounded-2xl border border-slate-850 overflow-hidden">
          {/* Back Navigation Bar */}
          <div className="p-4 bg-slate-950 border-b border-slate-850 flex justify-between items-center text-[10px]">
            <button 
              type="button" 
              onClick={() => setSelectedApp(null)}
              className="text-slate-400 hover:text-slate-200 font-bold"
            >
              {"← 返回应用大厅"}
            </button>
            <div className="flex items-center gap-2">
              {installedApps.some(a => a.appId === selectedApp.id) && (
                <button 
                  type="button"
                  onClick={() => setShowPurchaseModal(true)}
                  className="bg-indigo-950 text-indigo-400 border border-indigo-900 hover:bg-indigo-900 rounded-lg px-2.5 py-1 text-[10px] font-bold"
                >
                  购买附加购买权
                </button>
              )}
              <button 
                type="button"
                onClick={() => handleInstallToggle(selectedApp)}
                className={`px-3 py-1 text-[10px] font-bold rounded-lg ${
                  installedApps.some(a => a.appId === selectedApp.id) 
                    ? 'bg-rose-950 text-rose-450 border border-rose-900' 
                    : 'bg-indigo-600 text-white hover:bg-indigo-700'
                }`}
              >
                {installedApps.some(a => a.appId === selectedApp.id) ? '卸载此应用' : '安装插件协议'}
              </button>
            </div>
          </div>

          <div className="p-6 grid grid-cols-1 lg:grid-cols-3 gap-6 text-[10px]">
            {/* App main info */}
            <div className="lg:col-span-2 space-y-6">
              <div className="flex gap-4 items-center">
                <span className="text-4xl bg-slate-950 h-16 w-16 rounded-xl flex items-center justify-center border border-slate-850 shadow">
                  {selectedApp.icon}
                </span>
                <div>
                  <h3 className="text-sm font-black text-slate-100">{selectedApp.name}</h3>
                  <p className="text-slate-400 text-[10px] mt-1">供应商: {selectedApp.developer} | 系统版本: {selectedApp.version}</p>
                </div>
              </div>

              <div className="space-y-2.5">
                <p className="font-extrabold text-slate-300">应用特性说明</p>
                <div className="bg-slate-950 border border-slate-850 rounded-xl p-3 text-slate-400 leading-relaxed space-y-2">
                  <p>{selectedApp.description}</p>
                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-850/60">
                    {selectedApp.features.map((f, i) => (
                      <span key={i} className="flex items-center gap-1.5 text-[9px] text-slate-300">
                        <Check className="h-3 w-3 text-emerald-400" /> {f}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Reviews lists */}
              <div className="space-y-3">
                <p className="font-extrabold text-slate-300">客户使用评价 ({appReviews.filter(r => r.appId === selectedApp.id).length}份回馈)</p>
                <div className="space-y-3">
                  {appReviews.filter(r => r.appId === selectedApp.id).map(rev => (
                    <div key={rev.id} className="bg-slate-955 p-3 rounded-lg border border-slate-850 space-y-1.5">
                      <div className="flex justify-between items-center text-[9px]">
                        <div className="flex items-center gap-2">
                          <img src={rev.avatar} alt={rev.user} className="h-4 w-4 rounded-full" />
                          <span className="font-bold text-slate-200">{rev.user}</span>
                        </div>
                        <div className="flex items-center text-amber-400 font-bold gap-0.5">
                          <Star className="h-3 w-3 fill-current" /> {rev.rating}
                        </div>
                      </div>
                      <p className="text-slate-400 leading-relaxed text-[10px]">{rev.comment}</p>
                    </div>
                  ))}
                </div>

                {/* Submitting review */}
                <form onSubmit={submitReviewComment} className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <p className="font-bold text-slate-200">发表您的系统综合评分</p>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5].map(v => (
                      <button 
                        key={v}
                        type="button" 
                        onClick={() => setRating(v)}
                        className={`text-[9px] px-2 py-0.5 font-bold border rounded ${rating >= v ? 'bg-amber-950/40 text-amber-400 border-amber-900' : 'bg-slate-900 text-slate-500 border-slate-850'}`}
                      >
                        {v} 星
                      </button>
                    ))}
                  </div>
                  <textarea 
                    value={comment}
                    onChange={e => setComment(e.target.value)}
                    required
                    placeholder="请输入在使用中的提效感受，一秒保存大盘..."
                    rows={2}
                    className="w-full bg-slate-900 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none"
                  />
                  <button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-3 py-1 rounded">
                    提交评分反馈
                  </button>
                </form>
              </div>
            </div>

            {/* Sidebar info */}
            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3.5">
                <p className="font-bold text-slate-300">安全合规与系统要求</p>
                <div className="space-y-2 text-[9px] text-slate-400">
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span>购买单价:</span>
                    <span className="font-bold text-indigo-400">{selectedApp.price > 0 ? `¥${selectedApp.price} / 月` : '免费体验'}</span>
                  </div>
                  <div className="flex justify-between border-b border-slate-900 pb-1.5">
                    <span>权限等级:</span>
                    <span className="font-mono text-amber-500 font-bold">高</span>
                  </div>
                  <div className="space-y-1 pt-1">
                    <p className="text-slate-500">该应用需要以下API调用许可：</p>
                    <div className="flex flex-wrap gap-1">
                      {selectedApp.permissionsRequired.map((p, i) => (
                        <span key={i} className="bg-slate-900 text-slate-450 px-1.5 py-0.2 rounded border border-slate-800 font-mono text-[8px]">
                          {p}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {installedApps.some(a => a.appId === selectedApp.id) && (
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-2">
                  <p className="font-bold text-slate-300">已授权许可证</p>
                  <div className="p-2 bg-slate-900 rounded border border-slate-800 font-mono text-[9px] text-indigo-400 break-all select-all text-center">
                    {installedApps.find(a => a.appId === selectedApp.id)?.licenseKey}
                  </div>
                  <p className="text-[8px] text-slate-500 leading-normal text-center">对应系统级 OAuth 与证书。保证在物理隧道内合规流转。</p>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Searching and Categorization */}
          <div className="flex flex-col md:flex-row gap-4 justify-between items-center bg-slate-900 p-4 rounded-xl border border-slate-850 text-[10px]">
            <div className="relative w-full md:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input 
                type="text" 
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                placeholder="在大厅检索功能插件..."
                className="w-full text-[10px] pl-9 pr-4 py-2 bg-slate-950 border border-slate-850 rounded-xl text-slate-200 focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1">
              <button 
                onClick={() => setFilter('all')}
                className={`px-3 py-1 rounded-lg font-bold border transition ${filter === 'all' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-950 text-slate-400 border-slate-850'}`}
              >
                全部应用 ({appMarketItems.length})
              </button>
              <button 
                onClick={() => setFilter('installed')}
                className={`px-3 py-1 rounded-lg font-bold border transition ${filter === 'installed' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-950 text-slate-400 border-slate-850'}`}
              >
                已安装应用 ({installedApps.length})
              </button>
              <button 
                onClick={() => setFilter('Marketing')}
                className={`px-3 py-1 rounded-lg font-bold border transition ${filter === 'Marketing' ? 'bg-indigo-600 text-white border-indigo-505' : 'bg-slate-950 text-slate-400 border-slate-850'}`}
              >
                营销转化
              </button>
              <button 
                onClick={() => setFilter('Customer Service')}
                className={`px-3 py-1 rounded-lg font-bold border transition ${filter === 'Customer Service' ? 'bg-indigo-600 text-white border-indigo-505' : 'bg-slate-950 text-slate-400 border-slate-850'}`}
              >
                客服智能
              </button>
            </div>
          </div>

          {/* Grid list apps */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-[10px]">
            {filteredApps.map(item => {
              const isInstalled = installedApps.some(a => a.appId === item.id);
              return (
                <div key={item.id} className="bg-slate-900 border border-slate-850 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition relative">
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start">
                      <span className="text-2xl bg-slate-950 h-10 w-10 rounded-xl flex items-center justify-center border border-slate-850">
                        {item.icon}
                      </span>
                      {isInstalled ? (
                        <span className="text-[8px] bg-emerald-950 text-emerald-400 border border-emerald-900 px-1.5 py-0.2 rounded font-mono font-bold">
                          已授权
                        </span>
                      ) : (
                        <span className="text-[8px] bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.2 rounded font-mono font-bold font-mono">
                          未装
                        </span>
                      )}
                    </div>

                    <div>
                      <h4 className="font-extrabold text-slate-200 text-xs truncate">{item.name}</h4>
                      <p className="text-slate-500 text-[9px]">{item.developer}</p>
                      <p className="text-slate-400 text-[10px] line-clamp-2 leading-relaxed mt-1.5">{item.tagline}</p>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-850 mt-3.5 flex justify-between items-center text-[9px]">
                    <span className="font-bold text-indigo-400">
                      {item.price > 0 ? `¥${item.price}/月` : '体验免费'}
                    </span>
                    <button 
                      type="button"
                      onClick={() => setSelectedApp(item)}
                      className="bg-slate-950 border border-slate-800 text-slate-200 px-2 py-1 rounded font-extrabold hover:bg-slate-850"
                    >
                      详情页
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Review applications submission status list */}
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-850 space-y-3">
            <p className="font-extrabold text-[11px] text-slate-300">本账号自建应用/插件审核备案</p>
            <div className="overflow-x-auto text-[9px]">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-450 text-[10px]">
                    <th className="pb-2">自研应用名</th>
                    <th className="pb-2">应用品类</th>
                    <th className="pb-2">发布状态</th>
                    <th className="pb-2">申请提交时间</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-850/60 text-slate-405">
                  {submittedApps.map((a, i) => (
                    <tr key={i} className="hover:bg-slate-850/20">
                      <td className="py-2.5 font-bold text-slate-200">{a.name}</td>
                      <td className="py-2.5">{a.category}</td>
                      <td className="py-2.5">
                        <span className={`inline-block px-1.5 py-0.2 rounded-md ${
                          a.status === '已通过' 
                            ? 'bg-emerald-950 text-emerald-400 border border-emerald-900' 
                            : 'bg-amber-950 text-amber-400 border border-amber-900'
                        }`}>
                          {a.status}
                        </span>
                      </td>
                      <td className="py-2.5">{a.date}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Submit Plugin Modal */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-[10px]">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl max-w-md w-full space-y-3.5 shadow-2xl">
            <h3 className="font-bold text-slate-100 text-xs">申请发布自研应用至官方应用市场</h3>
            <form onSubmit={handleAppSubmitReview} className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1">设计应用名称*</label>
                <input 
                  type="text" 
                  required
                  value={submitAppName}
                  onChange={e => setSubmitAppName(e.target.value)}
                  placeholder="例: 天眼库存深度预测器"
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-250 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-slate-400 mb-1">功能分类</label>
                <select 
                  value={submitAppCat}
                  onChange={e => setSubmitAppCat(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200"
                >
                  <option value="Marketing">智能转化</option>
                  <option value="Customer Service">呼叫支撑</option>
                  <option value="Finance">财务核销</option>
                  <option value="Logistics">供应链流通</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1">功能逻辑与沙箱授权声明</label>
                <textarea 
                  value={submitAppDesc}
                  onChange={e => setSubmitAppDesc(e.target.value)}
                  placeholder="请输入核心流控及第三方服务回调设计..."
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowSubmitModal(false)}
                  className="px-3 py-1 border border-slate-800 text-slate-400 rounded hover:bg-slate-850"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded"
                >
                  提交审核
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Buy license Tier Modal */}
      {showPurchaseModal && selectedApp && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 text-[10px]">
          <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl max-w-sm w-full space-y-4 shadow-2xl">
            <div>
              <h3 className="font-bold text-slate-100 text-xs">购买商用授权许可</h3>
              <p className="text-slate-400 text-[10px] mt-1">应用对象: {selectedApp.name}</p>
            </div>

            <form onSubmit={handleBuyLicense} className="space-y-3">
              <div>
                <label className="block text-slate-400 mb-1">选择许可套餐范围</label>
                <div className="grid grid-cols-2 gap-2">
                  <button 
                    type="button"
                    onClick={() => setLicenseType('Standard')}
                    className={`py-2 px-1 border rounded text-[10px] font-bold ${licenseType === 'Standard' ? 'border-indigo-600 bg-indigo-950/30 text-indigo-400' : 'border-slate-850 bg-slate-950 text-slate-450'}`}
                  >
                    标准版 (¥{selectedApp.price}/月)
                  </button>
                  <button 
                    type="button"
                    onClick={() => setLicenseType('Enterprise')}
                    className={`py-2 px-1 border rounded text-[10px] font-bold ${licenseType === 'Enterprise' ? 'border-indigo-600 bg-indigo-950/30 text-indigo-400' : 'border-slate-850 bg-slate-950 text-slate-450'}`}
                  >
                    企业无上限 (¥{selectedApp.price * 2}/月)
                  </button>
                </div>
              </div>

              <div className="bg-slate-950 p-2.5 rounded border border-slate-850 text-slate-450 text-[9px] leading-relaxed">
                购买后将直接纳入本月商铺主账单(Finanze)随期核算，并秒级下发全量 API 凭证。
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button 
                  type="button" 
                  onClick={() => setShowPurchaseModal(false)}
                  className="px-3 py-1 border border-slate-800 text-slate-400 rounded hover:bg-slate-850"
                >
                  取消
                </button>
                <button 
                  type="submit" 
                  className="px-4 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded"
                >
                  确认扣款开通
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
