<script>
	let { copy } = $props()
</script>

<div class="outer-container">
	<div class="text-container">
		{#each copy as content, i}
			<p>{@html content}</p>
		{/each}
	</div>
	<div class="transparent-placeholder"></div>
</div>

<style>

	.outer-container {
		background-color: #fdfaf4;
		position: relative;
		width: 100%;
		align-items: center;
		display: flex;
		flex-direction: column;
		/* padding: 8%; */
		padding-bottom: 6%;
		padding-top: 2%;
	}

	.text-container {
		width: 40svw;
		font-size: large;
		font-family: var(--font-sans);
	}

	


</style>
