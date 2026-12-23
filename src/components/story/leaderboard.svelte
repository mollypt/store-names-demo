
<script>
    import count from "$data/name_counts_by_industry.csv";
    import percents from "$data/_name_distributions.csv";
    import indices from "$data/name_overrepresentation.csv";
    import { scaleLinear } from "d3";
    import nameMap from "$data/category-name-map.csv";
    import displayNames from "$data/display-name-map.csv";

    let { category = null, metric, showValues, numberRows, name = null } = $props();

    let containerWidth = $state(0);
    let entriesHeight = $state(0);
    let barWidth = $state(0);

    const color = {
        count: "#96d2ff",
        percent: "#f57542",
        index: "#83cc89"
    };

    // Map data names to illustration names
    const illustrationToData = Object.fromEntries(
        nameMap.map(row => [row.illustration, row.data])
    );

    const dataToDisplay = Object.fromEntries(
        displayNames.map(row => [row.data, row.display])
    );

    let listEntries = $state([]);

    $effect(() => {
        let data = metric === "percent" ? percents : (metric==="count" ? count : indices);

        if (category) {
            let dataCategory = illustrationToData[category] ?? category;

            let sortedNames = [...data]
                .sort((a, b) => b[dataCategory] - a[dataCategory])
                .slice(0, numberRows);

            listEntries = sortedNames.map(entry => ({
                label: entry.name,
                value: entry[dataCategory]
            }));

        } else if (name) {
            let nameData = data.find(d => d.name === name);
            if (!nameData) return;

            let categoryCountsForName = Object.entries(nameData)
                .sort((a, b) => b[1] - a[1])
                .filter(a =>
                    a[0] !== "" &&
                    a[0] !== "total" &&
                    a[0] !== "name" &&
                    a[0] !== "gender"
                )
                .slice(0, numberRows);

            listEntries = categoryCountsForName.map(entry => ({
                label: entry[0],
                value: entry[1]
            }));
        }
    });

    // Available height per row
    let rowHeight = $derived(
        entriesHeight / Math.max(listEntries.length, 1)
    );
    // Preserve existing bar height
    let barHeight = $derived(rowHeight * 0.87);

    // Font size follows row height, with a maximum for very large screens.
    // No width-based reduction: long labels are truncated instead.
    let fontSize = $derived(
        Math.max(1, Math.min(34, rowHeight * 0.55))
    );

    const maxValue = $derived(
        listEntries.reduce(
            (max, d) => Math.max(max, parseFloat(d.value) || 0),
            0
        )
    );

    let xScale = $derived(
        scaleLinear().domain([0, maxValue || 1]).range([0, barWidth]));
</script>

<div class="column-container" bind:clientWidth={containerWidth}>
    <div
        class="heading"
        style:font-size="{fontSize * 0.55}px"
    >
        <!-- <p class="rank">Rank</p> -->
        <p class="name">Name</p>
        <p class="metric">{metric === "percent" ? "Pct %" : (metric==="index" ? "Avg x" : "Count")} </p>
    </div>

    <div class="entries-container" bind:clientHeight={entriesHeight}>
        {#each listEntries as entry, i (entry.label)}
            <div class="entry" class:hidden={entry.value < 0}>
                <div
                    class="entry-bar-outline"
                    bind:clientWidth={barWidth}
                    style:height="{barHeight}px"
                >
                    <div
                        class="entry-bar-fill"
                        style:--bar-width="{xScale(entry.value)}px"
                        style:--fill-color="{color[metric]}"
                        class:top={i === 0}
                    ></div>

                    <div
                        class="entry-name"
                        style:font-size="{fontSize}px"
                    >
                        {dataToDisplay[entry.label]?.replaceAll("_", " ") ?? entry.label.replaceAll("_", " ")}
                    </div>
                </div>

                <div
                    class="entry-value"
                    class:visible={(i === 0 || showValues)}
                    style:font-size="{fontSize * 0.65}px"
                >
                    {metric === "percent"
                        ? (entry.value * 100).toFixed(1) 
                        : (metric === "index"?  Number(entry.value).toFixed(1) : parseInt(entry.value).toLocaleString())}
                </div>
            </div>
        {/each}
    </div>
</div>

<style>
    .column-container {
        width: 100%;
        height: 100%;
        min-width: 0;
        min-height: 0;
        align-items: center;
        white-space: nowrap;
        overflow: hidden;
        display: flex;
        flex-direction: column;
        font-family: var(--font-sans);
        box-sizing: border-box;
        padding: 1%;
    }

    .heading {
        display: flex;
        flex-direction: row;
        flex: 0 0 auto;
        color: black;
        width: 100%;
        padding-bottom: .2%;
        text-transform: capitalize;
        opacity: .5;
        margin-bottom: 2px;
        justify-content: center;
    }

    .heading p {
        padding: 0;
        margin: 0;
    }

    .heading p.name {
        flex: 0 0 75%;
        width: 75%;
    }

    .heading p.metric {
        flex: 0 0 20%;
        width: 20%;
        text-align: right;
        overflow: visible;
        min-width: max-content;
        text-transform: none;

    }

    .heading p.rank {
        flex: 0 0 12%;
        width: 12%;
        text-align: right;
    }

    .entries-container {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        gap: 3px;
        flex: 1 1 0;
        width: 100%;
        min-height: 0;
        box-sizing: border-box;
        padding: 2% 0;
    }

    .entry {
        display: flex;
        flex-direction: row;
        flex: 1 1 0;
        min-height: 0;
        width: 100%;
        justify-content: center;
        align-items: center;
        box-sizing: border-box;
        overflow: hidden;
    }

    .entry.hidden {
        opacity: 0;
    }

    .entry .entry-rank {
        flex: 0 0 12%;
        width: 12%;
        text-align: right;
        opacity: 0;
    }

    .entry .entry-rank.visible {
        opacity: 1;
    }

    .entry .entry-bar-outline {
        flex: 0 0 75%;
        width: 75%;
        min-width: 0;
        border: 2.75px solid rgb(0, 0, 0);
        opacity: 1;
        box-sizing: border-box;
        z-index: 20;
        border-radius: 4px;
        position: relative;
        display: flex;
        align-items: center;
        overflow: hidden;
    }

    .entry .entry-bar-outline .entry-bar-fill {
        position: absolute;
        background-color: var(--fill-color);
        top: -1.5px;
        left: -1.5px;
        opacity: .3;
        border-radius: 3px 0 0 3px;
        width: calc(var(--bar-width) + 3px);
        height: calc(100% + 3px);
        z-index: 0;
    }

    .entry .entry-bar-outline .entry-bar-fill.top {
        opacity: .8;
        border-radius: 5px;
    }

    .entry .entry-bar-outline .entry-name {
        z-index: 1;
        padding: 0;
        padding-left: 2%;
        text-transform: uppercase;
        position: relative;
        font-family: "Carnaby Street Blowout";
        letter-spacing: 0.04em;
        line-height: 1;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
        max-width: 100%;
        box-sizing: border-box;
    }

    .entry .entry-value {
        flex: 0 0 20%;
        width: 20%;
        text-align: right;
        opacity: 0;
        min-width: max-content;
    }

    .entry .entry-value.visible {
        opacity: 1;
    }

    @media (max-width: 600px) {
        .entry .entry-bar-outline {
            flex: 0 0 55%;
            width: 50%;
            border: 2px solid rgb(0, 0, 0);
        }

        .heading p.name {
            flex: 0 0 55%;
            width: 55%;
        }
    }
</style>
