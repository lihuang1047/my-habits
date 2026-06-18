<script lang="ts">
	import { onMount } from 'svelte';
	import { page } from '$app/stores';
	import { calculateCurrentStreak, calculateLongestStreak, calculateCompletionRate } from '$lib/utils/streak.js';
	import { formatDate, isDateToday } from '$lib/utils/date.js';

	let habit: any = null;
	let logs: any[] = [];
	let loading = true;
	let editing = false;
	let editName = '';
	let editActiveDays = '';
	let editTags: string[] = [];

	onMount(async () => {
		await fetchHabit();
		await fetchLogs();
	});

	async function fetchHabit() {
		try {
			const response = await fetch(`/api/habits/${$page.params.id}`);
			if (response.ok) {
				habit = await response.json();
				editName = habit.name;
				editActiveDays = habit.active_days;
				editTags = habit.tags;
			}
		} catch (error) {
			console.error('Failed to fetch habit:', error);
		}
	}

	async function fetchLogs() {
		try {
			const response = await fetch(`/api/logs?habit_id=${$page.params.id}`);
			if (response.ok) {
				const data = await response.json();
				logs = data.logs.map((l: any) => l.log_date);
			}
		} catch (error) {
			console.error('Failed to fetch logs:', error);
		} finally {
			loading = false;
		}
	}

	async function saveEdit() {
		try {
			const response = await fetch(`/api/habits/${$page.params.id}`, {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: editName, active_days: editActiveDays, tags: editTags })
			});
			if (response.ok) {
				editing = false;
				await fetchHabit();
			}
		} catch (error) {
			console.error('Failed to update habit:', error);
		}
	}

	async function toggleLog(date: string) {
		try {
			const response = await fetch('/api/logs/toggle', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ habit_id: habit.id, log_date: date })
			});
			if (response.ok) {
				await fetchLogs();
			}
		} catch (error) {
			console.error('Failed to toggle log:', error);
		}
	}

	$: if (habit && logs.length > 0) {
		const currentStreak = calculateCurrentStreak(logs, habit.active_days);
		const longestStreak = calculateLongestStreak(logs, habit.active_days);
		const completionRate = calculateCompletionRate(logs, habit.active_days, habit.created_at ? formatDate(new Date(habit.created_at * 1000)) : formatDate(new Date()));
	}
</script>

<div class="p-4 md:p-8">
	<div class="max-w-4xl mx-auto">
		{#if loading}
			<div class="text-center py-8 text-zinc-500">Loading...</div>
		{:else if !habit}
			<div class="text-center py-8 text-zinc-500">Habit not found</div>
		{:else}
			<div class="bg-white rounded-lg border border-zinc-200 p-6 mb-6">
				{#if editing}
					<div class="space-y-4">
						<div>
							<label class="block text-sm font-medium text-zinc-700 mb-1">Name</label>
							<input type="text" bind:value={editName} class="w-full px-3 py-2 border border-zinc-300 rounded-lg" />
						</div>
						<div>
							<label class="block text-sm font-medium text-zinc-700 mb-1">Active Days (Mon-Sun)</label>
							<input type="text" bind:value={editActiveDays} class="w-full px-3 py-2 border border-zinc-300 rounded-lg" />
							<p class="text-xs text-zinc-500 mt-1">7-character binary string (e.g., 1111111 for daily)</p>
						</div>
						<div>
							<label class="block text-sm font-medium text-zinc-700 mb-1">Tags (comma-separated)</label>
							<input type="text" bind:value={editTags} class="w-full px-3 py-2 border border-zinc-300 rounded-lg" />
						</div>
						<div class="flex space-x-2">
							<button class="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700" on:click={saveEdit}>
								Save
							</button>
							<button class="bg-zinc-200 text-zinc-700 px-4 py-2 rounded-lg hover:bg-zinc-300" on:click={() => (editing = false)}>
								Cancel
							</button>
						</div>
					</div>
				{:else}
					<div class="flex justify-between items-start">
						<div>
							<h1 class="text-2xl font-bold text-zinc-900">{habit.name}</h1>
							<div class="flex flex-wrap gap-2 mt-2">
								{#each habit.tags as tag}
									<span class="bg-zinc-100 text-zinc-700 px-2 py-1 rounded text-sm">
										{tag}
									</span>
								{/each}
							</div>
							<div class="mt-2 text-sm text-zinc-500">
								{habit.archived ? 'Archived' : 'Active'} • Created {formatDate(new Date(habit.created_at * 1000), 'MMM d, yyyy')}
							</div>
						</div>
						<button class="bg-zinc-200 text-zinc-700 px-4 py-2 rounded-lg hover:bg-zinc-300" on:click={() => (editing = true)}>
							Edit
						</button>
					</div>
				{/if}
			</div>

			<div class="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
				<div class="bg-white rounded-lg border border-zinc-200 p-4">
					<div class="text-sm text-zinc-500">Current Streak</div>
					<div class="text-2xl font-bold text-emerald-600">{calculateCurrentStreak(logs, habit.active_days)}</div>
				</div>
				<div class="bg-white rounded-lg border border-zinc-200 p-4">
					<div class="text-sm text-zinc-500">Longest Streak</div>
					<div class="text-2xl font-bold text-zinc-900">{calculateLongestStreak(logs, habit.active_days).length}</div>
				</div>
				<div class="bg-white rounded-lg border border-zinc-200 p-4">
					<div class="text-sm text-zinc-500">Completion Rate</div>
					<div class="text-2xl font-bold text-zinc-900">{calculateCompletionRate(logs, habit.active_days, habit.created_at ? formatDate(new Date(habit.created_at * 1000)) : formatDate(new Date()))}%</div>
				</div>
			</div>

			<div class="bg-white rounded-lg border border-zinc-200 p-6">
				<h2 class="text-lg font-semibold text-zinc-900 mb-4">Recent Activity</h2>
				<div class="space-y-2">
					{#if logs.length === 0}
						<div class="text-zinc-500">No logs yet</div>
					{:else}
						{#each logs.slice(0, 10) as log}
							<div class="flex justify-between items-center py-2 border-b border-zinc-100 last:border-0">
								span class="text-zinc-700">{log}</span>
								<button
									class="text-zinc-600 hover:text-red-600 transition-colors"
									onclick={() => toggleLog(log)}>
									{isDateToday(log) ? 'Undo' : 'Delete'}
								</button>
							</div>
						{/each}
					{/if}
				</div>
			</div>
		{/if}
	</div>
</div>
