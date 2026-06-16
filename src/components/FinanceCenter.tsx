import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { DollarSign, Landmark, ArrowUpRight, TrendingUp, AlertTriangle, FileSpreadsheet, Percent, CreditCard, ChevronRight } from 'lucide-react';

export const FinanceCenter: React.FC = () => {
  const { orders, products } = useAppState();
  const [activeTab, setActiveTab] = useState<'payouts' | 'ledger'>('payouts');

  const grossSalesSum = orders.filter(o => o.paymentStatus === 'paid').reduce((r, x) => r + x.total, 0);
  
  let totalCostSum = 0;
  orders.filter(o => o.paymentStatus === 'paid').forEach(o => {
    o.items.forEach(it => {
      const p = products.find(prod => prod.id === it.productId);
      if (p) {
        totalCostSum += (p.costPrice * it.quantity);
      }
    });
  });

  const netProfits = grossSalesSum - totalCostSum;
  const averageProfitRatio = grossSalesSum > 0 ? Math.round((netProfits / grossSalesSum) * 100) : 0;

  const [ledgers] = useState([
    { id: '1', tx: 'TXN-902910AA', date: '2026-06-16 08:30', processor: '网上银行', sum: 189, type: '销售记账' },
    { id: '2', tx: 'TXN-882201AB', date: '2026-06-15 14:46', processor: '支付宝', sum: 3519, type: '销售记账' },
    { id: '3', tx: 'TXN-719329RC', date: '2026-06-12 12:00', processor: '退款下发', sum: -249, type: '销售退款' }
  ]);

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            财务账册
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            审核核算财务账本、损益分析、订单对账
          </p>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 font-bold text-[10px]">
          <button 
            type="button"
            onClick={() => setActiveTab('payouts')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'payouts' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            利润损益 
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('ledger')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'ledger' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            银行流水
          </button>
        </div>
      </div>

      {activeTab === 'payouts' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400">成交毛收入</p>
                <h3 className="text-xl font-bold text-slate-100">¥{grossSalesSum.toLocaleString()}</h3>
              </div>
              <div className="h-8 w-8 bg-slate-950 text-slate-400 rounded-lg flex items-center justify-center border border-slate-850">
                <DollarSign className="h-4 w-4" />
              </div>
            </div>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400">物料成本价</p>
                <h3 className="text-xl font-bold text-slate-100">¥{totalCostSum.toLocaleString()}</h3>
              </div>
              <div className="h-8 w-8 bg-slate-950 text-slate-400 rounded-lg flex items-center justify-center border border-slate-850">
                <FileSpreadsheet className="h-4 w-4" />
              </div>
            </div>

            <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 flex items-center justify-between">
              <div className="space-y-1">
                <p className="text-[10px] font-bold text-slate-400">核算净盈余</p>
                <h3 className="text-xl font-extrabold text-slate-100">¥{netProfits.toLocaleString()} <span className="text-xs font-normal text-emerald-400">({averageProfitRatio}%)</span></h3>
              </div>
              <div className="h-8 w-8 bg-indigo-950 text-indigo-400 rounded-lg flex items-center justify-center border border-indigo-900">
                <Percent className="h-4 w-4" />
              </div>
            </div>
          </div>

          <div className="bg-slate-900 p-5 rounded-xl border border-slate-850 space-y-3">
            <p className="font-extrabold text-[11px] text-slate-200 flex items-center gap-1">
              <Landmark className="h-4 w-4 text-indigo-400" /> 税务合规记录 (SOC-F)
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-[10px] text-slate-400 md:divide-x md:divide-slate-800">
              <div className="space-y-1.5">
                <p className="font-bold text-slate-200">发票落库机制</p>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  系统采用 8% 增值税率自适应核算。订单全额支付落库后将自动推送至客户登记邮箱。
                </p>
              </div>

              <div className="space-y-1.5 md:pl-6 pt-4 md:pt-0">
                <p className="font-bold text-slate-200">资金网关接口</p>
                <p className="text-[10px] text-slate-500 leading-relaxed">
                  通过外部金融机构联调接口进行秒级付款回调记账。
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 rounded-xl border border-slate-850 overflow-hidden">
          <div className="overflow-x-auto text-[10px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-950 border-b border-slate-850 text-slate-400 font-bold">
                  <th className="py-2.5 px-4">对账代码</th>
                  <th className="py-2.5 px-4">对账时间</th>
                  <th className="py-2.5 px-4">对账网关</th>
                  <th className="py-2.5 px-4">流水类型</th>
                  <th className="py-2.5 px-4 text-right">金额指标</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-slate-350">
                {ledgers.map(l => (
                  <tr key={l.id} className="hover:bg-slate-850/50">
                    <td className="py-3 px-4 font-mono font-bold text-slate-300">{l.tx}</td>
                    <td className="py-3 px-4">{l.date}</td>
                    <td className="py-3 px-4 text-slate-200">{l.processor}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block text-[8px] font-black px-1.5 py-0.2 rounded-md ${
                        l.sum > 0 ? 'bg-emerald-950/40 text-emerald-400 border border-emerald-900' : 'bg-rose-950/40 text-rose-400 border border-rose-900'
                      }`}>
                        {l.type}
                      </span>
                    </td>
                    <td className={`py-3 px-4 text-right font-black ${l.sum > 0 ? 'text-slate-100' : 'text-rose-400'}`}>
                      {l.sum > 0 ? `+¥${l.sum}` : `-¥${Math.abs(l.sum)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
