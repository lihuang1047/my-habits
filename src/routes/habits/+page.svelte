<script lang="ts">
	import { onMount } from 'svelte';
	import { habits } from '$lib/stores/habits.js';
	import type { Habit } from '$lib/stores/habits.js';

	let habitList: Habit[] = [];
	let showArchived = false;
	let loading = true;

	onMount(async () => {
		await fetchHabits();
	});

	async function fetchHabits() {
		try {
			const response = await fetch('/api/habits' + (showArchived ? '?archived=true' : ''));
			const data = await response.json();
			habitList = data.habits;
		} catch (error) {
			console.error('Failed to fetch habits:', error);
		} finally {
			loading = false;
		}
	}

	async function toggleArchived() {
		showArchived = !showArchived;
		await fetchHabits();
	}

	async function deleteHabit(id: number) {
		if (!confirm('Are you sure you want to delete this habit? This will also delete all historical logs.')) {
			return;
		}

		try {
			const response = await fetch(`/api/habits/${id}`, { method: 'DELETE' });
			if (response.ok) {
				await fetchHabits();
			}
		} catch (error) {
			console.error('Failed to delete habit:', error);
		}
	}
</script>

<div class="p-4 md:p-8">
	<div class="max-w-4xl mx-auto">
		<div class="flex justify-between items-center mb-6">
			<h1 class="text-2xl font-bold text-zinc-900">Habits</h1>
			<button
				class="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
				onclick={() => (window.location.href = '/habits/new')}>
				+ New Habit
			</button>
		</div>

		<div class="mb-4">
			<label class="flex items-center space-x-2">
				<input type="checkbox" bind:checked={showArchived} on:change={toggleArchived} />
				<span class="text-zinc-700">Show archived habits</span>
			</label>
		</div>

		{#if loading}
			<div class="text-center py-8 text-zinc-500">Loading...</div>
		{:else if habitList.length === 0}
			<div class="text-center py-8 text-zinc-500">
				{showArchived ? 'No archived habits' : 'No habits yet. Create your first habit to get started!'}
			</div>
		{:else}
			<div class="space-y-3">
				{#each habitList as habit}
					<div
						class="bg-white rounded-lg border border-zinc-200 p-4 hover:border-zinc-300 transition-colors">
						<div class="flex justify-between items-start">
							<div class="flex-1">
								<h2 class="text-lg font-semibold text-zinc-900">{habit.name}</h2>
								<div class="flex flex-wrap gap-2 mt-2">
									{#each habit.tags as tag}
										<span class="bg-zinc-100 text-zinc-700 px-2 py-1 rounded text-sm">
											{tag}
										</span>
									{/each}
								</div>
								<div class="mt-2 text-sm text-zinc-500">
									{habit.archived ? 'Archived' : 'Active'}
								</div>
							</div>
							<div class="flex space-x-2 ml-4">
								<button
									class="text-zinc-600 hover:text-emerald-600 transition-colors"
									onclick={() => (window.location.href = `/habits/${habit.id}`)}>
									View
								</button>
								<button
									class="text-zinc-600 hover:text-red-600 transition-colors"
									onclick={() => deleteHabit(habit.id)}>
									Delete
								</button>
							</div>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
