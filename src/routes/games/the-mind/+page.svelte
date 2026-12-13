<script>
	import { enhance } from '$app/forms';

	let { form } = $props();
</script>

<svelte:head>
	<title>The Mind | ChingChieh Wang</title>
</svelte:head>

<h1>The Mind</h1>

{#if form?.error}
	<p role="alert">{form.error}</p>
{/if}

<form method="POST" action="?/create" use:enhance>
	<button type="submit">Create a room</button>
</form>

<h2>Join a room</h2>
<form method="POST" action="?/join" use:enhance>
	<label for="code">Room code</label>
	<input id="code" name="code" maxlength="6" required />
	<button type="submit">Join</button>
</form>
