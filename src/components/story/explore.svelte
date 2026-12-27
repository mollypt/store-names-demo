<script>
	import data from "$data/name_counts_by_industry.csv"
    import Leaderboard from "$components/story/leaderboard.svelte";
    import { flip } from "svelte/animate";
    import Map from "$components/story/map.svelte"
    import nameMap from "$data/category-name-map.csv";
    import summary from "$data/name_summary.csv";
    import SearchBar from "$components/story/searchbar.svelte";
	import { base } from "$app/paths";


    // Get mapping of data names to illustration names
    const dataToIllustration = Object.fromEntries(
        nameMap.map(row => [row.data, row.illustration])
    );

    let nameCounts = summary.map(row => ({
        name: row.name,
        count: row.count
    }));    

    let topRelCategories = Object.fromEntries(summary.map(entry=>[entry.name, entry.top_category]))
    let topRawCategories = Object.fromEntries(summary.map(entry=>[entry.name, entry.top_category_raw]))

    let currentSortOrder = $state("count")

    let sortedNames = $derived(
        currentSortOrder==="count"
        ? [...nameCounts].sort((a, b) => b.count - a.count)
        : [...nameCounts].sort((a, b) => a.name.localeCompare(b.name)));

    let selectedName = $state()

    let numStates = $state(null)
    let numStores = $state(null)
    let topCategory = $state()
    let topCategoryOverrep = $state()

    $effect(() => {
        selectedName; 
        numStates = null;
        numStores = null;
    });

    /* set from map component */
    function getCountInfoFromMap(count, states) {
        numStates = states;
        numStores = count;
    }
    function getTopCategory(category) {
        topCategory = category
    }
    function getOverrepresentedCatogory(category) {
        topCategoryOverrep = category
    }

    function handleSelectName(name) {
        selectedName = selectedName === name ? null : name;
    }

    $effect(() => {
        document.body.style.overflow = selectedName ? "hidden" : "";
        return () => {document.body.style.overflow = "";};
    });

