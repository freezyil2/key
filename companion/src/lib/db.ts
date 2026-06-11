import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import type { Mood, LibidoLevel, RelationshipLevel } from './constitution';

// Ensure data directory exists
const dataDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const DB_PATH = path.join(dataDir, 'companion.db');

let _db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (_db) return _db;
  _db = new Database(DB_PATH);
  _db.pragma('journal_mode = WAL');
  _db.pragma('foreign_keys = ON');
  initializeSchema(_db);
  return _db;
}

function initializeSchema(db: Database.Database) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS characters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      age INTEGER NOT NULL DEFAULT 18,
      appearance TEXT NOT NULL DEFAULT '',
      personality TEXT NOT NULL DEFAULT '[]',
      hobbies TEXT NOT NULL DEFAULT '[]',
      backstory TEXT NOT NULL DEFAULT '',
      backstory_json TEXT NOT NULL DEFAULT '[]',
      mood TEXT NOT NULL DEFAULT 'neutral',
      libido_level TEXT NOT NULL DEFAULT 'medium',
      sexual_personality TEXT NOT NULL DEFAULT 'vanilla',
      image_url TEXT,
      is_fictional INTEGER NOT NULL DEFAULT 0,
      original_name TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS memories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      character_id INTEGER NOT NULL,
      content TEXT NOT NULL,
      type TEXT NOT NULL DEFAULT 'backstory',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      character_id INTEGER NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('user', 'assistant')),
      content TEXT NOT NULL,
      mood_at_time TEXT NOT NULL DEFAULT 'neutral',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS relationship (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      character_id INTEGER NOT NULL UNIQUE,
      level TEXT NOT NULL DEFAULT 'stranger',
      milestones_json TEXT NOT NULL DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (character_id) REFERENCES characters(id) ON DELETE CASCADE
    );
  `);
}

// ============================================================
// Character operations
// ============================================================

export interface CharacterRow {
  id: number;
  name: string;
  age: number;
  appearance: string;
  personality: string; // JSON string
  hobbies: string; // JSON string
  backstory: string;
  backstory_json: string; // JSON string
  mood: Mood;
  libido_level: LibidoLevel;
  sexual_personality: string;
  image_url: string | null;
  is_fictional: number;
  original_name: string | null;
  created_at: string;
}

export interface Character {
  id: number;
  name: string;
  age: number;
  appearance: string;
  personality: string[];
  hobbies: string[];
  backstory: string;
  backstoryMemories: BackstoryMemory[];
  mood: Mood;
  libidobLevel: LibidoLevel;
  sexualPersonality: string;
  imageUrl: string | null;
  isFictional: boolean;
  originalName: string | null;
  createdAt: string;
}

export interface BackstoryMemory {
  title: string;
  content: string;
}

function rowToCharacter(row: CharacterRow): Character {
  return {
    id: row.id,
    name: row.name,
    age: row.age,
    appearance: row.appearance,
    personality: JSON.parse(row.personality),
    hobbies: JSON.parse(row.hobbies),
    backstory: row.backstory,
    backstoryMemories: JSON.parse(row.backstory_json),
    mood: row.mood,
    libidobLevel: row.libido_level,
    sexualPersonality: row.sexual_personality,
    imageUrl: row.image_url,
    isFictional: row.is_fictional === 1,
    originalName: row.original_name,
    createdAt: row.created_at,
  };
}

export function getAllCharacters(): Character[] {
  const db = getDb();
  const rows = db.prepare('SELECT * FROM characters ORDER BY created_at DESC').all() as CharacterRow[];
  return rows.map(rowToCharacter);
}

export function getCharacterById(id: number): Character | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM characters WHERE id = ?').get(id) as CharacterRow | undefined;
  return row ? rowToCharacter(row) : null;
}

export interface CreateCharacterInput {
  name: string;
  age: number;
  appearance: string;
  personality: string[];
  hobbies: string[];
  backstory: string;
  backstoryMemories: BackstoryMemory[];
  libidobLevel: LibidoLevel;
  sexualPersonality: string;
  imageUrl?: string;
  isFictional?: boolean;
  originalName?: string;
}

export function createCharacter(input: CreateCharacterInput): Character {
  const db = getDb();

  const stmt = db.prepare(`
    INSERT INTO characters (
      name, age, appearance, personality, hobbies, backstory, backstory_json,
      mood, libido_level, sexual_personality, image_url, is_fictional, original_name
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'neutral', ?, ?, ?, ?, ?)
  `);

  const result = stmt.run(
    input.name,
    input.age,
    input.appearance,
    JSON.stringify(input.personality),
    JSON.stringify(input.hobbies),
    input.backstory,
    JSON.stringify(input.backstoryMemories),
    input.libidobLevel,
    input.sexualPersonality,
    input.imageUrl || null,
    input.isFictional ? 1 : 0,
    input.originalName || null,
  );

  const characterId = result.lastInsertRowid as number;

  // Create relationship record
  db.prepare('INSERT INTO relationship (character_id, level) VALUES (?, ?)').run(characterId, 'stranger');

  // Insert backstory memories
  if (input.backstoryMemories.length > 0) {
    const memStmt = db.prepare('INSERT INTO memories (character_id, content, type) VALUES (?, ?, ?)');
    for (const mem of input.backstoryMemories) {
      memStmt.run(characterId, mem.content, 'backstory');
    }
  }

  return getCharacterById(characterId)!;
}

export function updateCharacterMood(characterId: number, mood: Mood): void {
  const db = getDb();
  db.prepare('UPDATE characters SET mood = ? WHERE id = ?').run(mood, characterId);
}

export function updateCharacterImage(characterId: number, imageUrl: string): void {
  const db = getDb();
  db.prepare('UPDATE characters SET image_url = ? WHERE id = ?').run(imageUrl, characterId);
}

// ============================================================
// Memory operations
// ============================================================

export interface MemoryRow {
  id: number;
  character_id: number;
  content: string;
  type: string;
  created_at: string;
}

export function getMemoriesForCharacter(characterId: number): MemoryRow[] {
  const db = getDb();
  return db.prepare('SELECT * FROM memories WHERE character_id = ? ORDER BY created_at ASC').all(characterId) as MemoryRow[];
}

export function addMemory(characterId: number, content: string, type: 'backstory' | 'user_fact' | 'milestone' | 'conversation'): void {
  const db = getDb();
  db.prepare('INSERT INTO memories (character_id, content, type) VALUES (?, ?, ?)').run(characterId, content, type);
}

// ============================================================
// Message operations
// ============================================================

export interface MessageRow {
  id: number;
  character_id: number;
  role: 'user' | 'assistant';
  content: string;
  mood_at_time: Mood;
  created_at: string;
}

export function getRecentMessages(characterId: number, limit: number = 20): MessageRow[] {
  const db = getDb();
  const rows = db.prepare(
    'SELECT * FROM messages WHERE character_id = ? ORDER BY created_at DESC LIMIT ?'
  ).all(characterId, limit) as MessageRow[];
  return rows.reverse(); // Return in chronological order
}

export function saveMessage(
  characterId: number,
  role: 'user' | 'assistant',
  content: string,
  moodAtTime: Mood
): void {
  const db = getDb();
  db.prepare(
    'INSERT INTO messages (character_id, role, content, mood_at_time) VALUES (?, ?, ?, ?)'
  ).run(characterId, role, content, moodAtTime);
}

export function clearMessages(characterId: number): void {
  const db = getDb();
  db.prepare('DELETE FROM messages WHERE character_id = ?').run(characterId);
}

// ============================================================
// Relationship operations
// ============================================================

export interface RelationshipRow {
  id: number;
  character_id: number;
  level: RelationshipLevel;
  milestones_json: string;
  created_at: string;
}

export function getRelationship(characterId: number): RelationshipRow | null {
  const db = getDb();
  return db.prepare('SELECT * FROM relationship WHERE character_id = ?').get(characterId) as RelationshipRow | null;
}

export function updateRelationshipLevel(characterId: number, level: RelationshipLevel): void {
  const db = getDb();
  db.prepare('UPDATE relationship SET level = ? WHERE character_id = ?').run(level, characterId);
}

export function addRelationshipMilestone(characterId: number, milestone: string): void {
  const db = getDb();
  const rel = getRelationship(characterId);
  if (!rel) return;
  const milestones: string[] = JSON.parse(rel.milestones_json);
  milestones.push(milestone);
  db.prepare('UPDATE relationship SET milestones_json = ? WHERE character_id = ?').run(
    JSON.stringify(milestones),
    characterId
  );
}

// ============================================================
// User fact extraction — save facts about user from conversation
// ============================================================
export function saveUserFact(characterId: number, fact: string): void {
  addMemory(characterId, fact, 'user_fact');
}
