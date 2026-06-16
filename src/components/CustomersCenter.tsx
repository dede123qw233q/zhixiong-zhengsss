import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { Customer } from '../types';
import { Search, UserPlus, Mail, Phone, MapPin, Tag, Award, Edit, Check, Star } from 'lucide-react';

export const CustomersCenter: React.FC = () => {
  const { customers, addCustomer, updateCustomer } = useAppState();
  const [searchVal, setSearchVal] = useState('');
  const [selectedTagFilter, setSelectedTagFilter] = useState<'all' | 'VIP' | 'B2B Partner' | 'High Value'>('all');
  
  const [isCreating, setIsCreating] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('中国');
  const [city, setCity] = useState('');
  const [isVip, setIsVip] = useState(false);
  const [custTags, setCustTags] = useState('VIP');
  const [notes, setNotes] = useState('');

  const filteredCustomers = customers.filter(c => {
    const matchesSearch = c.name.toLowerCase().includes(searchVal.toLowerCase()) || 
                          c.email.toLowerCase().includes(searchVal.toLowerCase());
    const matchesTag = selectedTagFilter === 'all' || c.tags.includes(selectedTagFilter);
    return matchesSearch && matchesTag;
  });

  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !email) return;
    const tagsArr = custTags.split(',').map(t => t.trim()).filter(Boolean);
    if (isVip && !tagsArr.includes('VIP')) {
      tagsArr.push('VIP');
    }
    addCustomer({
      name,
      email,
      phone: phone || '13900000000',
      country,
      city: city || '北京',
      tags: tagsArr,
      avatar: `https://images.unsplash.com/photo-${1500000000000 + Math.floor(Math.random() * 900000)}?auto=format&fit=crop&q=80&w=150`,
      status: 'active',
      isVip,
      notes
    });

    setName('');
    setEmail('');
    setPhone('');
    setCity('');
    setIsVip(false);
    setCustTags('VIP');
    setNotes('');
    setIsCreating(false);
  };

  const toggleVipState = (c: Customer) => {
    const nextVip = !c.isVip;
    let nextTags = [...c.tags];
    if (nextVip && !nextTags.includes('VIP')) {
      nextTags.push('VIP');
    } else if (!nextVip) {
      nextTags = nextTags.filter(x => x !== 'VIP');
    }
    updateCustomer({
      ...c,
      isVip: nextVip,
      tags: nextTags
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            客户中心
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            管理系统用户，调整客户标签，精细客情维护
          </p>
        </div>
        <button 
          onClick={() => setIsCreating(!isCreating)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold"
        >
          新增客户
        </button>
      </div>

      {isCreating && (
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-850 max-w-xl mx-auto">
          <p className="font-bold text-slate-100 text-xs mb-3">新增客户资料</p>
          <form onSubmit={handleCreateCustomer} className="space-y-3 text-[10px]">
            <div className="grid grid-cols-2 gap-3">
              <input 
                type="text" 
                required 
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="名称"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
              <input 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="邮箱"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <input 
                type="text" 
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="手机号"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
              <input 
                type="text" 
                value={custTags}
                onChange={e => setCustTags(e.target.value)}
                placeholder="标签"
                className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex items-center gap-1.5">
              <input 
                type="checkbox" 
                id="check-vip"
                checked={isVip}
                onChange={e => setIsVip(e.target.checked)}
                className="h-3 w-3 text-indigo-600 focus:ring-indigo-500 border-slate-700 rounded bg-slate-950"
              />
              <label htmlFor="check-vip" className="text-[10px] font-bold text-slate-400">设为星标VIP会员</label>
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
                保存
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        <div className="bg-slate-900 p-4 rounded-xl border border-slate-850 space-y-3">
          <p className="font-extrabold text-[10px] uppercase text-slate-400">群组筛选</p>
          <div className="flex flex-col gap-1 text-[10px] text-slate-400">
            <button 
              onClick={() => setSelectedTagFilter('all')}
              className={`text-left px-2.5 py-1.5 rounded-lg transition ${
                selectedTagFilter === 'all' ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/40' : 'hover:bg-slate-850 hover:text-slate-200'
              }`}
            >
              全部客户 ({customers.length})
            </button>
            <button 
              onClick={() => setSelectedTagFilter('VIP')}
              className={`text-left px-2.5 py-1.5 rounded-lg transition ${
                selectedTagFilter === 'VIP' ? 'bg-indigo-950 text-indigo-400 border border-indigo-900/40' : 'hover:bg-slate-850 hover:text-slate-200'
              }`}
            >
              VIP尊贵会员 ({customers.filter(c => c.isVip).length})
            </button>
          </div>
        </div>

        <div className="lg:col-span-3 space-y-4">
          <div className="relative max-w-xs">
            <Search className="absolute left-3 top-2 w-3.5 h-3.5 text-slate-500" />
            <input 
              type="text" 
              value={searchVal}
              onChange={e => setSearchVal(e.target.value)}
              placeholder="搜索客户姓名或邮箱..."
              className="w-full text-[10px] pl-9 pr-4 py-2 bg-slate-900 border border-slate-850 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {filteredCustomers.map(c => (
              <div key={c.id} className="bg-slate-900 p-4 rounded-xl border border-slate-850 flex flex-col justify-between hover:border-slate-750 transition">
                <div className="space-y-3">
                  <div className="flex justify-between items-start">
                    <div className="flex gap-2">
                      <img 
                        src={c.avatar} 
                        alt={c.name} 
                        className="w-8 h-8 object-cover rounded-full bg-slate-950 border border-slate-800 shrink-0" 
                      />
                      <div>
                        <h4 className="text-[11px] font-extrabold text-slate-200 flex items-center gap-1">
                          {c.name}
                          {c.isVip && <Star className="h-3 w-3 text-amber-500 fill-amber-500 shrink-0" />}
                        </h4>
                        <p className="text-[9px] text-slate-500">{c.email}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => toggleVipState(c)}
                      className={`text-[8px] font-black uppercase px-2 py-0.5 border rounded-md transition ${
                        c.isVip ? 'bg-amber-950 border-amber-900 text-amber-400' : 'bg-slate-950 border-slate-800 text-slate-500'
                      }`}
                    >
                      {c.isVip ? '星标客户' : '标记星标'}
                    </button>
                  </div>

                  <div className="text-[10px] text-slate-400 space-y-1">
                    <p>电话: {c.phone}</p>
                    <p>地区: {c.city}, {c.country}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-850 mt-3 flex justify-between items-center">
                  <div className="flex flex-wrap gap-1">
                    {c.tags.map((t, idx) => (
                      <span key={idx} className="text-[8px] bg-slate-950 text-slate-400 border border-slate-850 px-1.5 py-0.2 rounded-full">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="text-right">
                    <p className="text-[8px] text-slate-500 font-bold">总订单金额</p>
                    <p className="text-[11px] font-black text-slate-200">¥{c.totalSpent}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
