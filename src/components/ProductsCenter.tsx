import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { Product } from '../types';
import { Search, Plus, Trash2, Edit, ChevronRight, Save, Eye, EyeOff, Upload, Download, Check } from 'lucide-react';

export const ProductsCenter: React.FC = () => {
  const { products, addProduct, updateProduct, deleteProduct } = useAppState();
  const [activeTab, setActiveTab] = useState<'list' | 'add' | 'edit'>('list');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchVal, setSearchVal] = useState('');
  
  // Create / Edit Form Parameters
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(0);
  const [comparePrice, setComparePrice] = useState(0);
  const [costPrice, setCostPrice] = useState(0);
  const [sku, setSku] = useState('');
  const [barcode, setBarcode] = useState('');
  const [inventory, setInventory] = useState(10);
  const [category, setCategory] = useState('Furniture');
  const [imageUrl, setImageUrl] = useState('');
  const [status, setStatus] = useState<'active' | 'draft'>('active');

  const [filterCategory, setFilterCategory] = useState('all');

  const filteredProducts = products.filter(p => {
    const matchSearch = p.title.toLowerCase().includes(searchVal.toLowerCase()) || 
                        p.sku.toLowerCase().includes(searchVal.toLowerCase());
    const matchCat = filterCategory === 'all' || p.category === filterCategory;
    return matchSearch && matchCat;
  });

  const categories = ['Furniture', 'Smart Home', 'Accessories', 'Electronics'];

  const resetForm = () => {
    setTitle('');
    setDescription('');
    setPrice(0);
    setComparePrice(0);
    setCostPrice(0);
    setSku('');
    setBarcode('');
    setInventory(10);
    setCategory('Furniture');
    setImageUrl('');
    setStatus('active');
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || price <= 0 || !sku) return;
    addProduct({
      title,
      description,
      price,
      compareAtPrice: comparePrice || undefined,
      costPrice,
      sku,
      barcode: barcode || Math.floor(1000000000000 + Math.random() * 900000000000).toString(),
      inventory,
      images: imageUrl ? [imageUrl] : ['https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400'],
      category,
      collections: ['Best Sellers'],
      status,
      options: [],
      variants: []
    });
    resetForm();
    setActiveTab('list');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;
    const updated: Product = {
      ...editingProduct,
      title,
      description,
      price,
      compareAtPrice: comparePrice || undefined,
      costPrice,
      sku,
      barcode,
      inventory,
      category,
      status,
      images: imageUrl ? [imageUrl] : editingProduct.images
    };
    updateProduct(updated);
    resetForm();
    setEditingProduct(null);
    setActiveTab('list');
  };

  const startEdit = (p: Product) => {
    setEditingProduct(p);
    setTitle(p.title);
    setDescription(p.description);
    setPrice(p.price);
    setComparePrice(p.compareAtPrice || 0);
    setCostPrice(p.costPrice);
    setSku(p.sku);
    setBarcode(p.barcode);
    setInventory(p.inventory);
    setCategory(p.category);
    setImageUrl(p.images[0] || '');
    setStatus(p.status === 'archived' ? 'draft' : p.status as 'active' | 'draft');
    setActiveTab('edit');
  };

  const handleImportMock = () => {
    const items = [
      { title: '天鹅绒软包极简单人椅', sku: 'ARM-CHAIR-V1', price: 1800, cost: 650, cat: 'Furniture' },
      { title: '全景声客厅智能同步音响', sku: 'SMR-SOUND-90', price: 999, cost: 320, cat: 'Smart Home' },
      { title: '全钻防滑高透玻璃保温壶', sku: 'HY-GLASS-V3', price: 120, cost: 25, cat: 'Accessories' }
    ];
    items.forEach(item => {
      addProduct({
        title: item.title,
        description: '大盘极简物料导入。',
        price: item.price,
        costPrice: item.cost,
        sku: item.sku,
        barcode: Math.floor(1000000000000 + Math.random() * 900000000000).toString(),
        inventory: 200,
        images: ['https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400'],
        category: item.cat,
        collections: ['New Arrivals'],
        status: 'active',
        options: [],
        variants: []
      });
    });
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            商品中心
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            设置商品定价、SKU条码、管控安全库存阈值
          </p>
        </div>
        <div className="flex gap-2">
          <button 
            type="button"
            onClick={() => { setActiveTab('list'); setEditingProduct(null); }}
            className={`text-[10px] px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'list' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-850'
            }`}
          >
            全部商品
          </button>
          <button 
            type="button"
            onClick={() => { resetForm(); setActiveTab('add'); }}
            className={`text-[10px] px-3 py-1.5 font-bold rounded-lg transition ${
              activeTab === 'add' ? 'bg-indigo-600 text-white' : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-850'
            }`}
          >
            新添商品
          </button>
          <button 
            type="button"
            onClick={handleImportMock}
            className="text-[10px] px-3 py-1.5 font-bold rounded-lg bg-emerald-950 text-emerald-400 border border-emerald-900"
          >
            快捷导入
          </button>
        </div>
      </div>

      {activeTab === 'list' ? (
        <div className="bg-slate-900 rounded-xl border border-slate-850 overflow-hidden">
          <div className="p-4 border-b border-slate-850 bg-slate-950 flex flex-col sm:flex-row gap-3 justify-between items-center text-[10px]">
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-3.5 w-3.5 text-slate-500" />
              <input 
                type="text" 
                value={searchVal}
                onChange={e => setSearchVal(e.target.value)}
                placeholder="搜索标题、货号SKU..."
                className="w-full text-[10px] pl-9 pr-4 py-2 bg-slate-900 border border-slate-850 rounded-xl text-slate-200 focus:outline-none focus:border-indigo-500"
              />
            </div>
            <div className="flex gap-1.5">
              <button 
                type="button"
                onClick={() => setFilterCategory('all')}
                className={`text-[8px] px-2.5 py-1 rounded-lg font-bold border ${
                  filterCategory === 'all' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-950 text-slate-400 border-slate-850'
                }`}
              >
                全部
              </button>
              {categories.map(cat => (
                <button 
                  type="button"
                  key={cat}
                  onClick={() => setFilterCategory(cat)}
                  className={`text-[8px] px-2.5 py-1 rounded-lg font-bold border ${
                    filterCategory === cat ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-950 text-slate-400 border-slate-850'
                  }`}
                >
                  {cat === 'Furniture' ? '家具' : cat === 'Smart Home' ? '智能家居' : cat === 'Accessories' ? '配件' : '电子设备'}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 p-4 text-[10px]">
            {filteredProducts.map(p => (
              <div key={p.id} className="border border-slate-850 rounded-xl p-3 flex flex-col justify-between hover:border-slate-700 transition bg-slate-900 relative group">
                <div className="space-y-3">
                  <div className="relative h-32 w-full overflow-hidden rounded-lg bg-slate-950">
                    <img 
                      src={p.images[0] || 'https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&q=80&w=400'} 
                      alt={p.title} 
                      className="h-full w-full object-cover group-hover:scale-102 transition duration-300"
                    />
                    <span className="absolute top-2.5 right-2.5 text-[8px] font-black px-1.5 py-0.2 rounded-md bg-indigo-950 text-indigo-400 border border-indigo-900">
                      {p.status === 'active' ? '在售' : '草稿'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[8px] font-bold uppercase text-indigo-400 bg-indigo-950/40 border border-indigo-900 px-2 py-0.5 rounded">
                      {p.category}
                    </span>
                    <h3 className="text-xs font-bold text-slate-200 mt-2 truncate">{p.title}</h3>
                    <p className="text-[10px] text-slate-500 mt-0.5 truncate">{p.description}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-850 mt-3 flex justify-between items-center font-mono">
                  <div>
                    <p className="text-[8px] text-slate-500">定价标售</p>
                    <span className="text-xs font-black text-slate-200">¥{p.price}</span>
                  </div>

                  <div className="text-right">
                    <p className="text-[8px] text-slate-500">安全库存</p>
                    <span className={`text-[10px] font-extrabold ${p.inventory <= 5 ? 'text-rose-400' : 'text-slate-300'}`}>
                      {p.inventory} 件
                    </span>
                  </div>
                </div>

                {/* Operations */}
                <div className="absolute inset-0 bg-slate-950/60 rounded-xl backdrop-blur-xs opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-3 z-20">
                  <button 
                    onClick={() => startEdit(p)}
                    className="px-2.5 py-1 bg-indigo-600 rounded text-slate-100 hover:bg-indigo-700 text-[10px] font-bold"
                  >
                    修改
                  </button>
                  <button 
                    onClick={() => deleteProduct(p.id)}
                    className="px-2.5 py-1 bg-rose-950 rounded text-rose-400 border border-rose-900 text-[10px] font-bold hover:bg-rose-900 hover:text-white"
                  >
                    归档
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-850 max-w-4xl mx-auto">
          <h3 className="font-bold text-slate-100 text-xs mb-4">
            {activeTab === 'add' ? '新增录入商品' : `修改商品物料: ${editingProduct?.title}`}
          </h3>

          <form onSubmit={activeTab === 'add' ? handleAddSubmit : handleEditSubmit} className="space-y-4 text-[10px]">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <input 
                  type="text" 
                  required 
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="商品标题或属性文案*"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />

                <textarea 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="请输入商品在大盘介绍页面展示的具体细节描述..."
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />

                <div className="grid grid-cols-2 gap-3">
                  <select 
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-250 focus:outline-none focus:border-indigo-500"
                  >
                    {categories.map(c => (
                      <option key={c} value={c}>{c === 'Furniture' ? '家具' : c === 'Smart Home' ? '智能家居' : c === 'Accessories' ? '配件' : '电子设备'}</option>
                    ))}
                  </select>
                  <select 
                    value={status}
                    onChange={e => setStatus(e.target.value as 'active' | 'draft')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-250 focus:outline-none focus:border-indigo-500"
                  >
                    <option value="active">普通在售</option>
                    <option value="draft">暂存草稿</option>
                  </select>
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid grid-cols-3 gap-2">
                  <input 
                    type="number" 
                    required 
                    value={price}
                    onChange={e => setPrice(Number(e.target.value))}
                    placeholder="售价"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="number" 
                    value={comparePrice}
                    onChange={e => setComparePrice(Number(e.target.value))}
                    placeholder="原划线价"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="number" 
                    value={costPrice}
                    onChange={e => setCostPrice(Number(e.target.value))}
                    placeholder="进货成本"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="text" 
                    required 
                    value={sku}
                    onChange={e => setSku(e.target.value)}
                    placeholder="货号 SKU*"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="text" 
                    value={barcode}
                    onChange={e => setBarcode(e.target.value)}
                    placeholder="条形条码"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="number" 
                    value={inventory}
                    onChange={e => setInventory(Number(e.target.value))}
                    placeholder="库存量数"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="text" 
                    value={imageUrl}
                    onChange={e => setImageUrl(e.target.value)}
                    placeholder="商品首图URL"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-850 pt-3 flex justify-end gap-2">
              <button 
                type="button" 
                onClick={() => { setActiveTab('list'); setEditingProduct(null); }}
                className="bg-slate-950 border border-slate-800 text-slate-400 font-bold px-3 py-1.5 rounded-xl text-[10px]"
              >
                取消
              </button>
              <button 
                type="submit" 
                className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-4 py-1.5 rounded-xl text-[10px] flex items-center gap-1"
              >
                保存物料
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
