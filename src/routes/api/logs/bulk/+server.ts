import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { createLog, deleteLog, toggleLog } from '$lib/db/queries.js';

// POST /api/logs/bulk - Create or delete multiple log entries
export async function POST({ request }) {
	try {
		const body = await request.json();
		const { logs } = body;

		if (!Array.isArray(logs)) {
			return json({ error: 'logs must be an array', code: 'INVALID_LOGS' }, { status: 400 });
		}

		initDb();
		let created = 0;
		let deleted = 0;
		const errors: any[] = [];

		for (const operation of logs) {
			try {
				const { habit_id, log_date, action } = operation;

				if (!habit_id || typeof habit_id !== 'number' || isNaN(habit_id)) {
					errors.push({ operation, error: 'Invalid habit_id' });
					continue;
				}
				if (!log_date || typeof log_date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(log_date)) {
					errors.push({ operation, error: 'Invalid log_date format' });
					continue;
				}
				if (!action || (action !== 'create' && action !== 'delete')) {
					errors.push({ operation, error: 'Invalid action (must be create or delete)' });
					continue;
				}

				if (action === 'create') {
					createLog({ habit_id, log_date });
					created++;
				} else {
					const { getLogs } = await import('$lib/db/queries.js');
					const existing = getLogs({ habit_id, start_date: log_date, end_date: log_date });
					if (existing.length > 0) {
						deleteLog(existing[0].id);
						deleted++;
					}
				}
			} catch (error: any) {
				errors.push({ operation, error: error.message });
			}
		}

		return json({ created, deleted, errors });
	} catch (error) {
		console.error('Error in bulk log operation:', error);
		return json({ error: 'Failed to process bulk operation', code: 'BULK_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
