
import express from 'express';
import { createServer as createViteServer } from 'vite';
import cors from 'cors';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { getDb } from './db.ts';
import { GoogleGenAI } from "@google/genai";
import dotenv from 'dotenv';
import { v4 as uuidv4 } from 'uuid';
import cron from 'node-cron';
import { generateAgentBriefing, extractMemory, parseInstructions } from './services/aiService.ts';

dotenv.config();

const upload = multer({ dest: 'uploads/' });

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  const db = await getDb();

  // --- AUTH ROUTES ---
  app.post('/api/auth/login', async (req, res) => {
    const { email } = req.body;
    let user = await db.get('SELECT * FROM profiles WHERE email = ?', email);
    if (!user) {
      const id = uuidv4();
      await db.run('INSERT INTO profiles (id, email) VALUES (?, ?)', id, email);
      user = await db.get('SELECT * FROM profiles WHERE id = ?', id);
    }
    res.json(user);
  });

  app.get('/api/auth/me', async (req, res) => {
    const email = req.query.email as string;
    const user = await db.get('SELECT * FROM profiles WHERE email = ?', email);
    res.json(user);
  });

  // --- CHAT ROUTES ---
  app.get('/api/chat/conversations', async (req, res) => {
    const userId = req.query.userId as string;
    const conversations = await db.all('SELECT * FROM conversations WHERE user_id = ? ORDER BY updated_at DESC', userId);
    res.json(conversations);
  });

  app.post('/api/chat/conversations', async (req, res) => {
    const { userId, title } = req.body;
    const id = uuidv4();
    await db.run('INSERT INTO conversations (id, user_id, title) VALUES (?, ?, ?)', id, userId, title || 'New Chat');
    const conversation = await db.get('SELECT * FROM conversations WHERE id = ?', id);
    res.json(conversation);
  });

  app.delete('/api/chat/conversations/:id', async (req, res) => {
    await db.run('DELETE FROM conversations WHERE id = ?', req.params.id);
    res.json({ success: true });
  });

  app.patch('/api/chat/conversations/:id', async (req, res) => {
    const { title } = req.body;
    await db.run('UPDATE conversations SET title = ?, updated_at = (strftime(\'%s\',\'now\')) WHERE id = ?', title, req.params.id);
    res.json({ success: true });
  });

  app.get('/api/chat/conversations/:id/export', async (req, res) => {
    const conversation = await db.get('SELECT * FROM conversations WHERE id = ?', req.params.id);
    if (!conversation) return res.status(404).json({ error: 'Conversation not found' });
    
    const messages = await db.all('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC', req.params.id);
    
    let markdown = `# ${conversation.title}\n\n`;
    messages.forEach(m => {
      markdown += `## ${m.role.toUpperCase()}\n${m.content}\n\n`;
      const insights = JSON.parse(m.insights || '[]');
      if (insights.length > 0) {
        markdown += `### Insights\n${insights.map((i: string) => `- ${i}`).join('\n')}\n\n`;
      }
    });

    res.setHeader('Content-Type', 'text/markdown');
    res.setHeader('Content-Disposition', `attachment; filename="${conversation.title.replace(/\s+/g, '_')}.md"`);
    res.send(markdown);
  });

  app.get('/api/chat/conversations/:id/messages', async (req, res) => {
    const messages = await db.all('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC', req.params.id);
    res.json(messages.map(m => ({
      ...m,
      charts: JSON.parse(m.charts || '[]'),
      tables: JSON.parse(m.tables || '[]'),
      insights: JSON.parse(m.insights || '[]'),
      suggestions: JSON.parse(m.suggestions || '[]')
    })));
  });

  app.post('/api/chat/conversations/:id/messages', async (req, res) => {
    const { role, content, analysis } = req.body;
    const id = uuidv4();
    await db.run(`
      INSERT INTO messages (id, conversation_id, role, content, charts, tables, insights, suggestions)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, id, req.params.id, role, content, 
       JSON.stringify(analysis?.visualizations || []),
       JSON.stringify(analysis?.tableData || []),
       JSON.stringify(analysis?.insights || []),
       JSON.stringify(analysis?.suggestions || [])
    );
    await db.run('UPDATE conversations SET updated_at = (strftime(\'%s\',\'now\')) WHERE id = ?', req.params.id);
    res.json({ id });
  });

  // --- FILE ROUTES ---
  app.post('/api/files/upload', upload.single('file'), async (req, res) => {
    const { userId, conversationId } = req.body;
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const id = uuidv4();
    await db.run(`
      INSERT INTO uploaded_files (id, user_id, conversation_id, filename, original_name, storage_path, size_bytes, mime_type)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `, id, userId, conversationId, file.filename, file.originalname, file.path, file.size, file.mimetype);

    res.json({ id, filename: file.originalname });
  });

  app.get('/api/files', async (req, res) => {
    const userId = req.query.userId as string;
    const files = await db.all('SELECT * FROM uploaded_files WHERE user_id = ? ORDER BY created_at DESC', userId);
    res.json(files);
  });

  // --- AGENT ROUTES ---
  app.get('/api/agent/config', async (req, res) => {
    const userId = req.query.userId as string;
    let config = await db.get('SELECT * FROM agent_configs WHERE user_id = ?', userId);
    if (!config) {
      const id = uuidv4();
      await db.run('INSERT INTO agent_configs (id, user_id) VALUES (?, ?)', id, userId);
      config = await db.get('SELECT * FROM agent_configs WHERE id = ?', id);
    }
    res.json({
      ...config,
      metrics: JSON.parse(config.metrics || '[]')
    });
  });

  app.put('/api/agent/config', async (req, res) => {
    const { userId, isEnabled, metrics, briefingTime, timezone, deliveryMethod } = req.body;
    await db.run(`
      UPDATE agent_configs 
      SET is_enabled = ?, metrics = ?, briefing_time = ?, timezone = ?, delivery_method = ?, updated_at = (strftime('%s','now'))
      WHERE user_id = ?
    `, isEnabled ? 1 : 0, JSON.stringify(metrics), briefingTime, timezone, deliveryMethod, userId);
    res.json({ success: true });
  });

  app.get('/api/agent/findings', async (req, res) => {
    const userId = req.query.userId as string;
    const findings = await db.all('SELECT * FROM agent_findings WHERE user_id = ? ORDER BY created_at DESC', userId);
    res.json(findings.map(f => ({
      ...f,
      metricsData: JSON.parse(f.metrics_data || '{}')
    })));
  });

  app.get('/api/agent/instructions', async (req, res) => {
    const userId = req.query.userId as string;
    let instructions = await db.get('SELECT * FROM agent_instructions WHERE user_id = ?', userId);
    if (!instructions) {
      const id = uuidv4();
      await db.run('INSERT INTO agent_instructions (id, user_id) VALUES (?, ?)', id, userId);
      instructions = await db.get('SELECT * FROM agent_instructions WHERE id = ?', id);
    }
    res.json({
      ...instructions,
      parsedRules: JSON.parse(instructions.parsed_rules || '[]')
    });
  });

  app.post('/api/agent/instructions', async (req, res) => {
    const { userId, rawText, parsedRules } = req.body;
    await db.run(`
      UPDATE agent_instructions 
      SET raw_text = ?, parsed_rules = ?, version = version + 1, last_updated = (strftime('%s','now'))
      WHERE user_id = ?
    `, rawText, JSON.stringify(parsedRules), userId);
    res.json({ success: true });
  });

  app.get('/api/agent/watched', async (req, res) => {
    const userId = req.query.userId as string;
    const watched = await db.all('SELECT * FROM watched_metrics WHERE user_id = ?', userId);
    res.json(watched);
  });

  app.post('/api/agent/watched', async (req, res) => {
    const { userId, metricName, sourceType, sourceId, alertThreshold, alertDirection } = req.body;
    const id = uuidv4();
    await db.run(`
      INSERT INTO watched_metrics (id, user_id, metric_name, source_type, source_id, alert_threshold, alert_direction)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `, id, userId, metricName, sourceType, sourceId, alertThreshold, alertDirection);
    res.json({ id });
  });

  // --- AGENT LOOP ---
  async function runAgentForUser(userId: string) {
    const config = await db.get('SELECT * FROM agent_configs WHERE user_id = ?', userId);
    if (!config || !config.is_enabled) return;

    const instructions = await db.get('SELECT * FROM agent_instructions WHERE user_id = ?', userId);
    const memory = await db.all('SELECT * FROM agent_memory WHERE user_id = ?', userId);
    const files = await db.all('SELECT * FROM uploaded_files WHERE user_id = ? ORDER BY upload_date DESC LIMIT 4', userId);

    // Mock metrics calculation from files
    const metrics = {
      revenue: 234000,
      signups: 43,
      churn: 0.05,
      last_week_revenue: 216000,
      last_week_signups: 38
    };

    try {
      const briefing = await generateAgentBriefing({ id: userId }, metrics, instructions?.raw_text || '', memory);
      const findingId = uuidv4();
      await db.run(`
        INSERT INTO agent_findings (id, user_id, finding_type, title, summary, full_report, metrics_data, delivered_via, delivered_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, (strftime('%s','now')))
      `, findingId, userId, 'briefing', briefing.title, briefing.summary_lines.join('\n'), briefing.full_report, JSON.stringify(metrics), config.delivery_method);
      
      console.log(`Agent briefing generated for user ${userId}`);
    } catch (e) {
      console.error(`Failed to run agent for user ${userId}:`, e);
    }
  }

  // Run briefings every hour
  cron.schedule('0 * * * *', async () => {
    const users = await db.all('SELECT user_id FROM agent_configs WHERE is_enabled = 1');
    for (const user of users) {
      // In a real app, check if briefing_time matches current hour
      await runAgentForUser(user.user_id);
    }
  });

  // Manual trigger for testing
  app.post('/api/agent/run-now', async (req, res) => {
    const { userId } = req.body;
    await runAgentForUser(userId);
    res.json({ success: true });
  });

  // Instruction parsing
  app.post('/api/agent/instructions/parse', async (req, res) => {
    const { rawText } = req.body;
    try {
      const rules = await parseInstructions(rawText);
      res.json(rules);
    } catch (e) {
      res.status(500).json({ error: 'Failed to parse instructions' });
    }
  });

  // Memory extraction (call after chat)
  app.post('/api/agent/memory/extract', async (req, res) => {
    const { userId, conversationId } = req.body;
    const messages = await db.all('SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at DESC LIMIT 10', conversationId);
    try {
      const memories = await extractMemory(messages);
      for (const m of memories) {
        await db.run(`
          INSERT INTO agent_memory (id, user_id, memory_type, key, value, confidence)
          VALUES (?, ?, ?, ?, ?, ?)
          ON CONFLICT(user_id, key) DO UPDATE SET value = excluded.value, confidence = excluded.confidence, updated_at = (strftime('%s','now'))
        `, uuidv4(), userId, m.memory_type, m.key, JSON.stringify(m.value), m.confidence);
      }
      res.json(memories);
    } catch (e) {
      res.status(500).json({ error: 'Failed to extract memory' });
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
    app.use(express.static('dist'));
    app.get('*', (req, res) => {
      res.sendFile(path.resolve('dist/index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
