<script>
    import { onMount } from 'svelte';
    import { geoAlbersUsa } from 'd3-geo';
    import { csv } from 'd3-fetch';

    let { name, onNewMap } = $props();

    let coordinatesByName = $state(new Map());

    let isLoaded = $state(false);

    onMount(async () => {
        const coordinates = await csv("/coordinates.csv");

        // console.log("CSV rows loaded:", coordinates.length);
        // console.log("CSV columns:", coordinates.columns);
        // console.log("First row:", coordinates[0]);
        // console.log("Selected name:", name);

        const index = new Map();

        for (const c of coordinates) {
            const key = c.first_name?.trim().toLowerCase();
            if (!key) continue;

            if (!index.has(key)) index.set(key, []);
            index.get(key).push(c);
        }

        coordinatesByName = index;
        isLoaded = true;

        console.log("Names indexed:", index.size);
    });

    let name_coords = $derived(
        coordinatesByName.get(name?.toLowerCase()) ?? []
    );

    const projection = geoAlbersUsa()
        .scale(1300)
        .translate([487.5, 305]);

    const points = $derived(
        name_coords
            .map(p => {
                const lon = Number(p.longitude);
                const lat = Number(p.latitude);

                if (!Number.isFinite(lon) || !Number.isFinite(lat)) {
                    return null;
                }

                return projection([lon, lat]);
            })
            .filter(p => p !== null)
    );

    let numStates = $derived(
        new Set(
            name_coords
                .map(c => c.region)
                .filter(r => r !== "dc")
        ).size
    );

    let numStores = $derived(name_coords.length);

    $effect(() => {
        if (!isLoaded) return;
        onNewMap?.(numStates, numStores);
    });


</script>
<div class="map-container">
    <svg viewBox="0 0 975 610">
        <image
            href="/us-states.svg"
            x="0"
            y="0"
            width="975"
            height="610"
        />      
        {#each points as point, i}
            <circle
                cx={point[0]}
                cy={point[1]}
                r="5"
                fill="#0098d3"
                fill-opacity="0.4"
                stroke="#0098d3"
                stroke-opacity="0.8"
                stroke-width="1"
            />
        {/each}
    </svg>
</div>
	
<style>
    .map-container {
        height: auto;
        width: 100%;
        background-color: rgb(255, 255, 255);
    }

    .state-border {
        stroke-width: .5px;
        stroke-opacity: 1;
        stroke: rgba(198, 198, 198, 0.217);
    }

    circle {
        fill: #0098d3;
        fill-opacity: .4;
        r: 5;
        stroke: #0098d3;
        stroke-opacity: .8;
        stroke-width: 1;
    }

</style>