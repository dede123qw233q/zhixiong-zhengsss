import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { Discount } from '../types';
import { Percent, Tag, Plus, Check, Trash2, Calendar } from 'lucide-react';

export const DiscountsCenter: React.FC = () => {
  const { discounts, addDiscount } = useAppState();
  const [isCreating, setIsCreating] = useState(false);

  // Form Fields
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percentage' | 'fixed_amount' | 'free_shipping'>('percentage');
  const [value, setValue] = useState(10);
  const [minReq, setMinReq] = useState(0);
  const [limit, setLimit] = useState(100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;
    addDiscount({
      code: code.toUpperCase().replace(/\s+/g, ''),
      type,
      value,
      minRequirement: minReq,
      usageLimit: limit || undefined,
      status: 'active',
      startDate: new Date().toISOString().split('T')[0]
    });
    setCode('');
    setIsCreating(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            促销中心
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            配置商店折扣、优惠券，精细控价和让利
          </p>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold"
        >
          全新折扣码
        </button>
      </div>

      {isCreating && (
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-850 max-w-xl mx-auto">
          <p className="font-bold text-slate-100 text-xs mb-3">配置新促销折扣</p>
          <form onSubmit={handleSubmit} className="space-y-3 text-[10px]">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">折扣代码*</label>
                <input 
                  type="text" 
                  required 
                  value={code}
                  onChange={e => setCode(e.target.value)}
                  placeholder="例: VIP888"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">折扣类别</label>
                <select 
                  value={type}
                  onChange={e => setType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                >
                  <option value="percentage">按比例减免 (例: 20%)</option>
                  <option value="fixed_amount">现金直降 (例: ¥100)</option>
                  <option value="free_shipping">物流免运费</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-400 mb-1">优惠力度</label>
                <input 
                  type="number" 
                  min="0"
                  required
                  value={value}
                  onChange={e => setValue(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">最低门槛 (¥)</label>
                <input 
                  type="number" 
                  value={minReq}
                  onChange={e => setMinReq(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
              <div>
                <label className="block text-slate-400 mb-1">最大可领</label>
                <input 
                  type="number" 
                  value={limit}
                  onChange={e => setLimit(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end">
              <button 
                type="button" 
                onClick={() => setIsCreating(false)}
                className="text-[10px] px-3 py-1 border border-slate-800 text-slate-400 rounded-lg"
              >
                取消
              </button>
              <button 
                type="submit" 
                className="text-[10px] px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
              >
                确认
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {discounts.map(d => (
          <div key={d.id} className="bg-slate-900 p-4 rounded-xl border border-slate-850 flex flex-col justify-between hover:border-slate-750 transition">
            <div className="space-y-3">
              <div className="flex justify-between items-start">
                <div className="h-8 w-8 bg-slate-950 text-indigo-400 border border-slate-850 rounded-lg flex items-center justify-center font-bold">
                  <Tag className="h-4 w-4" />
                </div>
                <span className="text-[8px] font-black uppercase bg-indigo-950 text-indigo-400 border border-indigo-900 px-2 py-0.5 rounded-full">
                  {d.status === 'active' ? '发放中' : '已暂停'}
                </span>
              </div>

              <div>
                <h4 className="text-sm font-black text-slate-250 tracking-wider font-mono">{d.code}</h4>
                <p className="text-[11px] text-slate-400 mt-1">
                  {d.type === 'percentage' ? `全线Subtotal减免 ${d.value}%` : 
                   d.type === 'fixed_amount' ? `直降现金 ¥${d.value}` : 
                   '专属尊享国际免邮减免'}
                </p>
                <p className="text-[10px] text-slate-500 mt-2">
                  起用门槛: 满 ¥{d.minRequirement} 可用
                </p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-850 mt-3 flex justify-between items-center text-[9px] text-slate-500">
              <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> 建立于: {d.startDate}</span>
              <span className="font-bold text-slate-400">核销数: {d.timesUsed} 次</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
