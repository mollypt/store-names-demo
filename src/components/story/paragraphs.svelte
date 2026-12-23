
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
		padding: 2rem 1.5rem 3%;
		box-sizing: border-box;
	}

	.text-container {
		width: 100%;
		max-width: 35rem;
		font-size: large;
		line-height: 1.6;
		font-family: var(--font-sans);
	}

	.text-container p {
		margin-top: 0;
		margin-bottom: 1.2em;
	}

	@media (max-width: 600px) {
		.outer-container {
			padding: 1.5rem 1.25rem 2rem;
		}

		.text-container {
			font-size: 1rem;
			line-height: 1.55;
		}
	}
</style>
