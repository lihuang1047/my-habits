<script lang="ts">
	import '../app.css';
	import { ui } from '$lib/stores/ui.js';
	import { page } from '$app/stores';

	$: currentRoute = $page.url.pathname;
</script>

<svelte:head>
	<title>my-habits</title>
</svelte:head>

<div class="min-h-screen bg-zinc-50 flex flex-col md:flex-row">
	<!-- Mobile bottom navigation -->
	<nav class="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-zinc-200 z-50">
		<div class="flex justify-around py-2">
			<a
				href="/checklist"
				class="flex flex-col items-center px-4 py-2 {currentRoute === '/checklist' ? 'text-emerald-600' : 'text-zinc-600'}">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
				</svg>
				<span class="text-xs mt-1">Checklist</span>
			</a>
			<a
				href="/habits"
				class="flex flex-col items-center px-4 py-2 {currentRoute === '/habits' ? 'text-emerald-600' : 'text-zinc-600'}">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
				</svg>
				<span class="text-xs mt-1">Habits</span>
			</a>
			<a
				href="/settings"
				class="flex flex-col items-center px-4 py-2 {currentRoute === '/settings' ? 'text-emerald-600' : 'text-zinc-600'}">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
				</svg>
				<span class="text-xs mt-1">Settings</span>
			</a>
		</div>
	</nav>

	<!-- Desktop sidebar navigation -->
	<nav class="hidden md:flex md:w-64 md:flex-col md:border-r md:border-zinc-200 md:bg-white md:p-4">
		<div class="mb-8">
			<h1 class="text-2xl font-bold text-zinc-900">my-habits</h1>
		</div>
		<div class="flex flex-col space-y-2">
			<a
				href="/checklist"
				class="flex items-center px-4 py-2 rounded-lg {currentRoute === '/checklist' ? 'bg-emerald-100 text-emerald-700' : 'text-zinc-700 hover:bg-zinc-100'}">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
				</svg>
				Checklist
			</a>
			<a
				href="/habits"
				class="flex items-center px-4 py-2 rounded-lg {currentRoute === '/habits' ? 'bg-emerald-100 text-emerald-700' : 'text-zinc-700 hover:bg-zinc-100'}">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
				</svg>
				Habits
			</a>
			<a
				href="/settings"
				class="flex items-center px-4 py-2 rounded-lg {currentRoute === '/settings' ? 'bg-emerald-100 text-emerald-700' : 'text-zinc-700 hover:bg-zinc-100'}">
				<svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 mr-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
				</svg>
				Settings
			</a>
		</div>
	</nav>

	<!-- Main content area -->
	<main class="flex-1 pb-16 md:pb-0 md:ml-0">
		<slot />
	</main>
</div>
