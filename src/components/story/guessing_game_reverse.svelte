<script>
	import "$styles/app.css";
    import storeOrders from "$data/quiz-order.csv"
    import script from "$data/quiz-script.csv"
    import nameMap from "$data/category-name-map.csv";

	/*** SCROLLY ***/
	let value = $state(-1);

	/*** DIMENSIONS ***/
	let containerWidth = $state(0);
	let containerHeight = $state(0);
	let margin = { top: 20, right: 24, bottom: 30, left: 24 };
	let width = $derived(containerWidth - margin.left - margin.right);
	let height = $derived(containerHeight - margin.top - margin.bottom);

	let currentRound = $state(0);
	let currentRoundReveal = $state(false);

	let { sendIntroCompleteStatus }  = $props();

    // get mapping of data names to illustration names
    const dataToIllustration = Object.fromEntries(
        nameMap.map(row => [row.data, row.illustration])
    );
    const illustrationToData = Object.fromEntries(
        nameMap.map(row => [row.illustration, row.data])
    );

	const roundCorrect = $state([0, 0, 0]) // 0 = unanswered, 1 = correct, -1 = incorrect

	let chosenAnswer = $state(-1)

    const textByRound = script.map(entry=>({title: entry.title, subtitle: entry.subtitle, reveal: entry.reveal}))
	const answerIndices = [1, 2, 1]
	const storesByRound = storeOrders.filter(row=>row.level==="quiz").map(entry=>[entry.store1, entry.store2,entry.store3])
    const answerIndicesByRound = storeOrders.filter(row=>row.level==="reveal").map(entry=>[entry.store1, entry.store2,entry.store3])

	function incrementRound() {
		if (currentRound<2) currentRound+=1
		if (currentRound==2) sendIntroCompleteStatus(true)
		currentRoundReveal=false;
	}
