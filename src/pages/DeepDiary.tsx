import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Save, Calendar, Loader2, Trash2 } from 'lucide-react';
import { formatDate } from '../lib/utils';

export default function DeepDiary() {
  const [entries, setEntries] = useState<any[]>([]);
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [activeEntry, setActiveEntry] = useState<any | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    fetch('/api/records?type=diary')
      .then((res) => res.json())
      .then((data) => setEntries(data));

    // Simple typewriter sound effect (mocked for now)
    audioRef.current = new Audio('https://www.soundjay.com/button/sounds/button-3.mp3');
    audioRef.current.volume = 0.1;
  }, []);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== 'Enter' && e.key !== 'Backspace' && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    const res = await fetch(`/api/records/${id}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setEntries(entries.filter(entry => entry.id !== id));
      if (activeEntry?.id === id) {
        setContent('');
        setActiveEntry(null);
      }
    }
  };

  const handleSave = async () => {
    if (!content.trim()) return;
    setIsSaving(true);

    if (activeEntry) {
      const res = await fetch(`/api/records/${activeEntry.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content,
          tags: activeEntry.tags,
          metadata: activeEntry.metadata,
        }),
      });

      if (res.ok) {
        setEntries(entries.map(e => e.id === activeEntry.id ? { ...e, content } : e));
        setContent('');
        setActiveEntry(null);
      }
    } else {
      const res = await fetch('/api/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: 'diary',
          content,
          date: new Date().toISOString(),
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setEntries([data, ...entries]);
        setContent('');
        setActiveEntry(null);
      }
    }
    setIsSaving(false);
  };

  return (
    <div className="h-full flex flex-col relative pb-20">
      <header className="flex items-center justify-between mb-8 z-10">
        <div>
          <h1 className="text-4xl font-serif font-medium tracking-tight text-[#1b5e20]">Deep Diary</h1>
          <p className="text-[#43a047] mt-2">Immersive reflection space.</p>
        </div>
        <div className="flex gap-3">
          {activeEntry && (
            <button
              onClick={() => {
                setContent('');
                setActiveEntry(null);
              }}
              className="px-5 py-2.5 btn-secondary text-sm font-medium"
            >
              New Entry
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!content.trim() || isSaving}
            className="flex items-center gap-2 px-5 py-2.5 btn-primary text-sm font-medium disabled:opacity-50 disabled:hover:transform-none"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            {activeEntry ? 'Update Entry' : 'Save Entry'}
          </button>
        </div>
      </header>

      {/* Immersive Editor */}
      <motion.div
        className="flex-1 glass-card p-10 relative overflow-hidden z-10 min-h-[400px]"
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
      >
        {/* Breathing background gradient */}
        <motion.div
          className="absolute inset-0 opacity-30 pointer-events-none"
          animate={{
            background: [
              'radial-gradient(circle at 20% 50%, rgba(165, 214, 167, 0.4), transparent 50%)',
              'radial-gradient(circle at 80% 50%, rgba(129, 199, 132, 0.4), transparent 50%)',
              'radial-gradient(circle at 20% 50%, rgba(165, 214, 167, 0.4), transparent 50%)',
            ],
          }}
          transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
        />

        <div className="h-full flex flex-col relative z-10">
          <div className="flex items-center gap-2 text-[#66bb6a] mb-6">
            <Calendar size={16} />
            <span className="text-sm font-medium">{formatDate(new Date())}</span>
          </div>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Start typing your thoughts..."
            className="flex-1 w-full bg-transparent border-none resize-none focus:ring-0 text-xl leading-relaxed text-[#1b5e20] placeholder:text-[#a5d6a7] outline-none font-serif"
            spellCheck={false}
          />
        </div>
      </motion.div>

      {/* Previous Entries Sidebar/Drawer (Simplified as a list below for now) */}
      <div className="mt-12 z-10">
        <h2 className="text-xl font-serif text-[#1b5e20] mb-6">Past Reflections</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {entries.map((entry, idx) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ delay: idx * 0.1 }}
                className="glass-card glass-card-hover p-6 cursor-pointer group"
                onClick={() => {
                  setContent(entry.content);
                  setActiveEntry(entry);
                }}
              >
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-medium text-[#66bb6a]">{formatDate(entry.date)}</span>
                  <button
                    onClick={(e) => handleDelete(e, entry.id)}
                    className="text-[#a5d6a7] hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <p className="text-[#2e7d32] line-clamp-4 font-serif leading-relaxed">
                  {entry.content}
                </p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
