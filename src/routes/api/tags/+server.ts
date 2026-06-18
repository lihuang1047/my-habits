import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { getTags, createTag as createTagDb, deleteTag as deleteTagDb } from '$lib/db/queries.js';

// GET /api/tags - List all tags
export async function GET() {
	try {
		initDb();
		const tags = getTags();
		return json({ tags });
	} catch (error) {
		console.error('Error fetching tags:', error);
		return json({ error: 'Failed to fetch tags', code: 'TAG_FETCH_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}

// POST /api/tags - Create a new tag
export async function POST({ request }) {
	try {
		const body = await request.json();
		const { name } = body;

		if (!name || typeof name !== 'string' || name.length > 50) {
			return json({ error: 'Invalid tag name', code: 'INVALID_TAG_NAME' }, { status: 400 });
		}

		initDb();
		const tag = createTagDb(name);
		return json(tag, { status: 201 });
	} catch (error: any) {
		console.error('Error creating tag:', error);
		if (error.code === 'SQLITE_CONSTRAINT') {
			return json({ error: 'Tag name already exists', code: 'TAG_EXISTS' }, { status: 409 });
		}
		return json({ error: 'Failed to create tag', code: 'TAG_CREATE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
