import React from 'react';
import { useAppState } from '../context/AppContext';
import { BarChart3, TrendingUp, Compass, PieChart, Users, ArrowUpRight } from 'lucide-react';

export const AnalysisCenter: React.FC = () => {
  const { orders } = useAppState();

  const totalRevenue = orders.filter(o => o.paymentStatus === 'paid').reduce((acc, o) => acc + o.total, 0);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-850 flex justify-between items-center">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            智能大盘
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            销售走势、流量画像、品类份额实时分析看板
          </p>
        </div>
        <span className="text-[9px] bg-slate-950 text-slate-400 px-2 py-0.5 rounded-full border border-slate-850">刚刚刷新</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-850 space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-350 text-[10px] uppercase">商品大类份额</h3>
            <PieChart className="text-slate-500 h-3.5 w-3.5" />
          </div>

          <div className="relative h-40 flex items-center justify-center">
            <div className="relative w-32 h-32 rounded-full border-8 border-slate-950 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-8 border-indigo-600 border-t-transparent border-r-transparent rotate-45"></div>
              <div className="absolute inset-0 rounded-full border-8 border-emerald-600 border-b-transparent border-l-transparent -rotate-12"></div>
              <div className="text-center">
                <p className="text-[8px] text-slate-500 font-bold uppercase">核心客群</p>
                <h4 className="text-sm font-black text-slate-200">家具 54%</h4>
              </div>
            </div>
          </div>

          <div className="text-[10px] space-y-1.5 pt-1">
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1 font-semibold text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-indigo-500"></span> 家具品类
              </span>
              <span className="font-bold text-slate-200">¥{(totalRevenue * 0.54).toFixed(0)} (54%)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1 font-semibold text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500"></span> 智能家居
              </span>
              <span className="font-bold text-slate-200">¥{(totalRevenue * 0.36).toFixed(0)} (36%)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="flex items-center gap-1 font-semibold text-slate-400">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-400"></span> 其它美学件
              </span>
              <span className="font-bold text-slate-200">¥{(totalRevenue * 0.1).toFixed(0)} (10%)</span>
            </div>
          </div>
        </div>

        <div className="bg-slate-900 p-5 rounded-xl border border-slate-850 space-y-4 lg:col-span-2">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-slate-350 text-[10px] uppercase">大盘网络流量漏斗</h3>
            <Compass className="text-slate-500 h-3.5 w-3.5" />
          </div>

          <div className="space-y-3 pt-1 text-[10px]">
            {[
              { source: '浏览器直接输入/收藏访问', val: 4200, pct: '92%', color: 'bg-indigo-600' },
              { source: '百度及谷歌等搜索引擎点击', val: 1940, pct: '62%', color: 'bg-emerald-500' },
              { source: '小红书、抖音促投转化', val: 560, pct: '24%', color: 'bg-amber-400' }
            ].map((item, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-slate-300">
                  <span>{item.source}</span>
                  <span>{item.val}次 ({item.pct})</span>
                </div>
                <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden">
                  <div className={`h-full ${item.color} rounded-full`} style={{ width: item.pct }}></div>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-850 flex justify-between items-center text-[9px] text-slate-500 mt-4">
            <span>跳出率指标: <span className="font-bold text-slate-400">24.5%</span></span>
            <span>停留时长: <span className="font-bold text-slate-400">4分12秒</span></span>
          </div>
        </div>
      </div>
    </div>
  );
};
