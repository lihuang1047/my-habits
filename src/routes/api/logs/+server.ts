import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { getLogs, createLog as createLogDb } from '$lib/db/queries.js';

// GET /api/logs - Get logs for a specific habit or date range
export async function GET({ url }) {
	try {
		initDb();
		const habit_id = url.searchParams.get('habit_id');
		const start_date = url.searchParams.get('start_date');
		const end_date = url.searchParams.get('end_date');

		const filters: any = {};
		if (habit_id) {
			filters.habit_id = parseInt(habit_id);
			if (isNaN(filters.habit_id)) {
				return json({ error: 'Invalid habit_id', code: 'INVALID_HABIT_ID' }, { status: 400 });
			}
		}
		if (start_date) {
			filters.start_date = start_date;
		}
		if (end_date) {
			filters.end_date = end_date;
		}

		const logs = getLogs(filters);
		return json({ logs });
	} catch (error) {
		console.error('Error fetching logs:', error);
		return json({ error: 'Failed to fetch logs', code: 'LOG_FETCH_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}

// POST /api/logs - Create a log entry
export async function POST({ request }) {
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
		const log = createLogDb({ habit_id, log_date });
		return json(log, { status: 201 });
	} catch (error: any) {
		console.error('Error creating log:', error);
		if (error.code === 'SQLITE_CONSTRAINT') {
			return json({ error: 'Log already exists for this habit and date', code: 'LOG_EXISTS' }, { status: 409 });
		}
		return json({ error: 'Failed to create log', code: 'LOG_CREATE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
