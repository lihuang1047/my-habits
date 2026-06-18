import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { deleteTag as deleteTagDb } from '$lib/db/queries.js';

// DELETE /api/tags/[id] - Delete a tag
export async function DELETE({ params }) {
	try {
		const id = parseInt(params.id);
		if (isNaN(id)) {
			return json({ error: 'Invalid tag ID', code: 'INVALID_ID' }, { status: 400 });
		}

		initDb();
		deleteTagDb(id);
		return new Response(null, { status: 204 });
	} catch (error) {
		console.error('Error deleting tag:', error);
		return json({ error: 'Failed to delete tag', code: 'TAG_DELETE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
