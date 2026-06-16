import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { Mail, Sparkles, Send, Copy, RefreshCw, BarChart, Calendar, ChevronRight, Check } from 'lucide-react';

export const MarketingCenter: React.FC = () => {
  const { products } = useAppState();
  const [selectedProdId, setSelectedProdId] = useState('');
  const [copyStyle, setCopyStyle] = useState<'luxurious' | 'professional' | 'playful' | 'concise'>('professional');
  const [draftPrompt, setDraftPrompt] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [magicOutput, setMagicOutput] = useState('');
  const [isCopied, setIsCopied] = useState(false);

  const [activeTab, setActiveTab] = useState<'ai' | 'campaigns'>('ai');
  const [campaigns, setCampaigns] = useState([
    { id: '1', title: '夏季办公焕新促会', status: '特惠推广', sent: '1.2K次', clicks: '240次', rate: '20%' },
    { id: '2', title: '老客回馈尊享广播', status: '已下发', sent: '540次', clicks: '180次', rate: '33%' },
    { id: '3', title: '金秋奢选新品预告', status: '暂存草稿', sent: '0次', clicks: '0次', rate: 'N/A' }
  ]);

  const handleGenerateCopy = (e: React.FormEvent) => {
    e.preventDefault();
    setIsGenerating(true);
    setMagicOutput('');

    const targetProd = products.find(p => p.id === selectedProdId) || products[0];

    setTimeout(() => {
      let outputText = '';
      if (copyStyle === 'luxurious') {
        outputText = `✨ 新极简美学：全新 ${targetProd.title.toUpperCase()} ✨\n\n诠释高雅生活格调。专为追求极致美学和纯粹质感的用户打造。${targetProd.title}不仅装点空间，更是对从容姿态的恒久礼赞。现已尊享开启。单价 ¥${targetProd.price}，速来订购。`;
      } else if (copyStyle === 'professional') {
        outputText = `📊 高效之选：${targetProd.title.toUpperCase()}\n\n赋能全场景高效作业。精心雕琢的机身线条、兼顾商务实操体验的 ${targetProd.title}，带来全新感受。规格货号 ${targetProd.sku}。目前专享特惠 ¥${targetProd.price}，支持开具增值税普票/专票，对公结算。`;
      } else if (copyStyle === 'playful') {
        outputText = `🎉 空间颜值担当来咯！🎉\n\n闪亮登场，这台超好看的 ${targetProd.title}，简直就是美学神器。😎 仅售 ¥${targetProd.price}！赶紧下单，手慢无！`;
      } else {
        outputText = `${targetProd.title} (货号: ${targetProd.sku})。优选材料。限免价 ¥${targetProd.price}，限时现货速批。`;
      }

      setMagicOutput(outputText);
      setIsGenerating(false);
    }, 1000);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(magicOutput);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            营销中心
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            文案一键产出，多渠道广告促投，客户唤醒
          </p>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 font-bold text-[10px]">
          <button 
            onClick={() => setActiveTab('ai')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'ai' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            AI神笔文案
          </button>
          <button 
            onClick={() => setActiveTab('campaigns')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'campaigns' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            推送活动 
          </button>
        </div>
      </div>

      {activeTab === 'ai' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          <div className="bg-slate-900 p-5 rounded-xl border border-slate-850 space-y-4">
            <p className="font-bold text-slate-100 text-xs">AI 撰写推广文案</p>

            <form onSubmit={handleGenerateCopy} className="space-y-4 text-[10px]">
              <div>
                <label className="block text-slate-400 mb-1.5">选定商品目标</label>
                <select 
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  required
                  value={selectedProdId}
                  onChange={e => setSelectedProdId(e.target.value)}
                >
                  <option value="">-- 选择推广对象 --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.title} (单价: ¥{p.price})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5">文案基调风格</label>
                <div className="grid grid-cols-4 gap-2">
                  {(['luxurious', 'professional', 'playful', 'concise'] as const).map(style => (
                    <button 
                      key={style}
                      type="button"
                      onClick={() => setCopyStyle(style)}
                      className={`text-[9px] font-bold py-1 border rounded-lg transition uppercase ${
                        copyStyle === style ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-950 hover:bg-slate-850 text-slate-500 border-slate-850'
                      }`}
                    >
                      {style === 'luxurious' ? '轻奢' : style === 'professional' ? '商务' : style === 'playful' ? '活泼' : '极简'}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit" 
                disabled={isGenerating}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-800 text-white font-bold py-2 rounded-lg"
              >
                生成新文案
              </button>
            </form>
          </div>

          <div className="bg-slate-950 p-5 rounded-xl border border-slate-850 space-y-3 min-h-60">
            <div className="flex justify-between items-center pb-2 border-b border-slate-850">
              <span className="text-[9px] text-indigo-400 bg-indigo-950/40 px-2 py-0.5 rounded font-bold">文案产出槽</span>
              {magicOutput && (
                <button 
                  onClick={copyToClipboard}
                  className="text-[9px] text-slate-400 hover:text-white"
                >
                  {isCopied ? '复制成功' : '一键复制'}
                </button>
              )}
            </div>

            {magicOutput ? (
              <pre className="text-[10px] leading-relaxed text-slate-300 whitespace-pre-wrap font-sans">
                {magicOutput}
              </pre>
            ) : (
              <p className="text-center text-slate-600 py-16 text-[10px]">请选择目标商品和对应风格后点击生成</p>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 rounded-xl border border-slate-850 overflow-hidden">
          <div className="overflow-x-auto text-[10px]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-955 border-b border-slate-850 text-slate-450 font-bold">
                  <th className="py-2.5 px-4">促投邮件主题</th>
                  <th className="py-2.5 px-4">状态</th>
                  <th className="py-2.5 px-4">已触达</th>
                  <th className="py-2.5 px-4">点击量</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 text-slate-350">
                {campaigns.map(c => (
                  <tr key={c.id} className="hover:bg-slate-850/50">
                    <td className="py-3 px-4 font-bold text-slate-200">{c.title}</td>
                    <td className="py-3 px-4">
                      <span className={`inline-block text-[8px] font-bold px-1.5 py-0.2 rounded-md ${
                        c.status === '已发货' || c.status === '已下发' ? 'bg-blue-950/40 text-blue-400 border border-blue-900' : 'bg-slate-950 text-slate-500'
                      }`}>
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 px-4">{c.sent}</td>
                    <td className="py-3 px-4">{c.clicks}</td>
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
