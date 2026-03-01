import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import { motion, AnimatePresence } from 'motion/react';
import { Plus, Calendar as CalendarIcon, Clock, Activity, Sparkles, Leaf, Sun, Cloud, Coffee, X } from 'lucide-react';
import { formatDate } from '../lib/utils';

const MOOD_ICONS = ['🍃', '☀️', '☁️', '🌧️', '⭐', '🔥', '☕', '💡', '🎵'];

export default function Dashboard() {
  const [records, setRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isMoodModalOpen, setIsMoodModalOpen] = useState(false);
  const [newMoodText, setNewMoodText] = useState('');
  const [selectedMoodIcon, setSelectedMoodIcon] = useState(MOOD_ICONS[0]);
  const [isSavingMood, setIsSavingMood] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/records')
      .then((res) => res.json())
      .then((data) => {
        setRecords(data);
        setIsLoading(false);
      });
  }, []);

  const recentMemos = records.filter((r) => r.type === 'memo').slice(0, 3);
  const recentDiary = records.filter((r) => r.type === 'diary').slice(0, 2);
  const moodRecords = records.filter((r) => r.type === 'mood').slice(0, 5);

  const handleAddMood = async () => {
    if (!newMoodText.trim()) return;
    setIsSavingMood(true);

    const res = await fetch('/api/records', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        type: 'mood',
        content: newMoodText,
        date: new Date().toISOString(),
        metadata: { icon: selectedMoodIcon },
      }),
    });

    if (res.ok) {
      const data = await res.json();
      setRecords([data, ...records]);
      setIsMoodModalOpen(false);
      setNewMoodText('');
      setSelectedMoodIcon(MOOD_ICONS[0]);
    }
    setIsSavingMood(false);
  };

  // Mock photos for the Gallery Wall
  const photos = [
    { id: 1, url: 'https://picsum.photos/seed/mint1/400/600', height: 'h-64' },
    { id: 2, url: 'https://picsum.photos/seed/mint2/400/400', height: 'h-40' },
    { id: 3, url: 'https://picsum.photos/seed/mint3/400/500', height: 'h-52' },
    { id: 4, url: 'https://picsum.photos/seed/mint4/400/300', height: 'h-32' },
    { id: 5, url: 'https://picsum.photos/seed/mint5/400/700', height: 'h-72' },
  ];

  return (
    <div className="space-y-10 pb-20">
      {/* Hero Section */}
      <motion.section 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-[#c8e6c9]/60 to-[#e8f5e9] p-10 border border-[#a5d6a7]/40 shadow-sm"
      >
        <div className="absolute top-0 right-0 -mt-10 -mr-10 w-64 h-64 bg-[#a5d6a7]/30 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-0 -mb-10 -ml-10 w-48 h-48 bg-[#81c784]/20 rounded-full blur-2xl" />
        
        <div className="relative z-10 flex flex-col items-center text-center space-y-4">
          <motion.div 
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="w-16 h-16 bg-white/60 backdrop-blur-md rounded-full flex items-center justify-center shadow-sm border border-[#a5d6a7]/50 text-[#4caf50]"
          >
            <Sparkles size={28} />
          </motion.div>
          <h1 className="text-4xl md:text-5xl font-serif font-medium text-[#1b5e20] tracking-tight">
            欢迎来到我的精神角落
          </h1>
          <p className="text-[#388e3c] max-w-lg text-lg">
            在这里，记录你的每一次呼吸、每一个灵感，让思绪在绿意中自由生长。
          </p>
        </div>
      </motion.section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Stats & Mood Board */}
        <div className="lg:col-span-1 space-y-8">
          
          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-card p-5 flex flex-col items-center justify-center text-center"
            >
              <Activity size={24} className="text-[#4caf50] mb-2" />
              <p className="text-3xl font-light text-[#1b5e20]">{records.length}</p>
              <h3 className="text-xs font-medium text-[#43a047] uppercase tracking-wider mt-1">Total Records</h3>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-card p-5 flex flex-col items-center justify-center text-center"
            >
              <Clock size={24} className="text-[#66bb6a] mb-2" />
              <p className="text-3xl font-light text-[#1b5e20]">
                {records.filter((r) => new Date(r.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
              </p>
              <h3 className="text-xs font-medium text-[#43a047] uppercase tracking-wider mt-1">Last 7 Days</h3>
            </motion.div>
          </div>

          {/* Mood Board */}
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h2 className="text-xl font-serif text-[#1b5e20]">日常心情</h2>
              <button 
                onClick={() => setIsMoodModalOpen(true)}
                className="text-sm text-[#4caf50] hover:text-[#2e7d32] transition-colors"
              >
                记录心情
              </button>
            </div>
            <div className="space-y-3">
              {isLoading ? (
                <div className="animate-pulse space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-16 bg-white/40 rounded-[24px]" />
                  ))}
                </div>
              ) : moodRecords.length > 0 ? (
                moodRecords.map((mood, idx) => {
                  const meta = JSON.parse(mood.metadata || '{"icon":"🍃"}');
                  return (
                    <motion.div
                      key={mood.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + idx * 0.1 }}
                      className="glass-card glass-card-hover p-4 flex items-start gap-4 cursor-pointer"
                    >
                      <div className="w-10 h-10 rounded-full bg-white/80 flex items-center justify-center shrink-0 shadow-sm text-xl">
                        {meta.icon}
                      </div>
                      <div>
                        <p className="text-sm text-[#2e7d32] leading-relaxed">{mood.content}</p>
                        <span className="text-xs text-[#66bb6a] mt-2 block">{formatDate(mood.date)}</span>
                      </div>
                    </motion.div>
                  );
                })
              ) : (
                <p className="text-sm text-[#66bb6a] italic px-2">还没有记录过心情，点击右上角记录吧。</p>
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Gallery & Recent */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Gallery Wall */}
          <section>
            <div className="flex items-center justify-between mb-4 px-2">
              <h2 className="text-xl font-serif text-[#1b5e20]">精美照片墙</h2>
              <button className="text-sm text-[#4caf50] hover:text-[#2e7d32] transition-colors">上传照片</button>
            </div>
            <div className="columns-2 md:columns-3 gap-4 space-y-4">
              {photos.map((photo, idx) => (
                <motion.div
                  key={photo.id}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 + idx * 0.1 }}
                  className={`relative overflow-hidden rounded-[24px] break-inside-avoid group cursor-pointer ${photo.height}`}
                >
                  <img 
                    src={photo.url} 
                    alt="Gallery" 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </motion.div>
              ))}
            </div>
          </section>

          {/* Recent Records */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            {/* Recent Memos */}
            <section>
              <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="text-xl font-serif text-[#1b5e20]">近期备忘</h2>
                <button onClick={() => navigate('/memos')} className="text-sm text-[#4caf50] hover:text-[#2e7d32] transition-colors">查看全部</button>
              </div>
              <div className="space-y-3">
                {isLoading ? (
                  <div className="animate-pulse space-y-3">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-24 bg-white/40 rounded-[24px]" />
                    ))}
                  </div>
                ) : recentMemos.length > 0 ? (
                  recentMemos.map((memo, idx) => (
                    <motion.div
                      key={memo.id}
                      onClick={() => navigate('/memos')}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + idx * 0.1 }}
                      className="glass-card glass-card-hover p-5 cursor-pointer"
                    >
                      <p className="text-sm text-[#2e7d32] line-clamp-2">{memo.content}</p>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-xs text-[#66bb6a]">{formatDate(memo.date)}</span>
                      </div>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-sm text-[#66bb6a] italic px-2">暂无备忘录。</p>
                )}
              </div>
            </section>

            {/* Recent Diary */}
            <section>
              <div className="flex items-center justify-between mb-4 px-2">
                <h2 className="text-xl font-serif text-[#1b5e20]">深度日记</h2>
                <button onClick={() => navigate('/diary')} className="text-sm text-[#4caf50] hover:text-[#2e7d32] transition-colors">写日记</button>
              </div>
              <div className="space-y-3">
                {isLoading ? (
                  <div className="animate-pulse space-y-3">
                    {[1].map((i) => (
                      <div key={i} className="h-32 bg-white/40 rounded-[24px]" />
                    ))}
                  </div>
                ) : recentDiary.length > 0 ? (
                  recentDiary.map((entry, idx) => (
                    <motion.div
                      key={entry.id}
                      onClick={() => navigate('/diary')}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.6 + idx * 0.1 }}
                      className="glass-card glass-card-hover p-5 cursor-pointer bg-gradient-to-br from-white/60 to-[#e8f5e9]/60"
                    >
                      <h3 className="font-serif font-medium text-[#1b5e20] mb-2">{formatDate(entry.date)}</h3>
                      <p className="text-sm text-[#388e3c] line-clamp-3 leading-relaxed">{entry.content}</p>
                    </motion.div>
                  ))
                ) : (
                  <p className="text-sm text-[#66bb6a] italic px-2">暂无日记。</p>
                )}
              </div>
            </section>
          </div>

        </div>
      </div>

      {/* Mood Modal */}
      <AnimatePresence>
        {isMoodModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="glass-card w-full max-w-md p-6 shadow-2xl bg-white/80"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-serif font-medium text-[#1b5e20]">记录此刻心情</h3>
                <button 
                  onClick={() => setIsMoodModalOpen(false)}
                  className="text-[#66bb6a] hover:text-[#2e7d32] transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-6">
                <div>
                  <label className="text-sm font-medium text-[#388e3c] block mb-3">选择一个图标</label>
                  <div className="flex flex-wrap gap-2">
                    {MOOD_ICONS.map(icon => (
                      <button
                        key={icon}
                        onClick={() => setSelectedMoodIcon(icon)}
                        className={`w-10 h-10 rounded-full text-xl flex items-center justify-center transition-all ${
                          selectedMoodIcon === icon 
                            ? 'bg-[#4caf50] text-white shadow-md scale-110' 
                            : 'bg-white/60 hover:bg-[#e8f5e9] border border-[#a5d6a7]/40'
                        }`}
                      >
                        {icon}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium text-[#388e3c] block mb-2">写点什么...</label>
                  <textarea
                    value={newMoodText}
                    onChange={(e) => setNewMoodText(e.target.value)}
                    placeholder="今天发生了什么有趣的事？"
                    className="w-full bg-white/50 border border-[#a5d6a7]/50 rounded-xl p-3 focus:outline-none focus:ring-2 focus:ring-[#66bb6a]/50 text-[#1b5e20] placeholder:text-[#a5d6a7] resize-none h-24"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    onClick={() => setIsMoodModalOpen(false)}
                    className="px-4 py-2 text-sm font-medium text-[#4caf50] hover:bg-[#e8f5e9] rounded-xl transition-colors"
                  >
                    取消
                  </button>
                  <button
                    onClick={handleAddMood}
                    disabled={!newMoodText.trim() || isSavingMood}
                    className="px-6 py-2 btn-primary text-sm font-medium disabled:opacity-50"
                  >
                    {isSavingMood ? '保存中...' : '保存心情'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
