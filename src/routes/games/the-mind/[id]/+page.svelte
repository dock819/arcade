<script>
	import { onMount } from 'svelte';
	import { MindStatus, MIN_PLAYERS } from '@chingchiehwang/arcade-core';
	import { MindConnection } from '#lib/mind.svelte.js';

	let { data } = $props();

	let conn = $state(null);

	onMount(() => {
		conn = new MindConnection(data.room.id, data.realtimeUrl);
		return () => conn.destroy();
	});

	const state = $derived(conn?.state);
	const game = $derived(state?.game);
	const myLowest = $derived(game?.hand.length ? game.hand[0] : null);
	const away = $derived(state ? state.members.filter((m) => !m.connected) : []);
	const paused = $derived(away.length > 0);
	const canPlay = $derived(state?.phase === 'playing' && game.status === MindStatus.PLAYING && myLowest !== null && !paused);
	const topCard = $derived(game?.pile.length ? game.pile[game.pile.length - 1] : null);

	const outcomeText = {
		won: 'The team won!',
		lost: 'The team ran out of lives.',
		abandoned: 'The game ended because a player left.'
	};
</script>

<svelte:head>
	<title>The Mind {data.room.id} | ChingChieh Wang</title>
</svelte:head>

<h1>The Mind: room {data.room.id}</h1>

{#if conn?.fatal}
	<p role="alert">{conn.fatal}</p>
{:else if !state}
	<p>Connecting... (the server may take up to a minute to wake up)</p>
{:else}
	{#if conn.reconnecting}
		<p role="status">Connection lost. Reconnecting...</p>
	{/if}

	{#if state.phase === 'lobby'}
		<p>Code: <strong>{state.roomId}</strong></p>
		<h2>Players</h2>
		<ul>
			{#each state.members as m (m.id)}
				<li>{m.name}: {m.connected ? 'connected' : 'disconnected'}</li>
			{/each}
		</ul>
		<button type="button" disabled={state.members.length < MIN_PLAYERS} onclick={() => conn.start()}>
			Start game
		</button>
	{:else}
		<p>Level {game.level} of {game.maxLevel} · Lives: <span class="lives">{game.lives}</span></p>

		{#if state.phase === 'finished'}
			<p role="status"><strong>{outcomeText[state.result.outcome]}</strong></p>
		{:else if paused}
			<p role="status">
				Paused: waiting for {away.map((m) => m.name).join(', ')}
				to reconnect.
			</p>
		{/if}

		<h2>Pile</h2>
		<p class="card" aria-live="polite">{topCard === null ? 'Empty' : topCard}</p>

		<h2>Your hand</h2>
		{#if game.hand.length === 0}
			<p>No cards left.</p>
		{:else}
			<ul class="hand">
				{#each game.hand as card (card)}
					<li class="card">{card}</li>
				{/each}
			</ul>
		{/if}
		<button type="button" disabled={!canPlay} onclick={() => conn.play()}>
			{myLowest === null ? 'No cards' : 'Play ' + myLowest}
		</button>

		<h2>Players</h2>
		<ul>
			{#each state.members as m (m.id)}
				{@const count = game.players.find((p) => p.id === m.id).cardCount}
				<li>
					{m.name}:
					{m.connected ? 'connected' : 'disconnected'},
					{count} {count === 1 ? 'card' : 'cards'}
				</li>
			{/each}
		</ul>
	{/if}
{/if}

<style>
	.hand {
		display: flex;
		flex-wrap: wrap;
		gap: 0.5rem;
		padding: 0;
		list-style: none;
	}

	.card {
		display: inline-flex;
		width: 3rem;
		height: 4rem;
		align-items: center;
		justify-content: center;
		margin: 0;
		border: 2px solid var(--black);
		border-radius: 6px;
		background: #fff;
		font-weight: 700;
	}

	.lives {
		padding: 0 0.5rem;
		border-radius: 6px;
		background: var(--orange);
		font-weight: 700;
	}

	button {
		min-height: 44px;
		padding: 0 1rem;
		font: inherit;
	}
</style>
