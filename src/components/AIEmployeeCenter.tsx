import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { Sparkles, Send, Brain, Bot, HelpCircle, ShieldAlert, AlertCircle, ShoppingBag, Landmark, Cpu } from 'lucide-react';
import { AIAgentRole, ChatMessage } from '../types';
import { FlowAutomationCenter } from './FlowAutomationCenter';

export const AIEmployeeCenter: React.FC = () => {
  const { products, orders, discounts, activeRole, todaySales } = useAppState();

  const [activeSubTab, setActiveSubTab] = useState<'EMPLOYEES' | 'FLOW'>('EMPLOYEES');
  const [activeAgentId, setActiveAgentId] = useState<AIAgentRole>('SIDEKICK');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { id: '1', agentId: 'SIDEKICK', sender: 'assistant', content: '您好 Elena Vance 总裁，我是您的全能决策大盘助手。本 OS 已跟底层 ERP 系统实联。需要我帮您分析什么业务数据？', timestamp: '08:30' },
    { id: '2', agentId: 'SALES', sender: 'assistant', content: '销售中心智囊上线！针对本周客单价和商品转化模型，我可以帮您配置促销码、撰写 WhatsApp 回收模板。请随时发问。', timestamp: '08:30' },
    { id: '3', agentId: 'CUSTOMER_SERVICE', sender: 'assistant', content: '金牌在线客服 AI 到岗。准备随时帮您查核 2FA 高价值账单流水及售后咨询。', timestamp: '08:30' },
    { id: '4', agentId: 'FINANCE', sender: 'assistant', content: '首席合规财务官报到。全盘毛利、复核应收应付款及下月出口关税走势全量掌握。', timestamp: '08:30' },
    { id: '5', agentId: 'PURCHASING', sender: 'assistant', content: '供应链采销 AI。已经对 Aura 智能灯座和 4D 高标电脑椅做好安全补货警戒监听！', timestamp: '08:30' }
  ]);
  const [typedInput, setTypedInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const agents = [
    { id: 'SIDEKICK', name: '全能大盘助手', title: '助理', avatar: '🧠', quick: ['查看销售数据报告', '写一份老板经营战略建议', '我的系统已经接入哪些插件？'] },
    { id: 'SALES', name: '销售AI大师', title: '推荐', avatar: '📈', quick: ['设计一个捆绑销售促销码', '帮我写一份 WhatsApp 放弃购物车催单模板', '如何提高今日这 12580 元的销售客单？'] },
    { id: 'CUSTOMER_SERVICE', name: '在线客服专家', title: '联络', avatar: '💬', quick: ['如何防范和阻断退换货？', '顾客打电话说对 S3 人体椅有些松动，怎么回？'] },
    { id: 'FINANCE', name: '财务风控专家', title: '成本', avatar: '💰', quick: ['测算下今日总毛和资产负债率', '下月欧盟调增 12% 关税，我该如何调价？'] },
    { id: 'PURCHASING', name: '供应链采销AI', title: '补货', avatar: '📦', quick: ['有商品少于安全库存吗？立即自动发补货单', '椅子只有 4 把了，该找哪家厂商询价？'] },
  ];

  // Map client roles to backend personas
  const getPersonaId = (agentId: AIAgentRole): string => {
    switch (agentId) {
      case 'SIDEKICK': return 'boss';
      case 'SALES': return 'sales';
      case 'CUSTOMER_SERVICE': return 'customer';
      case 'FINANCE': return 'finance';
      case 'PURCHASING': return 'sourcing';
      default: return 'boss';
    }
  };

  const handleSendMessage = (textToSend: string) => {
    if (!textToSend.trim() || isTyping) return;

    const userMsg: ChatMessage = {
      id: `usr_${Date.now()}`,
      agentId: activeAgentId,
      sender: 'user',
      content: textToSend,
      timestamp: new Date().toTimeString().substring(0, 5)
    };

    setMessages(prev => [...prev, userMsg]);
    setTypedInput('');
    setIsTyping(true);

    // Filter relevant chat history context for the current active persona
    const historyContext = messages
      .filter(m => m.agentId === activeAgentId)
      .slice(-10); // Keep last 10 turns to avoid token overflow

    fetch('/api/ai/employee', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        personaId: getPersonaId(activeAgentId),
        message: textToSend,
        chatHistory: historyContext
      })
    })
      .then(res => res.json())
      .then(data => {
        setIsTyping(false);
        const aiMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          agentId: activeAgentId,
          sender: 'assistant',
          content: data.text || '对不起，我遇到一些解析困难。请再次录入指令。',
          timestamp: new Date().toTimeString().substring(0, 5)
        };
        setMessages(prev => [...prev, aiMsg]);
      })
      .catch(err => {
        console.error("AI employee backend communication failure, loading local simulation engine...", err);
        setIsTyping(false);
        
        // Simple fallback
        const aiMsg: ChatMessage = {
          id: `ai_${Date.now()}`,
          agentId: activeAgentId,
          sender: 'assistant',
          content: `⚠️ [网络连接离线] 尊敬的 Elena Vance，当前连接正通过本地安全离线核算网关提供服务：\n\n系统已经接收到您的指令：“${textToSend}”。由于当前正处于本地沙盒调试阶段，我们推荐您点击 Settings 进行 API Key 的验证与保存，我们将全量打通云上 Gemini API！`,
          timestamp: new Date().toTimeString().substring(0, 5)
        };
        setMessages(prev => [...prev, aiMsg]);
      });
  };

  const handleQuickPromptClick = (p: string) => {
    handleSendMessage(p);
  };

  const currentChatMsgs = messages.filter(m => m.agentId === activeAgentId);

  return (
    <div className="flex-1 flex flex-col space-y-4">
      
      {/* Tab select control inside AI Hub */}
      <div className="flex justify-between items-center bg-slate-900 px-6 py-4 rounded-3xl border border-slate-850 gap-4 flex-wrap">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-2">
            <Brain className="h-5 w-5 text-indigo-400" />
            <span>🌌 星联自主智能工作流与 Agent 中心</span>
          </h2>
          <p className="text-[10px] text-slate-450 mt-0.5">搭载多体 AI 协同职能员工及 Shopify Flow 无代码触发式自动化网路</p>
        </div>

        <div className="flex bg-slate-950 p-1 border border-slate-800 rounded-xl text-[10px] font-bold">
          <button 
            type="button"
            onClick={() => setActiveSubTab('EMPLOYEES')}
            id="subtab-ai-employees"
            className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'EMPLOYEES' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            <span>👩‍💼 AI 虚拟员工矩阵</span>
          </button>
          
          <button 
            type="button"
            onClick={() => setActiveSubTab('FLOW')}
            id="subtab-flow-automations"
            className={`px-4 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
              activeSubTab === 'FLOW' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="h-3.5 w-3.5" />
            <span>⚡ Shopify Flow 自动化</span>
          </button>
        </div>
      </div>

      {activeSubTab === 'FLOW' ? (
        <FlowAutomationCenter />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 items-stretch h-[calc(100vh-210px)] max-h-[600px]">
          {/* Sidebar Roles */}
          <div className="bg-slate-900 rounded-2xl border border-slate-850 p-3 text-slate-200 flex flex-col justify-between overflow-y-auto">
            <div className="space-y-3">
              <div className="flex items-center gap-1.5 pb-2 border-b border-slate-800">
                <Brain className="h-4 w-4 text-indigo-400" />
                <span className="font-extrabold text-[10px] uppercase">AI虚拟职员名单</span>
              </div>

              <div className="flex flex-col gap-1">
                {agents.map(a => (
                  <button 
                    type="button"
                    key={a.id}
                    onClick={() => setActiveAgentId(a.id as any)}
                    id={`btn-select-ai-${a.id}`}
                    className={`text-left p-2 rounded-xl transition flex gap-2 items-center border ${
                      activeAgentId === a.id 
                        ? 'bg-indigo-600 border-indigo-500 text-white font-extrabold' 
                        : 'bg-slate-800/40 border-slate-800 text-slate-400 hover:text-white hover:bg-slate-850'
                    }`}
                  >
                    <span className="text-lg shrink-0">{a.avatar}</span>
                    <div className="min-w-0">
                      <h4 className="text-[10px] truncate">{a.name}</h4>
                      <p className="text-[8px] text-slate-450 truncate">{a.title}</p>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-slate-850 p-2.5 rounded-lg border border-slate-800 text-[8px] text-slate-500">
              <p className="font-bold">云上高智能大模型协同运行中</p>
              <p className="text-slate-600 mt-1">Stripe & Auth & Webhook 实联</p>
            </div>
          </div>

          {/* Chat pane */}
          <div className="lg:col-span-3 bg-slate-900 border border-slate-850 rounded-2xl flex flex-col justify-between overflow-hidden">
            <div className="p-3 border-b border-slate-850 bg-slate-950 flex justify-between items-center text-[10px]">
              <div className="flex gap-2 items-center">
                <span className="text-lg bg-slate-900 h-6 w-6 rounded-full flex items-center justify-center border border-slate-800">
                  {agents.find(a => a.id === activeAgentId)?.avatar}
                </span>
                <div>
                  <p className="font-extrabold text-slate-200">{agents.find(a => a.id === activeAgentId)?.name}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="animate-pulse h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                <span className="text-[8px] bg-indigo-950 text-indigo-400 px-2 py-0.5 rounded-full font-bold">联机中</span>
              </div>
            </div>

            {/* Chats lists */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-950">
              {currentChatMsgs.map(m => (
                <div 
                  key={m.id} 
                  className={`flex gap-2.5 max-w-[90%] ${m.sender === 'user' ? 'ml-auto flex-row-reverse' : ''}`}
                >
                  <span className="text-md bg-slate-900 h-6 w-6 rounded-full flex items-center justify-center border border-slate-800 shrink-0">
                    {m.sender === 'user' ? '👤' : agents.find(a => a.id === activeAgentId)?.avatar}
                  </span>
                  <div className={`p-2.5 rounded-xl text-[10px] space-y-1 ${
                    m.sender === 'user' 
                      ? 'bg-indigo-600 text-white rounded-tr-none' 
                      : 'bg-slate-900 text-slate-300 rounded-tl-none border border-slate-850'
                  }`}>
                    <div className="whitespace-pre-wrap">{m.content}</div>
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="flex gap-2.5 max-w-[90%] mr-auto">
                  <span className="text-md bg-slate-900 h-6 w-6 rounded-full flex items-center justify-center border border-slate-800 shrink-0">
                    {agents.find(a => a.id === activeAgentId)?.avatar}
                  </span>
                  <div className="p-2.5 rounded-xl rounded-tl-none bg-slate-900 border border-slate-850 text-[10px] text-slate-400 items-center flex gap-1.5">
                    <span className="animate-bounce h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
                    <span className="animate-bounce [animation-delay:0.2s] h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
                    <span className="animate-bounce [animation-delay:0.4s] h-1.5 w-1.5 rounded-full bg-indigo-400"></span>
                    <span className="ml-1 text-[8px] text-slate-500">机脑智算对策中...</span>
                  </div>
                </div>
              )}
            </div>

            <div className="p-3 border-t border-slate-850 bg-slate-900 space-y-2">
              <div className="flex gap-1.5 mr-2 overflow-x-auto pb-1">
                {agents.find(a => a.id === activeAgentId)?.quick.map((q, i) => (
                  <button 
                    type="button"
                    key={i}
                    onClick={() => handleQuickPromptClick(q)}
                    disabled={isTyping}
                    className="bg-slate-950 hover:bg-slate-850 border border-slate-800 text-slate-400 text-[8px] px-2.5 py-1 rounded-lg shrink-0 transition"
                  >
                    {q}
                  </button>
                ))}
              </div>

              <form 
                onSubmit={e => {
                  e.preventDefault();
                  handleSendMessage(typedInput);
                }} 
                className="flex gap-2 pt-1 border-t border-slate-850"
              >
                <input 
                  type="text" 
                  value={typedInput}
                  onChange={e => setTypedInput(e.target.value)}
                  disabled={isTyping}
                  placeholder={isTyping ? "机脑正在高速编排报表，请稍等..." : "请输入指令快速调取 ERP 大盘及 AI 专家方案..."}
                  className="w-full text-[10px] p-2 bg-slate-950 border border-slate-800 rounded-lg text-slate-200 focus:outline-none focus:border-indigo-500 disabled:opacity-50"
                />
                <button 
                  type="submit" 
                  id="btn-sent-ai-query"
                  disabled={isTyping || !typedInput.trim()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-lg text-[10px] font-bold disabled:opacity-50"
                >
                  发送
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
