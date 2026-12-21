<script>
	import data from "$data/name_counts_by_industry.csv"
    import Button from "$components/ui/Button.svelte";
    import Leaderboard from "$components/story/leaderboard.svelte";
    import { flip } from "svelte/animate";
    import Map from "$components/story/map.svelte"
    import nameMap from "$data/category-name-map.csv";
    import summary from "$data/name_summary.csv";
    import SearchBar from "$components/story/searchbar.svelte";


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

    const isNumeric = (string) => /^[+-]?\d+(\.\d+)?$/.test(string)

    let currentSortOrder = $state("count")

    let sortedNames = $derived(
        currentSortOrder==="count"
        ? [...nameCounts].sort((a, b) => b.count - a.count)
        : [...nameCounts].sort((a, b) => a.name.localeCompare(b.name)));

    let selectedName = $state()

    let numStates = $state()
    let numStores = $state()
    let topCategory = $state()
    let topCategoryOverrep = $state()

    $effect(() => {
        selectedName; 
        numStates = 0;
        numStores = 0;
    });

    // function to get num states and stores
    function getCountInfoFromMap(count, states) {
        numStates = states;
        numStores = count;
    }
    // function to get most common category
    function getTopCategory(category) {
        topCategory = category
    }
    // function to get most overrepresented category
    function getOverrepresentedCatogory(category) {
        topCategoryOverrep = category
    }

    $inspect(selectedName)

    /* gets x and y of name button */
    function handleSelectName(name) {
        console.log("selecting name")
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

                <div class="grid-item">
                    <img src="src/data/full/{dataToIllustration[topRelCategories[entry.name]]??topRelCategories[entry.name]}.png" alt="drawing of pizzeria">
                    <button class="name-container" 
                        class:selected={entry.name===selectedName}
                        class:off={selectedName}
                        onclick={() => handleSelectName(entry.name)}                        >
                        <div class="name">{entry.name}</div>
                        <p>{Number(entry.count).toLocaleString()} stores</p>

                    </button>
                </div>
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
                <div class="modal" >
                    <button class="x" onclick={() => selectedName = null}>×</button>
                    <h2>{selectedName}</h2>
                    <div class="details-container">
                        <div class="geo detail">
                            <p>...appears on {numStates} stores across {numStores} states</p>
                            <Map name={selectedName} onNewMap={getCountInfoFromMap}></Map>
                        </div>
                        <div class="top-categories detail">
                            <p>...appears most commonly on...</p>
                            <img src="src/data/full/{dataToIllustration[topRawCategories[selectedName]]??topRawCategories[selectedName]}.png" alt="drawing of storefront">
                            <Leaderboard metric="percent" showValues={true} numberRows=5 name={selectedName} getTopValue={getTopCategory}></Leaderboard>
                        </div>
                        <div class="concentration-categories detail">
                            <p>...appears more often than average on...</p>
                            <img src="src/data/full/{dataToIllustration[topRelCategories[selectedName]]??topRelCategories[selectedName]}.png" alt="drawing of storefront">
                            <!-- <div class="leaderboard-container"> -->
                                <Leaderboard metric="index" showValues={true} numberRows=5 name={selectedName} getTopValue={getOverrepresentedCatogory}></Leaderboard>
                            <!-- </div> -->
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
        font-family: "Carnaby Street Clean" !important;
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
    .name-container {
        margin-top: -6%;
        opacity: .9;
        color: black;
        margin-left: auto;
        margin-right: auto;
        width: 100%;
        text-align: center;
        /* font-family: var(--font-sans); */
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
        flex-direction: column;
        align-items: center;
        color: black;
        font-family: var(--font-sans);
        font-weight: 600;
        padding: 10%;
        margin: auto;
        justify-content: center;
        height: 100%;
        width: 100%;

    }

    .marker {
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: x-large;
        height: 100%;
        width: 100%;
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

    .geo {
        flex: 0 0 40%;
    }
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
        margin-top: -7%;
    }

    .details-container p {
        font-size: medium;
        font-family: var(--font-sans);
        font-weight: 600;
        text-align: center;
        text-transform: none;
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
    }

</style>