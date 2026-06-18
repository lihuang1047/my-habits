import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { getAllHabitsWithTags, getLogs, getTags } from '$lib/db/queries.js';

// GET /api/export - Export all data as JSON
export async function GET() {
	try {
		initDb();
		const habits = getAllHabitsWithTags();
		const logs = getLogs();
		const tags = getTags();

		return json({
			habits,
			logs,
			tags,
			exported_at: new Date().toISOString()
		});
	} catch (error) {
		console.error('Error exporting data:', error);
		return json({ error: 'Failed to export data', code: 'EXPORT_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
