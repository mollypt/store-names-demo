<script>
    import Scrolly from "$components/helpers/Scrolly.svelte";
	import order from "$data/street-order.csv";
    import script from "$data/street-copy.csv";
    import Leaderboard from "$components/story/leaderboard.svelte";
    import nameMap from "$data/category-name-map.csv";
    import { tick } from "svelte";
    import { base } from "$app/paths";

    // Scrolly
	let value = $state(undefined);
	let activeStep = $state(0)

	$effect(()=>{ // Avoid undefined at scroll end 
		if (value !== undefined) {
			activeStep = value;
		}
	});

    // get mapping of data names to illustration names
    const dataToIllustration = Object.fromEntries(
        nameMap.map(row => [row.data, row.illustration])
    );
    const illustrationToData = Object.fromEntries(
        nameMap.map(row => [row.illustration, row.data])
    );



    const streetOrder = order.map(entry=>entry.category)
    const visitOrder = script.map(entry=>entry.categoryToVisit.split(","))
    const metricOrder = script.map(entry=>entry.metric)
    let currentMetric = $derived(metricOrder[activeStep])
    // let topBgColor = $derived(currentMetric==="count" ? "#96d2ff" : "#f57542")
    let topBgColor = $derived(
        currentMetric === "count" ? "rgba(150, 210, 255, 0.8)" : "rgba(245, 117, 66, 0.8)"
    )
    // let otherBgColor =  $derived(currentMetric==="count" ? "#96d2ff" : "#f57542")
    let otherBgColor = $derived(
        currentMetric === "count" ? "rgba(150, 210, 255, 0.3)" : "rgba(245, 117, 66, 0.3)"
    )
    const copyArrRaw = script.map(entry=>entry.narration)
    const nameSpans = script.map(entry=>entry.nameSpan.split(","))
    const topNames = script.map(entry=>entry.topName.split(","))
    const categorySpans = script.map(entry=>entry.categorySpan.split(","))
    const copyArr = $derived(copyArrRaw.map((c, i)=> {
        let stepCopy = c;
        nameSpans[i].forEach(n=>{
            if (!n) return;
            console.log(topNames[i], n.trim(), topNames[i].includes(n))
            stepCopy = stepCopy.replace(n.trim(), 
            `<span class="name-span-street" style="background-color: ${topNames[i].includes(n.trim()) ? topBgColor : otherBgColor}">${n.trim()}</span>`)
        })
        categorySpans[i].forEach(n=>{
            if (!n) return;
            stepCopy = stepCopy.replace(n.trim(), 
            `<b>${n.trim()}</b>`)
        })
        return stepCopy
    }))

    let viewport;
    let viewportWidth = $state(0);
    let storeInfo = $state([]);
    let offset = $state(0);

    let activeStoreIndex = $derived(
        visitOrder[activeStep].map(v=>{
            return streetOrder.indexOf(v)}
        )
    );


    // Calculate offset to current store 
    function center() {
        if (activeStoreIndex.length===1) {
            const el = storeInfo[activeStoreIndex[0]];
            if (!el || !viewport) return;
            offset = viewportWidth / 2 - (el.offsetLeft + el.offsetWidth / 2);
        }
        else {
            const elStart = storeInfo[activeStoreIndex[0]];
            const elEnd = storeInfo[activeStoreIndex[1]];
            if (!elStart || !elEnd || !viewport) return;
            const startCenter = elStart.offsetLeft + elStart.offsetWidth / 2;
            const endCenter = elEnd.offsetLeft + elEnd.offsetWidth / 2;
            offset = viewportWidth / 2 - (startCenter + endCenter) / 2;    
        }
    }
 
    // Update offset current step
    $effect(() => {
        if (!viewportWidth || !storeInfo[activeStoreIndex[0]]) return;
        tick().then(() => {
            requestAnimationFrame(() => {
                center();
            });
        });
    });

