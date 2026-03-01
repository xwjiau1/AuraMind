import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Send, X, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function FluidBall() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');
  const [history, setHistory] = useState<{ role: 'user' | 'ai'; content: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [history]);

  const handleSend = async () => {
    if (!message.trim()) return;

    const newHistory = [...history, { role: 'user' as const, content: message }];
    setHistory(newHistory);
    setMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, history: newHistory }),
      });

      if (!response.ok) throw new Error('Failed to get response');

      const data = await response.json();
      setHistory((prev) => [...prev, { role: 'ai', content: data.response }]);
    } catch (error) {
      console.error('Chat error:', error);
      setHistory((prev) => [...prev, { role: 'ai', content: 'Sorry, I encountered an error.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <motion.button
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-gradient-to-br from-[#4caf50] to-[#2e7d32] text-white shadow-lg shadow-[#4caf50]/30 flex items-center justify-center z-50 hover:scale-105 active:scale-95 transition-transform"
        onClick={() => setIsOpen(!isOpen)}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
      >
        <Sparkles size={24} />
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-28 right-8 w-96 h-[500px] glass-card shadow-2xl flex flex-col z-50 overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-[#a5d6a7]/40 bg-white/40">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#4caf50] to-[#2e7d32] flex items-center justify-center text-white">
                  <Sparkles size={16} />
                </div>
                <div>
                  <h3 className="font-medium text-sm text-[#1b5e20]">Aura Assistant</h3>
                  <p className="text-xs text-[#43a047]">Always here to help</p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-[#4caf50] hover:text-[#1b5e20] rounded-full hover:bg-white/50 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {history.length === 0 && (
                <div className="text-center text-[#43a047] text-sm mt-10">
                  Hi! I'm Aura. I can help you analyze your recent records, summarize your thoughts, or just chat.
                </div>
              )}
              {history.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ type: 'spring', damping: 20, stiffness: 300 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] p-3 rounded-2xl text-sm ${
                      msg.role === 'user'
                        ? 'bg-[#2e7d32] text-white rounded-tr-sm'
                        : 'bg-white/80 text-[#1b5e20] rounded-tl-sm border border-[#a5d6a7]/30'
                    }`}
                  >
                    {msg.role === 'ai' ? (
                      <div className="prose prose-sm prose-p:leading-relaxed max-w-none text-[#1b5e20]">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    ) : (
                      msg.content
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-white/80 p-3 rounded-2xl rounded-tl-sm text-[#43a047] flex items-center gap-2 border border-[#a5d6a7]/30">
                    <Loader2 size={16} className="animate-spin" />
                    <span className="text-xs">Thinking...</span>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 border-t border-[#a5d6a7]/40 bg-white/40">
              <div className="relative flex items-center">
                <input
                  type="text"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  placeholder="Ask Aura anything..."
                  className="w-full pl-4 pr-12 py-3 rounded-xl border border-[#a5d6a7]/50 bg-white/80 text-sm focus:outline-none focus:ring-2 focus:ring-[#66bb6a]/50 transition-all text-[#1b5e20] placeholder:text-[#a5d6a7]"
                />
                <button
                  onClick={handleSend}
                  disabled={!message.trim() || isLoading}
                  className="absolute right-2 p-2 text-[#4caf50] hover:text-[#2e7d32] disabled:opacity-50 disabled:hover:text-[#4caf50] transition-colors"
                >
                  <Send size={18} />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
