<script lang="ts">
	import { onMount } from 'svelte';
	import { formatDate, isDateToday, isDateActive, getPreviousDay, getNextDay } from '$lib/utils/date.js';
	import { ui } from '$lib/stores/ui.js';

	let habits: any[] = [];
	let logs: string[] = [];
	let selectedDate = formatDate(new Date());
	let loading = true;

	onMount(async () => {
		await fetchData();
	});

	async function fetchData() {
		try {
			const [habitsResponse, logsResponse] = await Promise.all([
				fetch('/api/habits'),
				fetch(`/api/logs?start_date=${selectedDate}&end_date=${selectedDate}`)
			]);
			const habitsData = await habitsResponse.json();
			const logsData = await logsResponse.json();
			habits = habitsData.habits.filter((h: any) => !h.archived);
			logs = logsData.logs.map((l: any) => l.log_date);
		} catch (error) {
			console.error('Failed to fetch data:', error);
		} finally {
			loading = false;
		}
	}

	async function changeDate(delta: number) {
		if (delta === -1) {
			selectedDate = getPreviousDay(selectedDate);
		} else if (delta === 1) {
			selectedDate = getNextDay(selectedDate);
		}
		await fetchData();
	}

	async function toggleHabit(habitId: number) {
		try {
			const response = await fetch('/api/logs/toggle', {
				method: 'PUT',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ habit_id: habitId, log_date: selectedDate })
			});
			if (response.ok) {
				await fetchData();
			}
		} catch (error) {
			console.error('Failed to toggle habit:', error);
		}
	}

	$: activeHabits = habits.filter(h => isDateActive(selectedDate, h.active_days));
	$: completedCount = activeHabits.filter(h => logs.includes(selectedDate)).length;
	$: completionRate = activeHabits.length > 0 ? Math.round((completedCount / activeHabits.length) * 100) : 0;
</script>

<div class="p-4 md:p-8">
	<div class="max-w-4xl mx-auto">
		<div class="flex justify-between items-center mb-6">
			<h1 class="text-2xl font-bold text-zinc-900">Checklist</h1>
			<button
				class="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
				onclick={() => (window.location.href = '/habits/new')}>
				+ New Habit
			</button>
		</div>

		<div class="bg-white rounded-lg border border-zinc-200 p-4 mb-6">
			<div class="flex items-center justify-between">
				<button
					class="text-zinc-600 hover:text-zinc-900 transition-colors"
					on:click={() => changeDate(-1)}>
					← Previous
				</button>
				<div class="text-center">
					<div class="text-lg font-semibold text-zinc-900">
						{isDateToday(selectedDate) ? 'Today' : selectedDate}
					</div>
					<div class="text-sm text-zinc-500">
						{completedCount} / {activeHabits.length} completed ({completionRate}%)
					</div>
				</div>
				<button
					class="text-zinc-600 hover:text-zinc-900 transition-colors"
					on:click={() => changeDate(1)}>
					Next →
				</button>
			</div>
		</div>

		{#if loading}
			<div class="text-center py-8 text-zinc-500">Loading...</div>
		{:else if activeHabits.length === 0}
			<div class="text-center py-8 text-zinc-500">
				{habits.length === 0
					? 'No habits yet. Create your first habit to get started!'
					: 'No habits scheduled for this day.'}
			</div>
		{:else}
			<div class="space-y-3">
				{#each activeHabits as habit}
					<div
						class="bg-white rounded-lg border border-zinc-200 p-4 hover:border-zinc-300 transition-colors">
						<div class="flex items-center justify-between">
							<div class="flex-1">
								<h2 class="text-lg font-semibold text-zinc-900">{habit.name}</h2>
								<div class="flex flex-wrap gap-2 mt-2">
									{#each habit.tags as tag}
										<span class="bg-zinc-100 text-zinc-700 px-2 py-1 rounded text-sm">
											{tag}
										</span>
									{/each}
								</div>
							</div>
							<button
								class="ml-4 w-8 h-8 rounded-full border-2 {logs.includes(selectedDate)
									? 'bg-emerald-600 border-emerald-600 text-white'
									: 'border-zinc-300 text-transparent hover:border-emerald-600'} transition-colors flex items-center justify-center"
								on:click={() => toggleHabit(habit.id)}>
								{#if logs.includes(selectedDate)}
									<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
										<path
											fill-rule="evenodd"
											d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
											clip-rule="evenodd" />
									</svg>
								{/if}
							</button>
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</div>
