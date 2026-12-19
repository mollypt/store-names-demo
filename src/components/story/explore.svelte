<script>
	import data from "$data/name_counts_by_industry.csv"
    import Button from "$components/ui/Button.svelte";
    import Leaderboard from "$components/story/leaderboard.svelte";
    import { flip } from "svelte/animate";
    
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

    $effect(() => {
        document.body.style.overflow = selectedName ? "hidden" : "";

        return () => {
            document.body.style.overflow = "";
        };
    });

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
            {#each sortedNames as entry, i (entry.name)}
            <div class="name-item" animate:flip={{ duration: 500 }} >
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
                        class:off={selectedName}
                        onclick={()=>handleSelectName(entry.name, event)}
                        >
                        <div class="name">{entry.name}</div>
                    </button>
                {/if}
            </div>
            {/each}
     
            {#if selectedName}
                <button
                    type="button"
                    class="modal-backdrop"
                    aria-label="Close modal"
                    onclick={() => selectedName = null}
                ></button>
                {#key selectedName}
                <div class="modal" bind:this={modalElement}
                    // style:left="{modalLeft}px"
                    // style:top="{modalTop}px"
                >
                    <button class="x" onclick={() => selectedName = null}>×</button>
                    <h2>{selectedName}</h2>
                    <div class="details-container">
                        <div class="geo detail"></div>
                        <div class="top-categories detail">
                            <!-- <img src="src/data/full/barbershop.png" alt="drawing of pizzeria">

                            <Leaderboard metric="count" showValues={true} numberRows=6 name={selectedName}></Leaderboard> -->
                        </div>
                        <div class="concentration-categories detail">
                            <img src="src/data/full/pizza.png" alt="drawing of pizzeria">
                            <Leaderboard metric="percent" showValues={true} numberRows=5 name={selectedName}></Leaderboard>
                        </div>
                    </div>
                </div>
                {/key}
            {/if}
        </div>
    </div>

<style>

    .content-container {
        width: 100%;
        padding: 2% 4%;
        /* font-family: var(--font-sans); */
        background-color: #fdfaf4;
        font-family: "Carnaby Street Blowout";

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
        font-size: 1.7rem;
        display: flex;
        flex-direction: row;
        flex-wrap: wrap;
        justify-content: space-between;
        text-transform: capitalize;
        position: relative;
        gap: .75%;
    }

    .name-container {
        padding: 1% 5%;
        opacity: .5;
        color: rgba(0, 0, 0, 0.395);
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
        all: unset; /* Strip default button borders, background, padding */
        cursor: pointer;
        display: block; /* Restore block layout if replacing div */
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
        position: fixed;
        z-index: 50;
        background-color: #fdfaf4;
        border: 4px solid black;
        border-radius: 3px;
        width: 80%;
        height: 88svh;
        padding: 1%;
        box-sizing: border-box;
        animation: fade-in 300ms ease-in-out;
        display: flex;
        flex-direction: column;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);

    }
    @keyframes fade-in {
        from { opacity: 0; }
        to { opacity: 1; }
    }


    h2 {
        margin: 1.5%;
        margin-bottom: 0;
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
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 3%;
        width: 100%;
        padding: 2%;
        min-height: 0;
        box-sizing: border-box;
        overflow: hidden;
        flex: 1; /* container takes up remaining height of modal flex col */
    }

    .modal .details-container .detail {
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        box-sizing: border-box;
        background-color: white;
        padding: 2% 8%;
        overflow-y: auto;
        border: 1.5px solid black;
    }

    .top-categories,
    .concentration-categories {
        display: flex;
        flex-direction: column;
        gap: 3%;
        /* padding: 18%; */
        box-sizing: border-box;
    }

    .detail img {
        height: 45%;
        width: auto;
        object-fit: contain;
        margin-bottom: -8%;
        margin-top: -7%;
    }

    /* intermediate with horiz scroll */
    @media (max-width: 1000px) {
        .modal {
            width: 94%;
            height: 94svh;
            padding: 3%;
        }

        .modal .details-container {
            display: grid;
            grid-template-columns: repeat(3, minmax(300px, 1fr));
            grid-template-rows: 1fr;
            gap: 3%;
            overflow-x: auto;
            overflow-y: hidden;
        }

        .modal .details-container .detail {
            height: 100%;
            min-height: 0;
        }

        .detail img {
            height: 250px;
            max-width: 100%;
        }
    }

    /* ~ mobile: vertical scroll through modal */

    @media (max-width: 600px) {
        .modal {
            width: 94%;
            height: 94svh;
            padding: 3%;
        }

        .modal .details-container {
            grid-template-columns: 1fr;
            grid-template-rows: repeat(3, minmax(250px, auto));
            gap: 3%;
            overflow-y: auto;
            overflow-x: hidden;
        }

        .modal .details-container .detail {
            height: auto;
            min-height: 430px;
        }

        .detail img {
            height: 180px;
            max-width: 100%;
        }
    }

    .modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 49;
        background: rgba(255, 255, 255, 0.682);
    }

</style>