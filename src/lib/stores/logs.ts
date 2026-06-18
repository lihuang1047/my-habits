import { writable } from 'svelte/store';

export interface Log {
	id: number;
	habit_id: number;
	log_date: string;
	created_at: number;
}

function createLogsStore() {
	const { subscribe, set, update } = writable<Log[]>([]);

	return {
		subscribe,
		set,
		update,
		add: (log: Log) => update(logs => [...logs, log]),
		remove: (id: number) => update(logs => logs.filter(l => l.id !== id)),
		toggle: (habit_id: number, log_date: string) =>
			update(logs => {
				const existing = logs.find(l => l.habit_id === habit_id && l.log_date === log_date);
				if (existing) {
					return logs.filter(l => l.id !== existing.id);
				} else {
					return [...logs, { id: Date.now(), habit_id, log_date, created_at: Math.floor(Date.now() / 1000) }];
				}
			}),
		reset: () => set([])
	};
}

export const logs = createLogsStore();
