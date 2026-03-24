
import sqlite3 from 'sqlite3';
import { open, Database } from 'sqlite';
import path from 'path';

let db: Database | null = null;

export async function getDb() {
  if (db) return db;

  db = await open({
    filename: path.join(process.cwd(), 'askless.db'),
    driver: sqlite3.Database
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      full_name TEXT,
      avatar_url TEXT,
      plan TEXT NOT NULL DEFAULT 'free',
      messages_used INT NOT NULL DEFAULT 0,
      messages_limit INT NOT NULL DEFAULT 15,
      storage_used_mb FLOAT NOT NULL DEFAULT 0,
      storage_limit_mb FLOAT NOT NULL DEFAULT 100,
      preferred_language TEXT DEFAULT 'python',
      theme TEXT DEFAULT 'dark',
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS conversations (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      title TEXT NOT NULL DEFAULT 'New Chat',
      language TEXT DEFAULT 'python',
      model TEXT DEFAULT 'gpt-4o',
      pinned BOOLEAN DEFAULT 0,
      archived BOOLEAN DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      updated_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY,
      conversation_id TEXT REFERENCES conversations(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      content TEXT,
      code TEXT,
      code_language TEXT,
      stdout TEXT,
      error TEXT,
      charts TEXT, -- JSON string
      tables TEXT, -- JSON string
      insights TEXT, -- JSON string
      suggestions TEXT, -- JSON string
      execution_time FLOAT,
      tokens_used INT DEFAULT 0,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS uploaded_files (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      conversation_id TEXT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      storage_path TEXT NOT NULL,
      size_bytes BIGINT,
      mime_type TEXT,
      rows INT,
      columns INT,
      schema_preview TEXT, -- JSON string
      upload_date TEXT DEFAULT (date('now')),
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS agent_configs (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
      is_enabled BOOLEAN DEFAULT 0,
      metrics TEXT DEFAULT '[]',
      briefing_time TEXT DEFAULT '09:00',
      timezone TEXT DEFAULT 'Asia/Kolkata',
      delivery_method TEXT DEFAULT 'email',
      whatsapp_number TEXT,
      email TEXT,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      updated_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS agent_memory (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      memory_type TEXT NOT NULL,
      key TEXT NOT NULL,
      value TEXT NOT NULL, -- JSON string
      source TEXT,
      confidence FLOAT DEFAULT 1.0,
      created_at INTEGER DEFAULT (strftime('%s','now')),
      updated_at INTEGER DEFAULT (strftime('%s','now')),
      UNIQUE(user_id, key)
    );

    CREATE TABLE IF NOT EXISTS agent_findings (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      finding_type TEXT NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      full_report TEXT,
      metrics_data TEXT, -- JSON string
      was_useful BOOLEAN,
      delivered_via TEXT,
      delivered_at INTEGER,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS watched_metrics (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE,
      metric_name TEXT NOT NULL,
      source_type TEXT NOT NULL,
      source_id TEXT,
      query TEXT,
      baseline_value FLOAT,
      alert_threshold FLOAT DEFAULT 10.0,
      alert_direction TEXT DEFAULT 'both',
      is_active BOOLEAN DEFAULT 1,
      last_checked INTEGER,
      last_value FLOAT,
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );

    CREATE TABLE IF NOT EXISTS agent_instructions (
      id TEXT PRIMARY KEY,
      user_id TEXT REFERENCES profiles(id) ON DELETE CASCADE UNIQUE,
      raw_text TEXT NOT NULL DEFAULT '',
      parsed_rules TEXT DEFAULT '[]', -- JSON string
      version INT DEFAULT 1,
      last_updated INTEGER DEFAULT (strftime('%s','now')),
      created_at INTEGER DEFAULT (strftime('%s','now'))
    );
  `);

  return db;
}
