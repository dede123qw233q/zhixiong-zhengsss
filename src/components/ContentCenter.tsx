import React, { useState } from 'react';
import { useAppState } from '../context/AppContext';
import { BlogArticle } from '../types';
import { BookOpen, Edit, Plus, FileText, ChevronRight, Check } from 'lucide-react';

export const ContentCenter: React.FC = () => {
  const { blogs, addBlog } = useAppState();
  const [activeTab, setActiveTab] = useState<'blogs' | 'pages'>('blogs');
  const [isCreatingBlog, setIsCreatingBlog] = useState(false);
  
  // Blog form parameters
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('品牌团队');
  const [tags, setTags] = useState('空间设计, 美学');
  const [content, setContent] = useState('');
  const [cover, setCover] = useState('');

  const handleBlogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) return;
    addBlog({
      title,
      author,
      content,
      tags: tags.split(',').map(t => t.trim()),
      coverImage: cover || 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=400',
      status: 'published'
    });
    setTitle('');
    setContent('');
    setIsCreatingBlog(false);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto text-slate-200">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 p-5 rounded-2xl border border-slate-850">
        <div>
          <h2 className="text-sm font-black text-slate-100 flex items-center gap-1.5">
            内容空间
          </h2>
          <p className="text-slate-400 text-[10px] mt-1">
            发布品牌美学推文，建立网站合规政策模板
          </p>
        </div>
        <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-850 font-bold text-[10px]">
          <button 
            type="button"
            onClick={() => setActiveTab('blogs')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'blogs' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            品牌故事
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('pages')}
            className={`px-3 py-1.5 rounded-lg transition-all ${
              activeTab === 'pages' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            合规文书 
          </button>
        </div>
      </div>

      {activeTab === 'blogs' ? (
        <div className="space-y-6">
          <div className="flex justify-end">
            <button 
              type="button"
              onClick={() => setIsCreatingBlog(!isCreatingBlog)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1.5 rounded-lg text-[10px] font-bold flex items-center gap-1"
            >
              <Plus className="h-3.5 w-3.5" /> 笔耕新叙事
            </button>
          </div>

          {isCreatingBlog && (
            <div className="bg-slate-900 p-5 rounded-xl border border-slate-850 max-w-xl mx-auto">
              <p className="font-bold text-slate-100 text-xs mb-3">全新品牌故事宣发</p>
              <form onSubmit={handleBlogSubmit} className="space-y-3 text-[10px]">
                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="text" 
                    required 
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder="推文主标题*"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="text" 
                    value={author}
                    onChange={e => setAuthor(e.target.value)}
                    placeholder="著作者"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <input 
                    type="text" 
                    value={tags}
                    onChange={e => setTags(e.target.value)}
                    placeholder="类别标签如：美学, 科技"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                  <input 
                    type="text" 
                    value={cover}
                    onChange={e => setCover(e.target.value)}
                    placeholder="封面图片URL"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                  />
                </div>

                <textarea 
                  required
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="请输入核心正文大段长文文案..."
                  rows={4}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg p-2 text-slate-200 focus:outline-none focus:border-indigo-500"
                />

                <div className="flex gap-2 justify-end">
                  <button 
                    type="button" 
                    onClick={() => setIsCreatingBlog(false)}
                    className="text-[10px] px-3 py-1 border border-slate-850 text-slate-400 rounded-lg"
                  >
                    取消
                  </button>
                  <button 
                    type="submit" 
                    className="text-[10px] px-3 py-1 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
                  >
                    立刻发表
                  </button>
                </div>
              </form>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-[10px]">
            {blogs.map(b => (
              <div key={b.id} className="bg-slate-900 border border-slate-850 rounded-xl overflow-hidden hover:border-slate-750 transition flex flex-col justify-between">
                <div>
                  <div className="h-32 w-full overflow-hidden bg-slate-950">
                    <img 
                      src={b.coverImage} 
                      alt={b.title} 
                      className="h-full w-full object-cover" 
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="flex gap-1 flex-wrap">
                      {b.tags.map((t, i) => (
                        <span key={i} className="text-[8px] bg-indigo-950 text-indigo-400 border border-indigo-900 px-1.5 py-0.2 rounded-md">
                          {t}
                        </span>
                      ))}
                    </div>
                    <h3 className="font-bold text-slate-200 text-xs line-clamp-1">{b.title}</h3>
                    <p className="text-slate-500 text-[10px] line-clamp-2 leading-relaxed">{b.content}</p>
                  </div>
                </div>

                <div className="p-4 border-t border-slate-850 bg-slate-950/20 flex justify-between items-center text-[9px] text-slate-500">
                  <span>发布：{b.author}</span>
                  <span>上线：{new Date(b.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="bg-slate-900 p-5 rounded-2xl border border-slate-850 space-y-4">
          <p className="font-bold text-slate-100 text-xs">大盘合规通用文书</p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-[10px]">
            {[
              { title: '无忧退换货服务', desc: '自签收15个自然日内符合复售标准的品类退。' },
              { title: '客户隐私权宪章', desc: '采用业界高规格SSL端对端信息物理隔离加密。' },
              { title: '运杂费与关税声明', desc: 'B2B/B2C大宗订单采用到付及CIF自动换算。' }
            ].map((p, idx) => (
              <div key={idx} className="p-4 bg-slate-950 border border-slate-850 rounded-xl hover:border-slate-750 transition space-y-2.5">
                <div className="h-7 w-7 bg-indigo-950 text-indigo-400 border border-indigo-900 rounded-lg flex items-center justify-center">
                  <FileText className="h-4 w-4" />
                </div>
                <div>
                  <h4 className="font-bold text-slate-200">{p.title}</h4>
                  <p className="text-[10px] text-slate-500 mt-1 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
