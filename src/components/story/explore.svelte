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
        .range([.6, 1]))

    let currentSortOrder = $state("count")

    let sortedNames = $derived(
        currentSortOrder==="count"
        ? [...nameCounts, ...numericMarkersToInsert].sort((a, b) => b.count - a.count)
        : [...nameCounts, ...alphaMarkersToInsert].sort((a, b) => a.name.localeCompare(b.name)));

    let selectedName = $state()

    let modalElement = $state();
    let listContainer = $state();;

    let modalTop = $state()
    let modalLeft = $state()

    /* gets x and y of name button */
    function handleSelectName(name) {
        selectedName = selectedName === name ? null : name;
    }

    /* sets modal position according to modal width and clicked x, y*/
    $effect(()=> {
        if (!modalElement || !listContainer || !selectedName ) return;
        const containerRect = listContainer.getBoundingClientRect();

        const modalW = modalElement.getBoundingClientRect().width
        const nameButton = document.querySelector(".selected")
        const nameButtonW = nameButton.getBoundingClientRect().width;
        
        const nameButtonLeft = nameButton.getBoundingClientRect().left;
        const nameButtonCenter = nameButtonLeft + nameButtonW/2
        
        let tryModalLeft = nameButtonCenter - containerRect.left - modalW/2;
        if (tryModalLeft > 0) {
            // check right
            let tryModalRight = nameButtonCenter + containerRect.left + modalW/2;
            if (tryModalRight > containerRect.width) modalLeft = containerRect.width - modalW
            // original position was fine
            else modalLeft = tryModalLeft
        } else modalLeft = 0

        modalTop = nameButton.getBoundingClientRect().bottom - containerRect.top;
    })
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

        <div class="name-list-container" bind:this={listContainer}>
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
                    <button class="name-container" 
                        class:selected={entry.name===selectedName}
                        onclick={()=>handleSelectName(entry.name, event)}
                        >
                        <div class="name">{entry.name}</div>
                    </button>
                {/if}
            {/each}
            {#if selectedName}
                <div class="modal" bind:this={modalElement}
                    style:left="{modalLeft}px"
                    style:top="{modalTop}px"
                >
                    <button class="x" onclick={() => selectedName = null}>×</button>
                    <h2>{selectedName}</h2>
                    <div class="details-container">
                        <div class="geo detail"></div>
                        <div class="top-categories detail"></div>
                        <div class="concentration-categories detail"></div>
                    </div>
                </div>
            {/if}
        </div>
    </div>

<style>

    .content-container {
        width: 100%;
        padding: 2% 4%;
        font-family: var(--font-sans);
        background-color: #fdfaf4;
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
        font-size: large;
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        justify-content: space-between;
        text-transform: capitalize;
        position: relative;
    }

    .name-container {
        padding: .1% .4%;
        opacity: .7

    }

    .name-container:hover,
    .name-container.selected {
        outline: 3px solid black;
        background-color: rgb(255, 98, 77);
        opacity: 1;
        color: white;
        border-radius: 5px;
        cursor: pointer;
    }


    button {
        all: unset; /* Strips default button borders, background, and padding */
        cursor: pointer;
        display: block; /* Restores block layout if replacing a div */
    }

    .marker-container {
        display: flex;
        align-items: center;
        color: rgb(0, 113, 189);
        opacity: var(--opacity-val);
        border-radius: 3px;
        font-weight: 600;
        padding: .1% .6%;
        text-decoration: underline;

    }

    .marker-container.alpha {
        color: rgb(232, 121, 46);
    }
    .marker {
        font-size: large;
        border-radius: 3px; 
    }

    .modal {
        position: absolute;
        z-index: 50;
        background-color: white;
        border: 2px solid black;
        width: 80svw;
        height: 40svh;
        padding: 1%;
        box-sizing: border-box;
    }

    .modal .x {
        border: none;
        top: 0.5rem;
        right: 0.5rem;
        line-height: 1;
        background: none;
        cursor: pointer;
        font-size: 1.5rem;
        position: absolute;
    }

    .modal .details-container {
        display: flex;
        flex-direction: row;
        gap: 1%;
        height: 50%;
        margin: auto;
        justify-content: center;
    }

    .modal .details-container .detail {
        border: 1px solid black;
        width: 32%;
    }

</style>