import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Save, Key, Globe, Cpu, Loader2 } from 'lucide-react';

export default function Settings() {
  const [providerName, setProviderName] = useState('Gemini');
  const [apiEndpoint, setApiEndpoint] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [modelId, setModelId] = useState('gemini-3.1-pro-preview');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    fetch('/api/settings')
      .then((res) => res.json())
      .then((data) => {
        if (data.ai_provider) {
          setProviderName(data.ai_provider.name || 'Gemini');
          setApiEndpoint(data.ai_provider.endpoint || '');
          setApiKey(data.ai_provider.apiKey || '');
          setModelId(data.ai_provider.modelId || 'gemini-3.1-pro-preview');
        }
      });
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    const res = await fetch('/api/settings', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        key: 'ai_provider',
        value: {
          name: providerName,
          endpoint: apiEndpoint,
          apiKey,
          modelId,
        },
      }),
    });

    if (res.ok) {
      // Show success toast or something
    }
    setIsSaving(false);
  };

  return (
    <div className="space-y-8 max-w-2xl pb-20">
      <header>
        <h1 className="text-4xl font-serif font-medium tracking-tight text-[#1b5e20]">Model Configuration</h1>
        <p className="text-[#43a047] mt-2">Customize your AI engine.</p>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-card p-8 space-y-6"
      >
        <div className="space-y-2">
          <label className="text-sm font-medium text-[#2e7d32] flex items-center gap-2">
            <Cpu size={16} />
            Provider Name
          </label>
          <input
            type="text"
            value={providerName}
            onChange={(e) => setProviderName(e.target.value)}
            placeholder="e.g., OpenAI, Anthropic, Custom"
            className="w-full px-4 py-3 bg-white/40 border border-[#a5d6a7]/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#66bb6a]/50 text-[#1b5e20] placeholder:text-[#a5d6a7]"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[#2e7d32] flex items-center gap-2">
            <Globe size={16} />
            API Endpoint
          </label>
          <input
            type="text"
            value={apiEndpoint}
            onChange={(e) => setApiEndpoint(e.target.value)}
            placeholder="https://api.openai.com/v1/chat/completions"
            className="w-full px-4 py-3 bg-white/40 border border-[#a5d6a7]/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#66bb6a]/50 text-[#1b5e20] placeholder:text-[#a5d6a7]"
          />
          <p className="text-xs text-[#66bb6a]">Leave blank to use default Gemini API provided by AI Studio.</p>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[#2e7d32] flex items-center gap-2">
            <Key size={16} />
            API Key
          </label>
          <input
            type="password"
            value={apiKey}
            onChange={(e) => setApiKey(e.target.value)}
            placeholder="sk-..."
            className="w-full px-4 py-3 bg-white/40 border border-[#a5d6a7]/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#66bb6a]/50 text-[#1b5e20] placeholder:text-[#a5d6a7]"
          />
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-[#2e7d32] flex items-center gap-2">
            <Cpu size={16} />
            Model ID
          </label>
          <input
            type="text"
            value={modelId}
            onChange={(e) => setModelId(e.target.value)}
            placeholder="gpt-4o, claude-3-5-sonnet-20240620"
            className="w-full px-4 py-3 bg-white/40 border border-[#a5d6a7]/40 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#66bb6a]/50 text-[#1b5e20] placeholder:text-[#a5d6a7]"
          />
        </div>

        <div className="pt-6 border-t border-[#a5d6a7]/40 flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-6 py-3 btn-primary text-sm font-medium disabled:opacity-50 disabled:hover:transform-none"
          >
            {isSaving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}
            Save Configuration
          </button>
        </div>
      </motion.div>
    </div>
  );
}
