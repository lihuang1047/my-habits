import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { createHabit, updateHabit, createLog, createTag, addHabitTag } from '$lib/db/queries.js';

// POST /api/import - Import data from a JSON export file
export async function POST({ request }) {
	try {
		const body = await request.json();
		const { habits, logs, tags } = body;

		if (!Array.isArray(habits) || !Array.isArray(logs) || !Array.isArray(tags)) {
			return json({ error: 'Invalid data format', code: 'INVALID_FORMAT' }, { status: 400 });
		}

		initDb();
		let habits_imported = 0;
		let logs_imported = 0;
		let tags_imported = 0;
		const errors: any[] = [];

		// Import tags first (habits depend on them)
		for (const tag of tags) {
			try {
				if (!tag.name || typeof tag.name !== 'string') {
					errors.push({ type: 'tag', data: tag, error: 'Invalid tag name' });
					continue;
				}
				createTag(tag.name);
				tags_imported++;
			} catch (error: any) {
				errors.push({ type: 'tag', data: tag, error: error.message });
			}
		}

		// Import habits
		for (const habit of habits) {
			try {
				if (!habit.name || typeof habit.name !== 'string') {
					errors.push({ type: 'habit', data: habit, error: 'Invalid habit name' });
					continue;
				}
				const newHabit = createHabit({
					name: habit.name,
					active_days: habit.active_days || '1111111'
				});
				habits_imported++;

				// Add tags if present
				if (habit.tags && Array.isArray(habit.tags)) {
					for (const tagName of habit.tags) {
						if (typeof tagName === 'string' && tagName.trim()) {
							addHabitTag(newHabit.id, tagName.trim());
						}
					}
				}
			} catch (error: any) {
				errors.push({ type: 'habit', data: habit, error: error.message });
			}
		}

		// Import logs
		for (const log of logs) {
			try {
				if (!log.habit_id || !log.log_date) {
					errors.push({ type: 'log', data: log, error: 'Missing habit_id or log_date' });
					continue;
				}
				createLog({ habit_id: log.habit_id, log_date: log.log_date });
				logs_imported++;
			} catch (error: any) {
				errors.push({ type: 'log', data: log, error: error.message });
			}
		}

		return json({ habits_imported, logs_imported, tags_imported, errors });
	} catch (error) {
		console.error('Error importing data:', error);
		return json({ error: 'Failed to import data', code: 'IMPORT_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
