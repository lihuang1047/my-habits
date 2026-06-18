import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { getHabitById, updateHabit as updateHabitDb, deleteHabit as deleteHabitDb, getHabitTags, addHabitTag, removeHabitTag } from '$lib/db/queries.js';

// PUT /api/habits/[id] - Update an existing habit
export async function PUT({ params, request }) {
	try {
		const id = parseInt(params.id);
		if (isNaN(id)) {
			return json({ error: 'Invalid habit ID', code: 'INVALID_ID' }, { status: 400 });
		}

		const body = await request.json();
		const { name, active_days, archived, tags } = body;

		// Validation
		if (name !== undefined && (typeof name !== 'string' || name.length > 100)) {
			return json({ error: 'Invalid habit name', code: 'INVALID_NAME' }, { status: 400 });
		}
		if (active_days !== undefined && (typeof active_days !== 'string' || !/^[01]{7}$/.test(active_days))) {
			return json({ error: 'Invalid active_days format', code: 'INVALID_ACTIVE_DAYS' }, { status: 400 });
		}
		if (archived !== undefined && typeof archived !== 'boolean') {
			return json({ error: 'Invalid archived value', code: 'INVALID_ARCHIVED' }, { status: 400 });
		}
		if (tags !== undefined && !Array.isArray(tags)) {
			return json({ error: 'Tags must be an array', code: 'INVALID_TAGS' }, { status: 400 });
		}

		initDb();
		const existingHabit = getHabitById(id);
		if (!existingHabit) {
			return json({ error: 'Habit not found', code: 'HABIT_NOT_FOUND' }, { status: 404 });
		}

		// Update habit
		const updateData: any = {};
		if (name !== undefined) updateData.name = name;
		if (active_days !== undefined) updateData.active_days = active_days;
		if (archived !== undefined) updateData.archived = archived;

		const habit = updateHabitDb(id, updateData);

		// Update tags if provided
		if (tags !== undefined) {
			// Remove all existing tags
			const existingTags = getHabitTags(id);
			for (const tag of existingTags) {
				removeHabitTag(id, tag.id);
			}

			// Add new tags
			for (const tagName of tags) {
				if (typeof tagName === 'string' && tagName.trim()) {
					addHabitTag(id, tagName.trim());
				}
			}
		}

		// Fetch habit with tags
		const { getAllHabitsWithTags } = await import('$lib/db/queries.js');
		const habitWithTags = getAllHabitsWithTags().find(h => h.id === id);
		return json(habitWithTags);
	} catch (error) {
		console.error('Error updating habit:', error);
		return json({ error: 'Failed to update habit', code: 'HABIT_UPDATE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}

// DELETE /api/habits/[id] - Delete a habit
export async function DELETE({ params }) {
	try {
		const id = parseInt(params.id);
		if (isNaN(id)) {
			return json({ error: 'Invalid habit ID', code: 'INVALID_ID' }, { status: 400 });
		}

		initDb();
		const existingHabit = getHabitById(id);
		if (!existingHabit) {
			return json({ error: 'Habit not found', code: 'HABIT_NOT_FOUND' }, { status: 404 });
		}

		deleteHabitDb(id);
		return new Response(null, { status: 204 });
	} catch (error) {
		console.error('Error deleting habit:', error);
		return json({ error: 'Failed to delete habit', code: 'HABIT_DELETE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
}
