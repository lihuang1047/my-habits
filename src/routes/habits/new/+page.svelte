<script lang="ts">
	import { validateHabitName, validateActiveDays, validateTags } from '$lib/utils/validation.js';

	let name = '';
	let activeDays = '1111111';
	let tags = '';
	let loading = false;
	let errors: { [key: string]: string } = {};

	async function createHabit() {
		errors = {};
		loading = true;

		const nameValidation = validateHabitName(name);
		if (!nameValidation.valid) {
			errors.name = nameValidation.error!;
			loading = false;
			return;
		}

		const activeDaysValidation = validateActiveDays(activeDays);
		if (!activeDaysValidation.valid) {
			errors.activeDays = activeDaysValidation.error!;
			loading = false;
			return;
		}

		const tagsArray = tags.split(',').map(t => t.trim()).filter(t => t);
		const tagsValidation = validateTags(tagsArray);
		if (!tagsValidation.valid) {
			errors.tags = tagsValidation.error!;
			loading = false;
			return;
		}

		try {
			const response = await fetch('/api/habits', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, active_days: activeDays, tags: tagsArray })
			});

			if (response.ok) {
				window.location.href = '/habits';
			} else {
				const data = await response.json();
				errors.general = data.error || 'Failed to create habit';
			}
		} catch (error) {
			errors.general = 'Failed to create habit';
		} finally {
			loading = false;
		}
	}

	function setActiveDay(index: number, value: string) {
		const days = activeDays.split('');
		days[index] = value;
		activeDays = days.join('');
	}
</script>

<div class="p-4 md:p-8">
	<div class="max-w-2xl mx-auto">
		<h1 class="text-2xl font-bold text-zinc-900 mb-6">New Habit</h1>

		<div class="bg-white rounded-lg border border-zinc-200 p-6 space-y-4">
			{#if errors.general}
				<div class="bg-red-50 border border-red-200 text-red-700 px-4 py-2 rounded">
					{errors.general}
				</div>
			{/if}

			<div>
				<label class="block text-sm font-medium text-zinc-700 mb-1">Name</label>
				<input
					type="text"
					bind:value={name}
					class="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
					placeholder="e.g., Morning Exercise" />
				{#if errors.name}
					<p class="text-red-600 text-sm mt-1">{errors.name}</p>
				{/if}
			</div>

			<div>
				<label class="block text-sm font-medium text-zinc-700 mb-1">Active Days</label>
				<div class="flex space-x-2">
					{#each ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] as day, index}
						<div class="flex flex-col items-center">
							<button
								type="button"
								class="w-10 h-10 rounded {activeDays[index] === '1' ? 'bg-emerald-600 text-white' : 'bg-zinc-200 text-zinc-700'} hover:opacity-80 transition-opacity"
								on:click={() => setActiveDay(index, activeDays[index] === '1' ? '0' : '1')}>
								{day.charAt(0)}
							</button>
						</div>
					{/each}
				</div>
				<p class="text-xs text-zinc-500 mt-1">Click to toggle active days</p>
				{#if errors.activeDays}
					<p class="text-red-600 text-sm mt-1">{errors.activeDays}</p>
				{/if}
			</div>

			<div>
				<label class="block text-sm font-medium text-zinc-700 mb-1">Tags (comma-separated)</label>
				<input
					type="text"
					bind:value={tags}
					class="w-full px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
					placeholder="e.g., Health, Fitness" />
				{#if errors.tags}
					<p class="text-red-600 text-sm mt-1">{errors.tags}</p>
				{/if}
			</div>

			<div class="flex space-x-2 pt-4">
				<button
					class="flex-1 bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:opacity-50"
					disabled={loading}
					on:click={createHabit}>
					{loading ? 'Creating...' : 'Create Habit'}
				</button>
				<a
					href="/habits"
					class="flex-1 bg-zinc-200 text-zinc-700 px-4 py-2 rounded-lg hover:bg-zinc-300 transition-colors text-center">
					Cancel
				</a>
			</div>
		</div>
	</div>
</div>
