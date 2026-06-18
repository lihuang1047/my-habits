import { writable } from 'svelte/store';

export interface Habit {
	id: number;
	name: string;
	active_days: string;
	archived: boolean;
	created_at: number;
	updated_at: number;
	tags: string[];
}

function createHabitsStore() {
	const { subscribe, set, update } = writable<Habit[]>([]);

	return {
		subscribe,
		set,
		update,
		add: (habit: Habit) => update(habits => [...habits, habit]),
		updateHabit: (id: number, habit: Partial<Habit>) =>
			update(habits => habits.map(h => (h.id === id ? { ...h, ...habit } : h))),
		remove: (id: number) => update(habits => habits.filter(h => h.id !== id)),
		reset: () => set([])
	};
}

export const habits = createHabitsStore();
