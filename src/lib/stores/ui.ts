import { writable } from 'svelte/store';

export interface Toast {
	id: number;
	message: string;
	type: 'success' | 'error' | 'info';
	duration?: number;
}

export interface Modal {
	id: string;
	title: string;
	component: any;
	props?: any;
}

function createUIStore() {
	const { subscribe, set, update } = writable<{
		selectedDate: string;
		toasts: Toast[];
		activeModal: Modal | null;
	}>({
		selectedDate: new Date().toISOString().split('T')[0],
		toasts: [],
		activeModal: null
	});

	return {
		subscribe,
		set,
		update,
		setSelectedDate: (date: string) =>
			update(state => ({ ...state, selectedDate: date })),
		addToast: (toast: Omit<Toast, 'id'>) =>
			update(state => ({
				...state,
				toasts: [...state.toasts, { ...toast, id: Date.now() }]
			})),
		removeToast: (id: number) =>
			update(state => ({
				...state,
				toasts: state.toasts.filter(t => t.id !== id)
			})),
		openModal: (modal: Modal) =>
			update(state => ({ ...state, activeModal: modal })),
		closeModal: () =>
			update(state => ({ ...state, activeModal: null }))
	};
}

export const ui = createUIStore();
