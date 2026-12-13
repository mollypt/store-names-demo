<script>
    import Scrolly from "$components/helpers/Scrolly.svelte";
	import order from "$data/street-order.csv";
    import script from "$data/street-copy.csv";
    import leaderboard from "$components/story/leaderboard.svelte";

    // Scrolly
	let value = $state(undefined);
	let activeStep = $state(0)
	
	$effect(()=>{ // Avoid undefined at scroll end 
		if (value !== undefined) {
			activeStep = value;
		}
	});

    const copyArr = ["one", "two", "three"]
    const streetOrder = order.map(entry=>entry.category)
    const visitOrder = script.map(entry=>entry.categoryToVisit)
    $inspect('VISIT ORDER: ', visitOrder)
    let viewport;
    let viewportWidth = $state(0);
    let storeInfo = $state([]);
    let offset = $state(0);

    let activeStoreIndex = $derived(
        streetOrder.indexOf(visitOrder[activeStep])
    );

    // Calculate offset to center store you are visiting
    function center() {
        const el = storeInfo[activeStoreIndex];
        if (!el || !viewport) return;
        offset = viewportWidth / 2 -
            (el.offsetLeft + el.offsetWidth / 2);
    }

    // Update offset when active step changes
    $effect(() => {
        const index = activeStoreIndex;
        if (!viewportWidth || !storeInfo[index]) return;

        center();
});

</script>
<div class="outer-container">
    <div class="sticky-container">
        <div class="narration-container">{copyArr[activeStep]}</div>
        <div class="minimap"></div>
        <div class="street-view-window" bind:this={viewport} bind:clientWidth={viewportWidth}>
            <div class="street-building-strip" style:transform="translateX({offset}px)">
                {#each streetOrder as category, i}
                    <div class="store-column">
                        <img
                        class="store-img"
                        src="src/data/full/{category}.png"
                        alt="storefront"
                        class:on={category==visitOrder[activeStep]}
                        bind:this={storeInfo[i]}
                        />
                        {#if category==visitOrder[activeStep]}
                            <div class="placeholder"></div>
                        {/if}
                    </div>
                {/each}
                <div class="sidewalk"></div>
            </div>
        </div>
    </div>
    <Scrolly bind:value>
        {#each copyArr as text, num}
            <div
                class="step"
            >
            </div>
        {/each}
    </Scrolly>
</div>

<style>

.outer-container {
    position: relative;
    width: 100%;
    position: relative;
}

.sticky-container {
    height: 100svh;
    top: 0;
    background-color: #fdfaf4;
    position: sticky !important;
}

.minimap {
    height: 5%;
    width: 40%;
    background-color: rgb(254, 245, 229);
    margin: auto;
    border: 8px solid rgba(194, 107, 0, 0.593);
}
.street-view-window {
    width: 100%;
    height: 100%;
    overflow: hidden;
    position: relative;
}

.street-building-strip {
    display: flex;
    flex-direction: row;
    position: relative;
    gap: 0%;
    height: 90%;
    transition: transform 600ms;
    width: max-content;
}

.store-column {
    display: flex;
    flex-direction: column;
    flex: 0 0 auto;
    gap: 1%;
    margin-left: -2%;
}

.placeholder {
    width: 85%;
    flex: 0 0 50%;
    height: 50%;
    background-color: blue;
    flex: 6;
    margin: auto;
}

.store-img {
    width: auto;
    height: 50%;
    flex: 0 0 50%;
    opacity: .2;
    transition: opacity 0.3s ease-in-out;
    z-index: 5;
    margin-top: -15%;
}

.store-img.on {
    opacity: 1
}

.sidewalk {
    position: absolute;
    top: 35.696%;
    height: 4.25%;
    width: 100%;
    border-top: 2px solid #160b03c2;
    border-bottom: 2px solid #160b03c2;
    background: repeating-linear-gradient(
    -65deg,
        #bc7035 0,
        #bc7035 250px,
        #160b03c2 250px,
        #160b03c2 252px
    );
    z-index: 0;
}

.step {
    height: 90svh;
    box-sizing: content-box;
    /* margin-bottom: 100vh; */
}

.narration-container {
    background-color: white;
    border: 1px solid black;
    width: 20%;
    position: absolute;
    top: 60%;
    left: 10%;
    padding: 1%;

}

</style>
