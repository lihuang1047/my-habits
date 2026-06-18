import Database from 'better-sqlite3';
import { existsSync, mkdirSync } from 'fs';
import { dirname } from 'path';

const DATABASE_PATH = process.env.DATABASE_PATH || './data/db.sqlite';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
	if (db) return db;

	// Ensure data directory exists
	const dbDir = dirname(DATABASE_PATH);
	if (!existsSync(dbDir)) {
		mkdirSync(dbDir, { recursive: true });
	}

	db = new Database(DATABASE_PATH);
	db.pragma('journal_mode = WAL');
	return db;
}

export function initDb(): void {
	const database = getDb();

	// Create habits table
	database.exec(`
		CREATE TABLE IF NOT EXISTS habits (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL UNIQUE,
			active_days TEXT NOT NULL DEFAULT '1111111',
			archived BOOLEAN NOT NULL DEFAULT 0,
			created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
			updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
		)
	`);

	// Create logs table
	database.exec(`
		CREATE TABLE IF NOT EXISTS logs (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			habit_id INTEGER NOT NULL,
			log_date TEXT NOT NULL,
			created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
			FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
			UNIQUE (habit_id, log_date)
		)
	`);

	// Create tags table
	database.exec(`
		CREATE TABLE IF NOT EXISTS tags (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			name TEXT NOT NULL UNIQUE,
			created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
			updated_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now'))
		)
	`);

	// Create habit_tags junction table
	database.exec(`
		CREATE TABLE IF NOT EXISTS habit_tags (
			habit_id INTEGER NOT NULL,
			tag_id INTEGER NOT NULL,
			created_at INTEGER NOT NULL DEFAULT (strftime('%s', 'now')),
			FOREIGN KEY (habit_id) REFERENCES habits(id) ON DELETE CASCADE,
			FOREIGN KEY (tag_id) REFERENCES tags(id) ON DELETE CASCADE,
			UNIQUE (habit_id, tag_id)
		)
	`);

	// Create indexes
	database.exec(`
		CREATE INDEX IF NOT EXISTS idx_habits_name ON habits(name);
		CREATE INDEX IF NOT EXISTS idx_habits_archived ON habits(archived);
		CREATE INDEX IF NOT EXISTS idx_logs_habit_id_log_date ON logs(habit_id, log_date);
		CREATE INDEX IF NOT EXISTS idx_logs_log_date ON logs(log_date);
		CREATE INDEX IF NOT EXISTS idx_tags_name ON tags(name);
		CREATE INDEX IF NOT EXISTS idx_habit_tags_habit_id ON habit_tags(habit_id);
		CREATE INDEX IF NOT EXISTS idx_habit_tags_tag_id ON habit_tags(tag_id);
	`);
}

export function closeDb(): void {
	if (db) {
		db.close();
		db = null;
	}
}