</script>
<div class="outer-container">
    <div class="sticky-container">
        <div class="narration-container">{@html copyArr[activeStep]}</div>
        <!-- <div class="minimap"></div> -->
        <div class="street-view-window" bind:this={viewport} bind:clientWidth={viewportWidth}>
            <div class="street-building-strip" style:transform="translateX({offset}px)">
                {#each streetOrder as category, i}
                    <div class="store-column">
                        <div class="store-img-container">
                        <img
                            class="store-img"
                            src="{base}/img/full/{dataToIllustration[category] ?? category}.png"
                            alt="storefront"
                            class:on={visitOrder[activeStep].includes(category)}
                            bind:this={storeInfo[i]}
                            onload={() => center()}
                            />
                        </div>
                        {#if visitOrder[activeStep].includes(category)}
                            <div class="leaderboard-container">
                                <Leaderboard category={category} metric={metricOrder[activeStep]} showRank={false} numberRows=9></Leaderboard>
                            </div>
                        {/if}
                    </div>
                {/each}
                <div class="sidewalk"></div>
            </div>
        </div>
    </div>
    <Scrolly bind:value>
        {#each copyArr as text, num}
            <div class="step">
                <div class="mobile-narration">
                    {@html text}
                </div>
            </div>
        {/each}
    </Scrolly>
</div>

<style>

.outer-container {
    position: relative;
    width: 100%;
    position: relative;
    font-family: var(--font-sans);
}

.sticky-container {
    height: 100svh;
    top: 0;
    background-color: #fdfaf4;
    position: sticky !important;
    display: flex;
    flex-direction: column;
}

.minimap {
    height: 2%;
    width: 40%;
    background-color: rgb(254, 245, 229);
    margin: auto;
    border: 2px solid rgba(194, 107, 0, 0.593);
    display: flex;
    flex-direction: row;
    flex: 0 0 8;
    height: 5%;
    opacity: 0;
}

.street-view-window {
    width: 100%;
    flex: 0 0 92;
    height: 99%;
    overflow: hidden;
    position: relative;
    /* border: 10px solid blue; */
}

.street-building-strip {
    display: flex;
    flex-direction: row;
    position: relative;
    gap: 0%;
    height: 99%;
    transition: transform 700ms;
    width: max-content;
    /* background-color: aliceblue; */
}

.store-column {
    display: flex;
    flex-direction: column;
    flex: 0 0 auto;
    gap: 3.5%;
    margin-left: -.5%;
    /* border: 1px solid blue; */
}

.placeholder {
    width: 85%;
    flex: 0 0 50%;
    height: 50%;
    background-color: blue;
    flex: 6;
    margin: auto;
}

.store-img-container {
    display: contents;
}
.store-img {
    width: auto;
    height: 51%;
    flex: 0 0 50%;
    opacity: .2;
    transition: opacity 0.3s ease-in-out;
    z-index: 5;
    margin-top: -10%;
    margin-bottom: -10%;
}

.store-img.on {
    opacity: 1
}

.sidewalk {
    position: absolute;
    top: 39.05%;
    height: 3.5%;
    width: 100%;
    border-top: 2px solid #160b03c2;
    border-bottom: 2px solid #160b03c2;
    background: repeating-linear-gradient(
    -60deg,
        #f7d6b300 0, /* color: f7d6b3 */
        #f7d6b300 200px, 
        #160b036c 200px,
        #160b036c 202px
    );
    z-index: 0;
}


.step {
    height: 75svh;
    box-sizing: content-box;
    /* margin-bottom: 100vh; */
}

.leaderboard-container {
    width: 60%;
    margin: auto;
    height: 100%;
    /* border: 1px solid black; */
}

.narration-container {
    background-color: white;
    border: 2px solid black;
    /* width: 22.5%; */
    position: absolute;
    border-radius: 5px;
    top: 50%;
    left: 3%;
    padding: 1%;
    z-index: 200;
    width: min(22.5%, 450px);
    font-size: clamp(16px, 1.1vw, 22px);
    line-height: 1.75;
}

.mobile-narration {
    display: none;
}

:global(.name-span-street) {
    outline: 2px solid black;
    font-family: "Carnaby Street Blowout";
    padding: 1%;
    border-radius: 3px;
    text-transform: uppercase;
    margin-right: 1%;
    margin-left: 1%;

    background-color: antiquewhite;
    font-size: clamp(17px, 1.2vw, 23px);

}


@media (max-width: 1000px) {
    .narration-container {
        display: none;
    }

    .step {
        position: relative;
        height: 100svh;
        box-sizing: content-box;
    }

    .mobile-narration {
        display: block;
        position: absolute;
        top: 50svh;
        left: 5%;
        /* transform: translate(-50%, 0%); */
        background: white;
        border-radius: 2px;
        padding: 3%;
        width: 28%;
        margin: 0 auto;
        opacity: 1;
        text-align: left;
        transition: opacity 300ms ease;
    }
}
/* switch to vertical scroll narration on mobile */
@media (max-width: 600px) {
    .narration-container {
        display: none;
    }

    .step {
        position: relative;
        height: 95svh;
        box-sizing: content-box;
    }


    .mobile-narration {
        display: block;
        position: absolute;
        top: 50svh;
        left: 50%;
        transform: translate(-50%, 0%);
        background: white;
        border: 2px solid black;
        border-radius: 2px;
        padding: 3%;
        width: 70%;
        margin: 0 auto;
        opacity: 1;
        text-align: center;
        transition: opacity 300ms ease;
    }

    .store-column {
        max-width: 50svw;
        overflow: hidden;
        gap: 0%;
        margin-left: 0%;
        gap: 5%;
    }

    .leaderboard-container {
        width: 100%;
        margin: auto;
        height: 100%;
        /* border: 1px solid black; */
        border: 1px solid black;
    }

    .store-img-container {
        display: flex;
        flex: 0 0 38%;
        align-items: flex-end;
        justify-content: center;
    }

    .store-img {
        width: 48svw;
        height: auto;
        flex: 0 0 auto;
        object-fit: contain;
        opacity: .2;
        transition: opacity 0.3s ease-in-out;
        z-index: 5;
        margin-top: -10%;
        margin-bottom: -10%;
    }

    .sidewalk {
        top: 37.05%;
    }
}
</style>
