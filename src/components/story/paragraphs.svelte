<script>
	import copy from "$data/story-new.json";
	import {
	} from "d3";
	let text = copy["gender-analysis"]

	let numGraphs = text.length-1;
	/*** DIMENSIONS ***/
	let svgHeight = $state(0)
	let containerWidth = $state(0);
	let containerHeight = $state(0);
	let margin = { top: 20, right: 24, bottom: 30, left: 24 };
	let width = $derived(containerWidth - margin.left - margin.right);
	let height = $derived(containerHeight - margin.top - margin.bottom);


</script>

<div class="outer-container">
	<div class="text-container">
		{#each text as content, i}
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
		padding: 8%;
		padding-bottom: 6%;
		padding-top: 4%;
	}

	.text-container {
		width: 40vw;
	}
	p {
		font-size: large;
		font-family: var(--font-sans);
	}
	:global(text) {
		/* font-family: "Atlas Grotesk"; */
		font-family: var(--font-sans);
		font-size: large;
		font-weight: 600;
	}
	h1 {
		margin-top: 0px;
		font-size: 64px;
		font-weight: 600;
		margin-bottom: 70px;
		font-family: var(--font-sans);
	}
	


</style>
