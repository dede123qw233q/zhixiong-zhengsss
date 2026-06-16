import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { MarketProfile } from '../types';
import { Globe, ArrowRight, Save, Edit, RefreshCw } from 'lucide-react';

export const MarketsCenter: React.FC = () => {
  const { markets, updateMarket } = useAppState();
  const [editingId, setEditingId] = useState<string | null>(null);
  
  // Editing parameters
  const [rate, setRate] = useState(1);
  const [discount, setDiscount] = useState(0);
  const [duty, setDuty] = useState(0);
  const [active, setActive] = useState(true);

  const startEdit = (m: MarketProfile) => {
    setEditingId(m.id);
    setRate(m.exchangeRate);
    setDiscount(m.b2bDiscount);
    setDuty(m.customsDutyRate);
    setActive(m.isActive);
  };

  const handleSave = (m: MarketProfile) => {
    updateMarket({
      ...m,
      exchangeRate: rate,
      b2bDiscount: discount,
      customsDutyRate: duty,
      isActive: active
    });
    setEditingId(null);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      <div className="bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
          跨国市场
        </h2>
        <p className="text-slate-400 text-[10px] mt-1">
          配置全球汇率换算、B2B大额返点折扣、本地清关关税税率
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {markets.map(m => (
          <div key={m.id} className="bg-slate-900 border border-slate-850 rounded-xl p-4 space-y-4 hover:border-slate-750 transition text-[10px]">
            <div className="flex justify-between items-center pb-2 border-b border-slate-850">
              <div className="flex items-center gap-2">
                <span className="text-lg">{m.countryCode === 'CN' ? '🇨🇳' : m.countryCode === 'US' ? '🇺🇸' : m.countryCode === 'DE' ? '🇩🇪' : '🇯🇵'}</span>
                <div>
                  <h3 className="font-extrabold text-slate-200 text-xs">{m.name}</h3>
                  <p className="text-[9px] text-slate-500">主位本币: {m.currency}</p>
                </div>
              </div>

              <span className={`text-[8px] font-bold px-2 py-0.5 rounded-full ${
                m.isActive ? 'bg-indigo-950 text-indigo-400 border border-indigo-900' : 'bg-slate-950 text-slate-500'
              }`}>
                {m.isActive ? '开放中' : '已暂停'}
              </span>
            </div>

            {editingId === m.id ? (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-1">汇率折算</label>
                    <input 
                      type="number" 
                      step="0.001"
                      value={rate}
                      onChange={e => setRate(Number(e.target.value))}
                      className="w-full bg-slate-955 border border-slate-800 rounded p-1.5 text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-1">B2B让利 (%)</label>
                    <input 
                      type="number" 
                      value={discount}
                      onChange={e => setDiscount(Number(e.target.value))}
                      className="w-full bg-slate-955 border border-slate-800 rounded p-1.5 text-slate-200 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-1">海关税率 (%)</label>
                    <input 
                      type="number" 
                      value={duty}
                      onChange={e => setDuty(Number(e.target.value))}
                      className="w-full bg-slate-955 border border-slate-800 rounded p-1.5 text-slate-200 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 mb-1">市场状态</label>
                    <select 
                      value={active ? 'true' : 'false'}
                      onChange={e => setActive(e.target.value === 'true')}
                      className="w-full bg-slate-955 border border-slate-800 rounded p-1.5 text-slate-350 focus:outline-none"
                    >
                      <option value="true">开启市场</option>
                      <option value="false">关闭下架</option>
                    </select>
                  </div>
                </div>

                <div className="flex gap-2 justify-end pt-1">
                  <button 
                    type="button" 
                    onClick={() => setEditingId(null)}
                    className="text-[9px] font-bold px-2.5 py-1 border border-slate-800 rounded-md text-slate-400"
                  >
                    取消
                  </button>
                  <button 
                    type="button" 
                    onClick={() => handleSave(m)}
                    className="text-[9px] font-bold px-3 py-1 bg-indigo-600 text-white rounded-md"
                  >
                    保存
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-2 text-slate-400">
                <div className="flex justify-between">
                  <span>对华本位外汇换算</span>
                  <span className="font-mono text-slate-200">1 : {m.exchangeRate}</span>
                </div>
                <div className="flex justify-between">
                  <span>B2B渠道专享直降返点</span>
                  <span className="font-mono text-indigo-400">-{m.b2bDiscount}%</span>
                </div>
                <div className="flex justify-between">
                  <span>到岸清关预征估税率</span>
                  <span className="font-mono text-rose-400">+{m.customsDutyRate}%</span>
                </div>

                <button 
                  onClick={() => startEdit(m)}
                  className="w-full mt-3 bg-slate-950 border border-slate-850 text-slate-300 font-bold text-[9px] py-1.5 rounded-lg text-center"
                >
                  配置本国汇税率参数
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
