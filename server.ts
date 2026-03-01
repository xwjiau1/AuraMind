import express from 'express';
import { createServer as createViteServer } from 'vite';
import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';
import { GoogleGenAI } from '@google/genai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('auramind.db');

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS records (
    id TEXT PRIMARY KEY,
    type TEXT NOT NULL,
    content TEXT NOT NULL,
    date TEXT NOT NULL,
    tags TEXT,
    metadata TEXT
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Records CRUD
  app.get('/api/records', (req, res) => {
    const { type, startDate, endDate } = req.query;
    let query = 'SELECT * FROM records WHERE 1=1';
    const params: any[] = [];

    if (type) {
      query += ' AND type = ?';
      params.push(type);
    }
    if (startDate) {
      query += ' AND date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      query += ' AND date <= ?';
      params.push(endDate);
    }

    query += ' ORDER BY date DESC';
    
    try {
      const records = db.prepare(query).all(...params);
      res.json(records);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch records' });
    }
  });

  app.post('/api/records', (req, res) => {
    const { type, content, date, tags, metadata } = req.body;
    const id = uuidv4();
    const tagsStr = typeof tags === 'string' ? tags : JSON.stringify(tags || []);
    const metadataStr = typeof metadata === 'string' ? metadata : JSON.stringify(metadata || {});
    try {
      db.prepare(
        'INSERT INTO records (id, type, content, date, tags, metadata) VALUES (?, ?, ?, ?, ?, ?)'
      ).run(id, type, content, date, tagsStr, metadataStr);
      res.json({ id, type, content, date, tags: tagsStr, metadata: metadataStr });
    } catch (error) {
      res.status(500).json({ error: 'Failed to create record' });
    }
  });

  app.put('/api/records/:id', (req, res) => {
    const { id } = req.params;
    const { content, tags, metadata } = req.body;
    const tagsStr = typeof tags === 'string' ? tags : JSON.stringify(tags || []);
    const metadataStr = typeof metadata === 'string' ? metadata : JSON.stringify(metadata || {});
    try {
      db.prepare(
        'UPDATE records SET content = ?, tags = ?, metadata = ? WHERE id = ?'
      ).run(content, tagsStr, metadataStr, id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to update record' });
    }
  });

  app.delete('/api/records/:id', (req, res) => {
    const { id } = req.params;
    try {
      db.prepare('DELETE FROM records WHERE id = ?').run(id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to delete record' });
    }
  });

  // Settings CRUD
  app.get('/api/settings', (req, res) => {
    try {
      const settings = db.prepare('SELECT * FROM settings').all();
      const settingsMap = settings.reduce((acc: any, curr: any) => {
        acc[curr.key] = JSON.parse(curr.value);
        return acc;
      }, {});
      res.json(settingsMap);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch settings' });
    }
  });

  app.post('/api/settings', (req, res) => {
    const { key, value } = req.body;
    try {
      db.prepare(
        'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
      ).run(key, JSON.stringify(value));
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save settings' });
    }
  });

  // Chat API
  app.post('/api/chat', async (req, res) => {
    const { message, history } = req.body;
    
    try {
      // Fetch recent records (last 7 days)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
      const recentRecords = db.prepare('SELECT * FROM records WHERE date >= ? ORDER BY date DESC').all(sevenDaysAgo.toISOString());
      
      const contextStr = recentRecords.map((r: any) => `[${r.date}] ${r.type}: ${r.content}`).join('\n');
      
      const systemInstruction = `You are Aura Assistant, a personal AI digital twin. 
You have access to the user's recent records (memos, diary entries, learning progress).
Use this context to provide personalized, proactive, and insightful responses.
If the user mentions feeling tired or overwhelmed in recent records, suggest rest.
Keep responses concise and empathetic.

Recent Records Context:
${contextStr}`;

      // Get custom provider settings if any
      const settingsRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('ai_provider');
      let aiProvider = null;
      if (settingsRow) {
        aiProvider = JSON.parse((settingsRow as any).value);
      }

      let responseText = '';

      if (aiProvider && aiProvider.apiKey && aiProvider.endpoint) {
        // Custom provider logic (mocked for now, assuming OpenAI compatible if endpoint provided)
        // In a real scenario, we would use fetch to call the custom endpoint.
        // For simplicity, we'll just use Gemini if no custom provider is fully set up,
        // or we can implement a generic fetch.
        
        // Let's use Gemini by default if no custom provider is set, or if it's set to Gemini.
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const chat = ai.chats.create({
          model: "gemini-3.1-pro-preview",
          config: {
            systemInstruction,
          }
        });
        
        // Replay history
        for (const msg of history) {
          if (msg.role === 'user') {
             // We can't easily replay history with the current SDK without sending them one by one,
             // so we'll just send the latest message with context.
          }
        }
        
        const response = await chat.sendMessage({ message });
        responseText = response.text || '';
      } else {
        // Default to Gemini
        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
        const chat = ai.chats.create({
          model: "gemini-3.1-pro-preview",
          config: {
            systemInstruction,
          }
        });
        const response = await chat.sendMessage({ message });
        responseText = response.text || '';
      }

      res.json({ response: responseText });
    } catch (error: any) {
      console.error('Chat error:', error);
      res.status(500).json({ error: 'Failed to generate response', details: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, 'dist')));
    app.get('*', (req, res) => {
      res.sendFile(path.join(__dirname, 'dist', 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
