<script>
	import { setContext } from "svelte";
	import { browser } from "$app/environment";
	import Meta from "$components/Meta.svelte";
	import Title from "$components/story/title.svelte";
	import Paragraphs from "$components/story/paragraphs.svelte";
	import Gender from "$components/story/gender.svelte"
	import copy from "$data/copy.json";
	import version from "$utils/version.js";
	import Street from "../components/story/street-testing.svelte";
	import StreetNew from "../components/story/street.svelte";
	import ExploreSection from "../components/story/explore.svelte";
	import GameReverse from "../components/story/guessing_game_reverse.svelte";
    import { tick } from "svelte";
	import story from "$data/story.json";
	import story2 from "$data/story-new.json";
	import Quiz from "../components/story/quiz.svelte";
	let { data } = $props();

	version();

	const preloadFont = [
		"https://pudding.cool/assets/fonts/tiempos/TiemposTextWeb-Regular.woff2",
		"https://pudding.cool/assets/fonts/tiempos/TiemposTextWeb-Bold.woff2",
		"https://pudding.cool/assets/fonts/atlas/AtlasGrotesk-Regular-Web.woff2",
		"https://pudding.cool/assets/fonts/atlas/AtlasGrotesk-Bold-Web.woff2"
	];

	const { title, description, url, keywords } = copy;
	setContext("copy", copy);
	setContext("data", data);
	let passIntro= $state();
	let titleSection = $state(null)

	async function handleStatus(status) {
		passIntro = status

		if (passIntro) {
            await tick();
            titleSection?.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
        }
	}
</script>
<Meta {title} {description} {url} {preloadFont} {keywords} />
<Quiz sendIntroCompleteStatus={handleStatus}></Quiz>
<!-- <GameReverse sendIntroCompleteStatus={handleStatus}></GameReverse> -->
{#if passIntro}
	<div bind:this={titleSection}>
		<Title />
		<Paragraphs copy={story["intro"]}></Paragraphs>
	</div>	
	<Gender startStage={0} endStage={3} introScroll={true}/>
	<Paragraphs copy={story2["gender-analysis"]}></Paragraphs> -
	 <StreetNew></StreetNew>
	 <Paragraphs copy={story2["conclusion"]}></Paragraphs> -
	 <ExploreSection></ExploreSection>

{/if} 

<!-- <Minicontainer categories={["total","bakery", "pizzeria", "pub"]} hue = "red"></Minicontainer>  -->
<!-- <Minicontainer categories={["auto_retail_service", "locksmith", "home_improvement"]} hue = "blue"></Minicontainer> -->
