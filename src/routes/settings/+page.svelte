<script lang="ts">
	import { onMount } from 'svelte';

	let tags: any[] = [];
	let newTagName = '';
	let loading = true;

	onMount(async () => {
		await fetchTags();
	});

	async function fetchTags() {
		try {
			const response = await fetch('/api/tags');
			const data = await response.json();
			tags = data.tags;
		} catch (error) {
			console.error('Failed to fetch tags:', error);
		} finally {
			loading = false;
		}
	}

	async function createTag() {
		if (!newTagName.trim()) return;

		try {
			const response = await fetch('/api/tags', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name: newTagName.trim() })
			});
			if (response.ok) {
				newTagName = '';
				await fetchTags();
			}
		} catch (error) {
			console.error('Failed to create tag:', error);
		}
	}

	async function deleteTag(id: number) {
		if (!confirm('Are you sure you want to delete this tag?')) return;

		try {
			const response = await fetch(`/api/tags/${id}`, { method: 'DELETE' });
			if (response.ok) {
				await fetchTags();
			}
		} catch (error) {
			console.error('Failed to delete tag:', error);
		}
	}

	async function exportData() {
		try {
			const response = await fetch('/api/export');
			const data = await response.json();
			const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = `my-habits-export-${new Date().toISOString().split('T')[0]}.json`;
			a.click();
			URL.revokeObjectURL(url);
		} catch (error) {
			console.error('Failed to export data:', error);
		}
	}

	async function importData(event: Event) {
		const input = event.target as HTMLInputElement;
		const file = input.files?.[0];
		if (!file) return;

		try {
			const text = await file.text();
			const data = JSON.parse(text);
			const response = await fetch('/api/import', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify(data)
			});
			if (response.ok) {
				alert('Data imported successfully');
				await fetchTags();
			}
		} catch (error) {
			console.error('Failed to import data:', error);
			alert('Failed to import data');
		}
		input.value = '';
	}
</script>

<div class="p-4 md:p-8">
	<div class="max-w-4xl mx-auto space-y-6">
		<h1 class="text-2xl font-bold text-zinc-900">Settings</h1>

		<!-- Tags Management -->
		<div class="bg-white rounded-lg border border-zinc-200 p-6">
			<h2 class="text-lg font-semibold text-zinc-900 mb-4">Tags</h2>
			<div class="flex space-x-2 mb-4">
				<input
					type="text"
					bind:value={newTagName}
					class="flex-1 px-3 py-2 border border-zinc-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
					placeholder="New tag name"
					on:keydown={(e) => e.key === 'Enter' && createTag()} />
				<button
					class="bg-emerald-600 text-white px-4 py-2 rounded-lg hover:bg-emerald-700 transition-colors"
					on:click={createTag}>
					Add Tag
				</button>
			</div>
			{#if loading}
				<div class="text-zinc-500">Loading...</div>
			{:else if tags.length === 0}
				<div class="text-zinc-500">No tags yet</div>
			{:else}
				<div class="space-y-2">
					{#each tags as tag}
						<div class="flex justify-between items-center py-2 border-b border-zinc-100 last:border-0">
							<span class="text-zinc-700">{tag.name}</span>
							<button
								class="text-zinc-600 hover:text-red-600 transition-colors"
								on:click={() => deleteTag(tag.id)}>
								Delete
							</button>
						</div>
					{/each}
				</div>
			{/if}
		</div>

		<!-- Data Import/Export -->
		<div class="bg-white rounded-lg border border-zinc-200 p-6">
			<h2 class="text-lg font-semibold text-zinc-900 mb-4">Data Management</h2>
			<div class="space-y-4">
				<div>
					<h3 class="text-sm font-medium text-zinc-700 mb-2">Export Data</h3>
					<button
						class="bg-zinc-200 text-zinc-700 px-4 py-2 rounded-lg hover:bg-zinc-300 transition-colors"
						on:click={exportData}>
						Export All Data
					</button>
				</div>
				<div>
					<h3 class="text-sm font-medium text-zinc-700 mb-2">Import Data</h3>
					<input type="file" accept=".json" on:change={importData} class="text-sm text-zinc-600" />
				</div>
			</div>
		</div>

		<!-- App Info -->
		<div class="bg-white rounded-lg border border-zinc-200 p-6">
			<h2 class="text-lg font-semibold text-zinc-900 mb-4">About</h2>
			<div class="text-sm text-zinc-600 space-y-1">
				<p><strong>my-habits</strong> - A lightweight habit tracking application</p>
				<p>Built with SvelteKit, SQLite, and TailwindCSS</p>
				<p>Version 1.0.0</p>
			</div>
		</div>
	</div>
</div>
