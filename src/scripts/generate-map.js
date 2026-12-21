import * as topojson from "topojson-client";
import { geoPath } from "d3-geo";
import fs from "node:fs";

const us = await fetch(
    "https://cdn.jsdelivr.net/npm/us-atlas@3/counties-albers-10m.json"
).then(r => r.json());

// Get state boundaries
const borders = topojson.mesh(
    us,
    us.objects.states,
    // (a, b) => a === b
);

// Generate SVG path
const statePath = geoPath().projection(null);
const path = statePath(borders);

// Wrap in SVG
const svg = `
<svg xmlns="http://www.w3.org/2000/svg"
     viewBox="0 0 975 610">
    <path
        d="${path}"
        fill="none"
        stroke="rgba(118, 118, 118, 0.542)"
        stroke-width="1.5"
    />
</svg>
`;

// Save file
fs.writeFileSync("../static/us-states.svg", svg);

console.log("Saved static/us-states.svg");