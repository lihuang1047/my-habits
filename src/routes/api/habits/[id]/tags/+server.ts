import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { getHabitById, addHabitTag, removeHabitTag, getHabitTags } from '$lib/db/queries.js';

// POST /api/habits/[id]/tags - Add a tag to a habit
export async function POST({ params, request }) {
	try {
		const id = parseInt(params.id);
		if (isNaN(id)) {
			return json({ error: 'Invalid habit ID', code: 'INVALID_ID' }, { status: 400 });
		}

		const body = await request.json();
		const { tag_name } = body;

		if (!tag_name || typeof tag_name !== 'string' || !tag_name.trim()) {
			return json({ error: 'Invalid tag name', code: 'INVALID_TAG_NAME' }, { status: 400 });
		}

		initDb();
		const habit = getHabitById(id);
		if (!habit) {
			return json({ error: 'Habit not found', code: 'HABIT_NOT_FOUND' }, { status: 404 });
		}

		addHabitTag(id, tag_name.trim());

		const tags = getHabitTags(id);
		const tag = tags.find(t => t.name === tag_name.trim());
		return json({ habit_id: id, tag_id: tag?.id, tag_name: tag_name.trim() });
	} catch (error) {
		console.error('Error adding tag to habit:', error);
		return json({ error: 'Failed to add tag', code: 'TAG_ADD_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}

// DELETE /api/habits/[id]/tags/[tagId] - Remove a tag from a habit
export async function DELETE({ params }) {
	try {
		const id = parseInt(params.id);
		const tagId = parseInt(params.tagId);

		if (isNaN(id) || isNaN(tagId)) {
			return json({ error: 'Invalid IDs', code: 'INVALID_IDS' }, { status: 400 });
		}

		initDb();
		const habit = getHabitById(id);
		if (!habit) {
			return json({ error: 'Habit not found', code: 'HABIT_NOT_FOUND' }, { status: 404 });
		}

		removeHabitTag(id, tagId);
		return new Response(null, { status: 204 });
	} catch (error) {
		console.error('Error removing tag from habit:', error);
		return json({ error: 'Failed to remove tag', code: 'TAG_REMOVE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
