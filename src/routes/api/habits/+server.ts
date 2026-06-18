import { json } from '@sveltejs/kit';
import { initDb, closeDb } from '$lib/db/client.js';
import { getAllHabitsWithTags, createHabit as createHabitDb, updateHabit, deleteHabit as deleteHabitDb } from '$lib/db/queries.js';
import type { RequestHandler } from './$types';

// GET /api/habits - List all habits with optional filtering
export const GET: RequestHandler = async ({ url }) => {
	try {
		initDb();
		const archived = url.searchParams.get('archived');
		const tag = url.searchParams.get('tag');

		const filters: { archived?: boolean; tag?: string } = {};
		if (archived !== null) {
			filters.archived = archived === 'true';
		}
		if (tag) {
			filters.tag = tag;
		}

		const habits = getAllHabitsWithTags(filters);
		return json({ habits });
	} catch (error) {
		console.error('Error fetching habits:', error);
		return json({ error: 'Failed to fetch habits', code: 'HABIT_FETCH_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
};

// POST /api/habits - Create a new habit
export const POST: RequestHandler = async ({ request }) => {
	try {
		const body = await request.json();
		const { name, active_days, tags } = body;

		// Validation
		if (!name || typeof name !== 'string' || name.length > 100) {
			return json({ error: 'Invalid habit name', code: 'INVALID_NAME' }, { status: 400 });
		}
		if (!active_days || typeof active_days !== 'string' || !/^[01]{7}$/.test(active_days)) {
			return json({ error: 'Invalid active_days format', code: 'INVALID_ACTIVE_DAYS' }, { status: 400 });
		}
		if (tags && !Array.isArray(tags)) {
			return json({ error: 'Tags must be an array', code: 'INVALID_TAGS' }, { status: 400 });
		}

		initDb();
		const habit = createHabitDb({ name, active_days: active_days || '1111111' });

		// Add tags if provided
		if (tags && Array.isArray(tags)) {
			const { addHabitTag } = await import('$lib/db/queries.js');
			for (const tagName of tags) {
				if (typeof tagName === 'string' && tagName.trim()) {
					addHabitTag(habit.id, tagName.trim());
				}
			}
		}

		// Fetch habit with tags
		const habitWithTags = getAllHabitsWithTags().find(h => h.id === habit.id);
		return json(habitWithTags, { status: 201 });
	} catch (error: any) {
		console.error('Error creating habit:', error);
		if (error.code === 'SQLITE_CONSTRAINT') {
			return json({ error: 'Habit name already exists', code: 'HABIT_EXISTS' }, { status: 409 });
		}
		return json({ error: 'Failed to create habit', code: 'HABIT_CREATE_ERROR' }, { status: 500 });
	} finally {
		closeDb();
	}
};
