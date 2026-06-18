import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { toggleLog } from '$lib/db/queries.js';

// PUT /api/logs/toggle - Toggle a log entry for a habit on a specific date
export async function PUT({ request }) {
	try {
		const body = await request.json();
		const { habit_id, log_date } = body;

		if (!habit_id || typeof habit_id !== 'number' || isNaN(habit_id)) {
			return json({ error: 'Invalid habit_id', code: 'INVALID_HABIT_ID' }, { status: 400 });
		}
		if (!log_date || typeof log_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(log_date)) {
			return json({ error: 'Invalid log_date format (YYYY-MM-DD)', code: 'INVALID_LOG_DATE' }, { status: 400 });
		}

		initDb();
		const result = toggleLog(habit_id, log_date);
		return json(result);
	} catch (error) {
		console.error('Error toggling log:', error);
		return json({ error: 'Failed to toggle log', code: 'LOG_TOGGLE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