</script>
<div class="street-container">
	{#if !currentRoundReveal}
		<h3 class="title-text">{textByRound[currentRound].title}</h3>
		<p class="subtitle-text">{@html textByRound[currentRound].subtitle}</p>
	{/if}
	<div class="buildings-container">
		{#each storesByRound[currentRound] as store, i}
		<div class="building-container {`round-${currentRound}`}">
			{#if !currentRoundReveal}
				<img class="blank" src="src/data/guessing-game/{dataToIllustration[store]}-gray-{i+1}.png" alt="storefront" >
				<img class="full" src="src/data/guessing-game/{dataToIllustration[store]}-fill-{i+1}.png" alt="storefront" 
				onclick={() => {
					roundCorrect[currentRound]= (i==answerIndicesByRound[currentRound]) ? "correct" : "incorrect"
					chosenAnswer = i;
					currentRoundReveal=true;
				}	
				} role="presentation">
				{:else}
				{#if i == chosenAnswer}
					<div class="reveal-text-container">
						<h4 class="verdict">{i==answerIndicesByRound[currentRound] ? "Correct!" : "Incorrect!"}</h4>
						<p>{textByRound[currentRound].reveal}</p>
						<p class="next" onclick={() => { 
							incrementRound(); }} 
							role="presentation">	
							{`Next stop >>`}</p>
					</div>
				{/if}

			<img
				class={i == answerIndices[currentRound] ? "full revealed" : "reveal"}
				src="src/data/guessing-game/{dataToIllustration[store]}-{(i==answerIndices[currentRound]) ? "fill" : "reveal"}-{i+1}.png"
				alt="storefront"
				onclick={() => {
					roundCorrect[currentRound] = (i == answerIndices[currentRound]) ? "correct" : "incorrect";
					incrementRound();
				}}
				role="presentation"
			/>
			{/if}
		</div>
		{/each}
	</div>
	<div class = "sidewalk"></div>
	<div class = "fill-bottom"></div>
	<div class = "progress-panel">
		<p>{currentRound+1}/3 names</p>
		<div class="dots-container">
			{#each storesByRound[currentRound] as store, i}
				<div class="progress-dot" 
				class:current={i===currentRound}
				class:correct={roundCorrect[i]==="correct"}
				class:incorrect={roundCorrect[i]==="incorrect"}
				id=i></div>
			{/each}
		</div>
		<p 	class="skip" onclick={() => {
			sendIntroCompleteStatus(true)
		}	
		} role="presentation">
		Skip Quiz</p>
	</div>
</div>
<style>

.title-text {
    font-family: var(--font-sans);
	/* font-family: "Carnaby Street"; */
    position: absolute;
	font-size: xx-large;
    top: 6%;
    width: 100%;
    text-align: center;
    font-weight: bold;
    z-index: 20;
}

.verdict {
	font-weight: bold;
}
p {
    height: fit-content;
    text-align: center;
}

p.next {
	font-weight: bold;
	text-transform: uppercase;
}
p.next:hover {
	cursor: pointer;
}

.subtitle-text {
    font-family: var(--font-sans);
    position: absolute;
    top: 17%;
    width: 100%;
    text-align: center;
    font-weight: 500;
    z-index: 20;
	font-size: medium;

}

.street-container {
    height: 100svh;
    width: 100svw;
    position: relative;
    overflow: hidden;
    background: #fdfaf4;
}

.buildings-container {
    display: flex;
    flex-direction: row;
    width: 96%;
    height: 84.5svh;
    margin: auto;
    position: relative;
    z-index: 5;
}

.building-container {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    position: relative;
    min-width: 0;
}

.reveal-text-container {
    display: flex;
    flex-direction: column;
    width: 55%;
    gap: 2%;
	margin: auto;
    font-family: var(--font-sans);
    text-align: center;
	position: absolute;
	bottom: 60%;
}

/* Building images */
.building-container img {
    display: block;
    width: 100%;
    height: auto;
    flex-shrink: 0;
    margin: 0;
	max-height: 64%;
}

.building-container .blank {
    opacity: 1;
}

.building-container .full {
    position: absolute;
    bottom: 0;
    left: 0;
    opacity: 0;
    transition: opacity 200ms ease-in-out;
}

.building-container:hover .full,
.building-container .full.revealed {
    opacity: 1;
}

@keyframes fadeIn {
    from {
        opacity: .2;
    }
    to {
        opacity: 1;
    }
}

.reveal {
    animation: fadeIn .25s ease-in;
}

.sidewalk {
    position: absolute;
    top: 83%;
    height: 8%;
    width: 100%;
    border-top: 2px solid #160b03c2;
    border-bottom: 2px solid #160b03c2;
    background: repeating-linear-gradient(
    -65deg,
        rgb(254, 245, 229) 0,
        rgb(254, 245, 229) 250px,
        #160b03c2 250px,
        #160b03c2 252px
    );
    z-index: 0;
}

.fill-bottom {
    background-color: #fdfaf4;
    position: absolute;
    z-index: 100;
    top: 91%;
    width: 100%;
    height: 9%;
    margin: 0;
}

.progress-dot {
    background-color: #c3af9f;
    height: 20px;
    width: 20px;
    border-radius: 50%;
    aspect-ratio: 1 / 1;
}

.progress-dot.current {
    border: 1.5px solid #fffaf6;
    background-color: black;
    box-shadow: 0 0 0 1.5px black;
}

.progress-dot.correct {
    background-color: #6F8C3A !important;
}

.progress-dot.incorrect {
    background-color: #DF3C18;
}

.progress-panel {
    font-family: var(--font-sans);
    position: absolute;
    width: 20%;
    top: 93%;
    height: 5%;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: row;
    z-index: 101;
    align-items: center;
    justify-content: center;
    gap: 5%;
    white-space: nowrap;
}

.dots-container {
    display: flex;
    flex-direction: row;
    gap: 7%;
    width: 30%;
    justify-content: space-between;
}

.skip {
    font-weight: 600;
    text-decoration: underline;
}

.skip:hover {
    cursor: pointer;
}

</style>

