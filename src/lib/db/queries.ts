import { getDb } from './client.js';

// Type definitions
export interface Habit {
	id: number;
	name: string;
	active_days: string;
	archived: boolean;
	created_at: number;
	updated_at: number;
}

export interface Log {
	id: number;
	habit_id: number;
	log_date: string;
	created_at: number;
}

export interface Tag {
	id: number;
	name: string;
	created_at: number;
	updated_at: number;
}

// Habit queries
export function getHabits(filters?: { archived?: boolean; tag?: string }): Habit[] {
	const db = getDb();
	let query = 'SELECT * FROM habits';
	const params: any[] = [];

	if (filters?.archived !== undefined) {
		query += ' WHERE archived = ?';
		params.push(filters.archived ? 1 : 0);
	}

	if (filters?.tag) {
		const joinCondition = filters?.archived !== undefined ? ' AND' : ' WHERE';
		query += `${joinCondition} id IN (SELECT habit_id FROM habit_tags WHERE tag_id = (SELECT id FROM tags WHERE name = ?))`;
		params.push(filters.tag);
	}

	query += ' ORDER BY created_at DESC';

	return db.prepare(query).all(...params) as Habit[];
}

export function getHabitById(id: number): Habit | null {
	const db = getDb();
	return db.prepare('SELECT * FROM habits WHERE id = ?').get(id) as Habit | null;
}

export function createHabit(data: { name: string; active_days: string }): Habit {
	const db = getDb();
	const now = Math.floor(Date.now() / 1000);
	const stmt = db.prepare(`
		INSERT INTO habits (name, active_days, created_at, updated_at)
		VALUES (?, ?, ?, ?)
	`);
	const result = stmt.run(data.name, data.active_days, now, now);
	return getHabitById(result.lastInsertRowid as number)!;
}

export function updateHabit(id: number, data: Partial<{ name: string; active_days: string; archived: boolean }>): Habit {
	const db = getDb();
	const now = Math.floor(Date.now() / 1000);
	const updates: string[] = [];
	const params: any[] = [];

	if (data.name !== undefined) {
		updates.push('name = ?');
		params.push(data.name);
	}
	if (data.active_days !== undefined) {
		updates.push('active_days = ?');
		params.push(data.active_days);
	}
	if (data.archived !== undefined) {
		updates.push('archived = ?');
		params.push(data.archived ? 1 : 0);
	}

	updates.push('updated_at = ?');
	params.push(now);
	params.push(id);

	const stmt = db.prepare(`UPDATE habits SET ${updates.join(', ')} WHERE id = ?`);
	stmt.run(...params);
	return getHabitById(id)!;
}

export function deleteHabit(id: number): void {
	const db = getDb();
	db.prepare('DELETE FROM habits WHERE id = ?').run(id);
}

// Log queries
export function getLogs(filters?: { habit_id?: number; start_date?: string; end_date?: string }): Log[] {
	const db = getDb();
	let query = 'SELECT * FROM logs';
	const params: any[] = [];
	const conditions: string[] = [];

	if (filters?.habit_id !== undefined) {
		conditions.push('habit_id = ?');
		params.push(filters.habit_id);
	}
	if (filters?.start_date !== undefined) {
		conditions.push('log_date >= ?');
		params.push(filters.start_date);
	}
	if (filters?.end_date !== undefined) {
		conditions.push('log_date <= ?');
		params.push(filters.end_date);
	}

	if (conditions.length > 0) {
		query += ' WHERE ' + conditions.join(' AND ');
	}

	query += ' ORDER BY log_date DESC';

	return db.prepare(query).all(...params) as Log[];
}

export function createLog(data: { habit_id: number; log_date: string }): Log {
	const db = getDb();
	const now = Math.floor(Date.now() / 1000);
	const stmt = db.prepare(`
		INSERT INTO logs (habit_id, log_date, created_at)
		VALUES (?, ?, ?)
	`);
	const result = stmt.run(data.habit_id, data.log_date, now);
	return db.prepare('SELECT * FROM logs WHERE id = ?').get(result.lastInsertRowid) as Log;
}

export function deleteLog(id: number): void {
	const db = getDb();
	db.prepare('DELETE FROM logs WHERE id = ?').run(id);
}

export function toggleLog(habit_id: number, log_date: string): { action: 'created' | 'deleted'; log: Log | null } {
	const db = getDb();
	const existing = db.prepare('SELECT * FROM logs WHERE habit_id = ? AND log_date = ?').get(habit_id, log_date) as Log | undefined;

	if (existing) {
		deleteLog(existing.id);
		return { action: 'deleted', log: null };
	} else {
		const log = createLog({ habit_id, log_date });
		return { action: 'created', log };
	}
}

// Tag queries
export function getTags(): Tag[] {
	const db = getDb();
	return db.prepare('SELECT * FROM tags ORDER BY name').all() as Tag[];
}

export function createTag(name: string): Tag {
	const db = getDb();
	const now = Math.floor(Date.now() / 1000);
	const stmt = db.prepare(`
		INSERT INTO tags (name, created_at, updated_at)
		VALUES (?, ?, ?)
	`);
	const result = stmt.run(name, now, now);
	return db.prepare('SELECT * FROM tags WHERE id = ?').get(result.lastInsertRowid) as Tag;
}

export function deleteTag(id: number): void {
	const db = getDb();
	db.prepare('DELETE FROM tags WHERE id = ?').run(id);
}

// Habit-tags association queries
export function getHabitTags(habitId: number): Tag[] {
	const db = getDb();
	return db.prepare(`
		SELECT t.* FROM tags t
		INNER JOIN habit_tags ht ON t.id = ht.tag_id
		WHERE ht.habit_id = ?
		ORDER BY t.name
	`).all(habitId) as Tag[];
}

export function addHabitTag(habitId: number, tagName: string): void {
	const db = getDb();
	const now = Math.floor(Date.now() / 1000);

	// Get or create tag
	let tag = db.prepare('SELECT * FROM tags WHERE name = ?').get(tagName) as Tag | undefined;
	if (!tag) {
		tag = createTag(tagName);
	}

	// Add association
	db.prepare(`
		INSERT OR IGNORE INTO habit_tags (habit_id, tag_id, created_at)
		VALUES (?, ?, ?)
	`).run(habitId, tag.id, now);
}

export function removeHabitTag(habitId: number, tagId: number): void {
	const db = getDb();
	db.prepare('DELETE FROM habit_tags WHERE habit_id = ? AND tag_id = ?').run(habitId, tagId);
}

// Helper function to get tags for a habit (for API responses)
export function getHabitWithTags(habitId: number): Habit & { tags: string[] } {
	const habit = getHabitById(habitId);
	if (!habit) {
		throw new Error('Habit not found');
	}

	const tags = getHabitTags(habitId);
	return {
		...habit,
		tags: tags.map(t => t.name)
	};
}

// Helper function to get all habits with tags
export function getAllHabitsWithTags(filters?: { archived?: boolean; tag?: string }): (Habit & { tags: string[] })[] {
	const habits = getHabits(filters);
	return habits.map(h => {
		const tags = getHabitTags(h.id);
		return {
			...h,
			tags: tags.map(t => t.name)
		};
	});
}
