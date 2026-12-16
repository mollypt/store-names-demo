<script>
import count from "$data/name_counts_by_industry.csv"
import percents from "$data/_name_distributions.csv"
import {
    scaleLinear,
} from "d3";
import { flip } from 'svelte/animate';
import nameMap from "$data/category-name-map.csv";

let color = {
    "count": "#96d2ff",
    "percent": "#f57542"
}
let { category, metric, showValues, numberRows  } = $props()
// get mapping of data names to illustration names
const dataToIllustration = Object.fromEntries(
    nameMap.map(row => [row.data, row.illustration])
);
const illustrationToData = Object.fromEntries(
    nameMap.map(row => [row.illustration, row.data])
);

let dataCategory = $derived(illustrationToData[category] ?? category)


let data = $derived(metric=="percent" ? percents : count);
let sortedNames = $derived(data.sort((a, b) => b[dataCategory]-a[dataCategory]).slice(0,numberRows));
let barWidth = $state(0)

const maxValue = $derived(data.reduce(
    (max, d) => Math.max(max, parseFloat(d[dataCategory])),0))    
    
let xScale = $derived(scaleLinear()
    .domain([0, maxValue])    
    .range([0, barWidth]));

</script>
    <div class="column-container">
        <div class="heading">
            <p class="rank">Rank</p>
            <p class="name">Name</p>
            <p class="metric">{metric}</p>
        </div>
        <div class="entries-container">
            {#each sortedNames as name,i (name.name)} 
            <div class="entry">
                <div class="entry-rank" class:visible={i === 0 || showValues}>{i+1}</div>
                <div class="entry-bar-outline" bind:clientWidth={barWidth}>
                    <div class="entry-bar-fill" 
                    style:--bar-width="{xScale(name[dataCategory])}px"
                    style:--fill-color="{color[metric]}"
                    class:top={i === 0}
                    ></div>
                    <div class="entry-name">{name.name}</div>
                </div>
                <div class="entry-value" 
                class:visible={i === 0 || showValues}>
                    {metric==="count" ? parseInt(name[dataCategory]).toLocaleString() : (name[dataCategory]* 100).toFixed(1)}
                </div>
            </div>
            {/each}
        </div>
    </div>
<style>
	.column-container {
		width: 100%;
        height: 100%;
		align-items: center;
		white-space: nowrap;
		overflow: visible;
        display: flex;
        flex-direction: column;
        font-family: var(--font-sans);
	}

    .heading {
        display: flex;
        flex-direction: row;
        color: black;
        width: 100%;
        padding-bottom: .2%;
        text-transform: capitalize;
        font-size: small;
        gap: 4%;
        justify-content: center;
        opacity: .5;
    }

    .heading p {
        padding: 0;
        margin: 0;
    }

    .heading p.name {
        flex: 0 0 50;
        width: 50%;
    }

    .heading p.metric {
        flex: 0 0 10;
        width: 10%;
        text-align: left;
    }

    .heading p.rank{
        flex: 0 0 10;
        width: 10%;
        text-align: right;
    }

    .entries-container {
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        flex: 1;   
        width: 100%;
        padding-top: 2%;
        padding-bottom: 2%;
    }   

    .entry {
        display: flex;
        flex-direction: row;
        flex: 0 0 8;
        height: 8%;
        gap: 4%;
        justify-content: center;
        align-items: center; /* vertically center content on line */
    }

    .entry .entry-rank {
        flex: 0 0 10;
        width: 10%;
        text-align: right;
        opacity: 0
    }

    .entry .entry-rank.visible {
        opacity: 1;
    }

    .entry .entry-bar-outline {
        flex: 0 0 50;
        width: 50%;
        border: 1.8px solid #000000;
        opacity: 1;
        box-sizing: border-box;
        z-index: 20 !important;
        border-radius: 3px;
        position: relative;
        display: flex;
        overflow: hidden;
    }

    .entry .entry-bar-outline .entry-bar-fill {
        position: absolute;
        background-color: var(--fill-color);
        top: -1.5px; /*account for parent border */
        left: -1.5px; 
        opacity: .3;
        border-radius: 3px 0px 0px 3x;
        width: calc(var(--bar-width) + 3px);
        height: calc(100% + 3px);
        z-index: 0;
    }

    .entry .entry-bar-outline .entry-bar-fill.top {
        opacity: .8;
        border-radius: 5px 5px 5px 5px;
    }

    .entry .entry-bar-outline .entry-name {
        z-index: 100;
        padding: 1.5%;
        padding-left: 2%;
        text-transform: capitalize;
        position: relative;
        font-size: large;
    }
    .entry .entry-value {
        flex: 0 0 10;
        width: 10%;
        text-align: left;
        opacity: 0
    }

    .entry .entry-value.visible {
        opacity: 1
    }
</style>