import { writable } from 'svelte/store';

export interface Tag {
	id: number;
	name: string;
	created_at: number;
	updated_at: number;
}

function createTagsStore() {
	const { subscribe, set, update } = writable<Tag[]>([]);

	return {
		subscribe,
		set,
		update,
		add: (tag: Tag) => update(tags => [...tags, tag]),
		remove: (id: number) => update(tags => tags.filter(t => t.id !== id)),
		reset: () => set([])
	};
}

export const tags = createTagsStore();