</script>
    <div class="content-container">
        <div class="options-container">
            <SearchBar
                names={sortedNames}
                onSelect={handleSelectName}
            />
            <div class="sort-options">
                <button class="count-order button" 
                    class:on={currentSortOrder=="count"}
                    onclick={() => currentSortOrder = "count"}
                    >By count</button>
                <button class="alphabetical-order button" 
                    class:on={currentSortOrder=="alpha"}
                    onclick={() =>currentSortOrder = "alpha"}
                    >Alphabetical</button>
                </div>
        </div>

        <div class="name-list-container">
            {#each sortedNames as entry, i (entry.name)}
            <div class="name-item" animate:flip={{ duration: 500 }} >

                <button class="grid-item" onclick={() => handleSelectName(entry.name)} >
                    <img src="{base}/img/full/{dataToIllustration[topRelCategories[entry.name]]??topRelCategories[entry.name]}.png" alt="drawing of pizzeria">
                    <div class="name-container" 
                        class:selected={entry.name===selectedName}
                        class:off={selectedName}>
                
                        <div class="name">{entry.name}</div>
                        <p>{Number(entry.count).toLocaleString()} stores</p>
                        
                    </div>
                </button>
            </div>
            {/each}
     
            {#if selectedName}
                <button
                    type="button"
                    class="modal-backdrop"
                    aria-label="Close modal"
                    onclick={() => selectedName = null}
                ></button>
                <!-- {#key selectedName} -->
                <div class="modal" >
                    <button class="x" onclick={() => selectedName = null}>×</button>
                    <h2>{selectedName}</h2>
                    <div class="details-container">
                        <div class="geo detail">

                            {#if numStores !== null && numStates !== null}
                               <p>...appears on {numStores.toLocaleString()} stores across {numStates.toLocaleString()} states</p>
                            {:else}
                                <!-- <p>Loading map...</p> -->
                            {/if}
                            <!-- <p>...appears on {Number(numStores).toLocaleString()} stores across {Number(numStates).toLocaleString()} states</p> -->
                            <div class="map-container">
                                <Map name={selectedName} onNewMap={getCountInfoFromMap}></Map>
                            </div>
                        </div>
                        <div class="top-categories detail">
                            <p>...appears most commonly on...</p>
                            <img src="{base}/img/full/{dataToIllustration[topRawCategories[selectedName]]??topRawCategories[selectedName]}.png" alt="drawing of storefront">
                            <Leaderboard metric="percent" showValues={true} numberRows=5 name={selectedName} getTopValue={getTopCategory}></Leaderboard>
                        </div>
                        <div class="concentration-categories detail">
                            <p>...appears more often than average on...</p>
                            <img src="{base}/img/full/{dataToIllustration[topRelCategories[selectedName]]??topRelCategories[selectedName]}.png" alt="drawing of storefront">
                            <!-- <div class="leaderboard-container"> -->
                                <Leaderboard metric="index" showValues={true} numberRows=5 name={selectedName} getTopValue={getOverrepresentedCatogory}></Leaderboard>
                            <!-- </div> -->
                        </div>
                    </div>
                </div>
                <!-- {/key} -->
            {/if}
        </div>
    </div>

<style>

    .content-container {
        width: 100%;
        padding: 2% 4%;
        /* font-family: var(--font-sans); */
        background-color: #fdfaf4;
        font-family: "Carnaby Street Clean", sans-serif !important;
    }

    .options-container {
        display: flex;
        flex-direction: row;
        gap: 2%;
        justify-content: space-between;
        font-size: medium;
        font-weight: 600;
        margin-bottom: 1%;
        letter-spacing: 0.02em;

    }

    .sort-options {
        display: flex;
        flex-direction: row;
        flex: 0 0 50%;
        justify-content: flex-end;
        align-items: flex-end;
        gap: 2%;
    }

    .button {
        padding: 1%;
        border: 2px solid black;
        border-radius: 6px;
        opacity: .5;
        height: 50%;
        font-size: large
    }

    .button.on {
        opacity: 1;
    }

    .name-list-container {
        font-size: 1.7rem;
        display: grid;
        /* flex-direction: row; */
        flex-wrap: wrap;
        grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
        /* justify-content: space-between; */
        text-transform: capitalize;
        position: relative;
        gap: 2%;
        row-gap: 0;
    }

    .grid-item {
        /* width: 10svw;
        height: 10svw; */
        /* border: 1px solid blue; */
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        padding: 5%;
    }

    .grid-item:hover {
        background-color: #eeebe5;
        cursor: pointer;
    }
    .name-container {
        margin-top: -6%;
        opacity: .9;
        color: black;
        margin-left: auto;
        margin-right: auto;
        width: 100%;
        text-align: center;
        font-size: x-large;
        font-weight: 600;
        letter-spacing: 0.02em;
    }

    .name-container p {
        margin: 0;
        font-size: large;
        font-weight: 600;
        opacity: .3;
        color: black;
    }
    

    button {
        all: unset; /* remove default button borders, background, padding, etc */
        cursor: pointer;
        display: block;
    }

    .modal {
        position: fixed;
        z-index: 50;
        background-color: #fdfaf4;
        border: 4px solid black;
        border-radius: 3px;
        width: 85%;
        height: 84svh;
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
        padding: 2% 4%;
        overflow-y: auto;
        border: 1.5px solid black;
    }

    /* .geo {
        flex: 0 0 40%;

    } */
    .geo,
    .top-categories,
    .concentration-categories {
        display: flex;
        flex-direction: column;
        height: 100%;
        min-height: 0;
        gap: 3%;
        /* padding: 18%; */
        box-sizing: border-box;
        justify-content: center;
    }


    .map-container {
        flex: 1;
        width: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        min-height: 0;
        transform: translateY(-30px);
    }

    .map-container :global(svg) {
        display: block;
        margin: auto;
        max-width: 100%;
        max-height: 100%;
    }
    .leaderboard-container {
        flex: 0 0 55%;
        min-height: 0;
        min-width: 95%;
        margin: auto;
    }

    .detail img {
        flex: 0 0 45%;
        height: 45%;
        width: auto;
        object-fit: contain;
        margin-bottom: -8%;
        margin-top: -9%;
    }

    .details-container .detail p {
        font-size: medium;
        font-family: var(--font-sans);
        font-weight: 600;
        text-align: center;
        text-transform: none;
        flex: 0 0 6%;
        height: 6%;
    }
    /* intermediate with horiz scroll */
    @media (max-width: 1000px) {
        .modal {
            width: 94%;
            height: 90svh;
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
/* 
    @media (max-width: 600px) {
        .modal {
            width: 94%;
            height: 94svh;
            padding: 3%;
        }

        .modal .details-container {
            grid-template-columns: 1fr;
            grid-template-rows: repeat(3, minmax(100px, auto));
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
    } */

</style>