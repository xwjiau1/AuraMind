import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Plus, Search, Tag, Trash2 } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function Memos() {
  const [memos, setMemos] = useState<any[]>([]);
  const [newMemo, setNewMemo] = useState('');
  const [newTags, setNewTags] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetch('/api/records?type=memo')
      .then((res) => res.json())
      .then((data) => setMemos(data));
  }, []);

  const handleAddMemo = async () => {
    if (!newMemo.trim()) return;

    const tagsArray = newTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const res = await fetch('/api/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'memo',
        content: newMemo,
        date: new Date().toISOString(),
        tags: tagsArray,
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setMemos([data, ...memos]);
      setNewMemo('');
      setNewTags('');
    }
  };

  const handleDeleteMemo = async (id: string) => {
    const res = await fetch(`/api/records/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setMemos(memos.filter(m => m.id !== id));
    }
  };

  const filteredMemos = memos.filter(
    (m) =>
      m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      JSON.parse(m.tags || '[]').some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <div className="space-y-8 pb-20">
      <header>
        <h1 className="text-4xl font-serif font-medium tracking-tight text-[#1b5e20]">Memos</h1>
        <p className="text-[#43a047] mt-2">Capture your fragmented inspirations.</p>
      </header>

      {/* Input Area */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-6"
      >
        <textarea
          value={newMemo}
          onChange={(e) => setNewMemo(e.target.value)}
          placeholder="What's on your mind?"
          className="w-full bg-transparent border-none resize-none focus:ring-0 text-lg placeholder:text-[#a5d6a7] outline-none min-h-[100px] text-[#1b5e20]"
        />
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-[#a5d6a7]/40">
          <div className="flex items-center gap-2 flex-1 mr-4">
            <Tag size={16} className="text-[#66bb6a]" />
            <input
              type="text"
              value={newTags}
              onChange={(e) => setNewTags(e.target.value)}
              placeholder="Tags (comma separated)"
              className="bg-transparent border-none text-sm focus:ring-0 outline-none w-full text-[#388e3c] placeholder:text-[#a5d6a7]"
            />
          </div>
          <button
            onClick={handleAddMemo}
            disabled={!newMemo.trim()}
            className="flex items-center gap-2 px-5 py-2.5 btn-primary disabled:opacity-50 disabled:hover:transform-none text-sm font-medium"
          >
            <Plus size={16} />
            Save Memo
          </button>
        </div>
      </motion.div>

      {/* Search and Filter */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-[#66bb6a]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search memos or tags..."
            className="w-full pl-11 pr-4 py-3 glass-card text-sm focus:outline-none focus:ring-2 focus:ring-[#66bb6a]/50 text-[#1b5e20] placeholder:text-[#a5d6a7]"
          />
        </div>
      </div>

      {/* Memo Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMemos.map((memo, idx) => (
          <motion.div
            key={memo.id}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="glass-card glass-card-hover p-6 flex flex-col group relative"
          >
            <button
              onClick={() => handleDeleteMemo(memo.id)}
              className="absolute top-4 right-4 text-[#a5d6a7] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <Trash2 size={16} />
            </button>
            <p className="text-[#2e7d32] flex-1 whitespace-pre-wrap pr-6 leading-relaxed">{memo.content}</p>
            <div className="mt-6 flex items-center justify-between">
              <span className="text-xs text-[#66bb6a]">{formatDate(memo.date)}</span>
              <div className="flex flex-wrap gap-1 justify-end">
                {JSON.parse(memo.tags || '[]').map((tag: string) => (
                  <span
                    key={tag}
                    className="px-2.5 py-1 bg-[#e8f5e9] text-[#2e7d32] rounded-full text-[10px] font-medium border border-[#c8e6c9]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
