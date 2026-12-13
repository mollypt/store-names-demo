<script>
	import data from "$data/name_counts_by_industry.csv"
    import Button from "$components/ui/Button.svelte";

    import {
        scaleLinear,
    } from "d3";

    let nameCounts = data.map(row => ({
        name: row.name,
        count: row.total
    }));    

    const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('');
    const alphaMarkersToInsert = alphabet.map(val=>({
        name: val,
        count: val
    }));

    const isNumeric = (string) => /^[+-]?\d+(\.\d+)?$/.test(string)
    const numericmarkers = [5000, 2500, 2000, 1500, 1000, 900, 800, 700, 600, 500, 400, 300, 200, 100]
    const numericMarkersToInsert = numericmarkers.map(val=>({
        name: val,
        count: val
    }));

    let markerOpacityScale = $derived(scaleLinear()
        .domain([0, numericmarkers[0]])    
        .range([.5, 1]))

    let currentSortOrder = $state("count")
    $inspect(currentSortOrder)

    let sortedNames = $derived(
        currentSortOrder==="count"
        ? [...nameCounts, ...numericMarkersToInsert].sort((a, b) => b.count - a.count)
        : [...nameCounts, ...alphaMarkersToInsert].sort((a, b) => a.name.localeCompare(b.name)));
    $inspect("data:", sortedNames)

</script>
    <div class="content-container">
        <div class="options-container">
            <button class="count-order button" 
                class:on={currentSortOrder=="count"}
                onclick={() => currentSortOrder = "count"}
                >By count</button>
            <button class="alphabetical-order button" 
                class:on={currentSortOrder=="alpha"}
                onclick={() =>currentSortOrder = "alpha"}
                >Alphabetical</button>
        </div>

        <div class="name-list-container">
            {#each sortedNames as entry, i}
                {#if isNumeric(entry.name) && currentSortOrder == "count"}
                    <div class="marker-container count" style:--opacity-val="{markerOpacityScale(parseInt(entry.name))}">
                        <div class="marker">{entry.name}</div>
                    </div>
                {:else if (entry.name).length==1 && currentSortOrder == "alpha"}
                <div class="marker-container alpha" style:--opacity-val="1">
                        <div class="marker">{entry.name}</div>
                    </div>
                {:else}
                    <div class="name-container">
                        <div class="name">{entry.name}</div>
                    </div>
                {/if}
            {/each}
        </div>
    </div>

<style>

    .content-container {
        width: 100%;
        padding: 2% 4%;
        font-family: var(--font-sans);
    }

    .options-container {
        display: flex;
        flex-direction: row;
        gap: 2%;
        justify-content: flex-end;
        font-size: medium;
        font-weight: 600;
        margin-bottom: 1%;
    }

    .button {
        padding: .45%;
        border: 2px solid black;
        border-radius: 6px;
        opacity: .5
    }

    .button.on {
        opacity: 1;
    }

    .name-list-container {
        font-size: x-large;
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        justify-content: space-between;
        text-transform: capitalize;
    }

    .name-container {
        padding: .28% .6%;

    }

    .name-container:hover {
        outline: 3px solid black;
        background-color: rgb(255, 98, 77);
        color: white;
        border-radius: 5px;
        cursor: pointer;
    }

    .marker-container {
        display: flex;
        align-items: center;
        color: rgb(0, 113, 189);
        opacity: var(--opacity-val);
        border-radius: 3px;
        font-weight: 600;
        padding: .28% .6%;

    }

    .marker-container.alpha {
        color: rgb(100, 229, 130);
    }
    .marker {
        font-size: x-large;
        border-radius: 3px; 
    }

</style>