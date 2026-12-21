<script>
    import "$styles/app.css";
    import storeOrders from "$data/quiz-order.csv";
    import script from "$data/quiz-script.csv";
    import nameMap from "$data/category-name-map.csv";

    /*** SCROLLY ***/
    let value = $state(-1);

    /*** DIMENSIONS ***/
    let containerWidth = $state(0);
    let containerHeight = $state(0);
    let margin = { top: 20, right: 24, bottom: 30, left: 24 };
    let width = $derived(containerWidth - margin.left - margin.right);
    let height = $derived(containerHeight - margin.top - margin.bottom);

    /*** QUIZ STATE ***/
    let currentRound = $state(0);
    let currentRoundReveal = $state(false);
    let chosenAnswer = $state(-1);

    let { sendIntroCompleteStatus } = $props();

    // Get mapping of data names to illustration names
    const dataToIllustration = Object.fromEntries(
        nameMap.map(row => [row.data, row.illustration])
    );

    const illustrationToData = Object.fromEntries(
        nameMap.map(row => [row.illustration, row.data])
    );

    // 0 = unanswered, "correct" = correct, "incorrect" = incorrect
    const roundCorrect = $state(["", "", ""]);

    const textByRound = script.map(entry => ({
        title: entry.title,
        subtitle: entry.subtitle,
        reveal: entry.reveal
    }));

    // Index of correct storefront in each round
    const answerIndices = [1, 2, 1];

    const storesByRound = storeOrders
        .filter(row => row.level === "quiz")
        .map(entry => [
            entry.store1,
            entry.store2,
            entry.store3
        ]);

    const answerIndicesByRound = storeOrders
        .filter(row => row.level === "reveal")
        .map(entry => [
            entry.store1,
            entry.store2,
            entry.store3
        ]);

    // Handle a guess
    function chooseAnswer(i) {
        if (currentRoundReveal) return;

        roundCorrect[currentRound] =
            i === answerIndices[currentRound]
                ? "correct"
                : "incorrect";

        chosenAnswer = i;
        currentRoundReveal = true;
    }

    // Move to next round
    function incrementRound() {
        if (currentRound < 2) {
            currentRound += 1;
            currentRoundReveal = false;
            chosenAnswer = -1;
        } else {
            sendIntroCompleteStatus(true);
        }
    }
</script>

<div class="street-container">

    <!-- The heading and reveal share this fixed-height area, so the street never shifts. -->
    <div class="text-container" class:revealing={currentRoundReveal}>
        {#if currentRoundReveal}
            <div class="round-reveal-text">
                <h3 class="verdict">
                    {roundCorrect[currentRound] === "correct" ? "Correct!" : "Incorrect!"}
                </h3>
                <p>{textByRound[currentRound].reveal}</p>
                <p
                    class="next"
                    onclick={incrementRound}
                    role="presentation"
                >Next stop &gt;&gt;</p>
            </div>
        {:else}
            <h3 class="title-text">
                {textByRound[currentRound].title}
            </h3>
            <p class="subtitle-text">
                {@html textByRound[currentRound].subtitle}
            </p>
        {/if}
    </div>

    <!-- Moving street viewport -->
    <div class="street-viewport">

        <div
            class="street-track"
            style={`transform: translateX(-${currentRound * 100 / 3}%)`}
        >
            {#each storesByRound as roundStores, roundIndex}
                {@const isActive = roundIndex === currentRound}
                {@const isRevealed = roundIndex < currentRound || (isActive && currentRoundReveal)}
                <div class="round-panel">
                    <div class="buildings-container">
                        {#each roundStores as store, i}
                            {@const isCorrect = i === answerIndices[roundIndex]}
                            <div class="building-container round-{roundIndex}">
                                {#if !isRevealed}
                                    <!-- Unrevealed storefront -->
                                    <img
                                        class="blank"
                                        src="src/data/guessing-game/{dataToIllustration[store]}-gray-{i+1}.png"
                                        alt="Storefront"
                                    />
                                    <img
                                        class="full"
                                        src="src/data/guessing-game/{dataToIllustration[store]}-fill-{i+1}.png"
                                        alt="Storefront"
                                        onclick={() => {
                                            if (isActive) chooseAnswer(i);
                                        }}
                                        role="presentation"
                                    />
                                {:else}
                                    <!-- Revealed storefront -->
                                    <img
                                        class={isCorrect ? "full revealed" : "reveal"}
                                        src="src/data/guessing-game/{dataToIllustration[store]}-{isCorrect ? "fill" : "reveal"}-{i+1}.png"
                                        alt="Storefront"
                                    />
                                {/if}
                            </div>
                        {/each}
                    </div>
                    <div class="sidewalk"></div>
                    <div class="fill-bottom"></div>
                </div>
            {/each}

        </div>

    </div>

    <!-- Progress panel -->
    <div class="progress-panel">
        <p>{currentRound + 1}/3 names</p>
        <div class="dots-container">

            {#each roundCorrect as result, i}
                <div
                    class="progress-dot"
                    class:current={i === currentRound}
                    class:correct={result === "correct"}
                    class:incorrect={result === "incorrect"}
                ></div>
            {/each}

        </div>

        <p
            class="skip"
            onclick={() => sendIntroCompleteStatus(true)}
            role="presentation"
        >
            Skip Quiz
        </p>

    </div>

</div>

<style>

/* --------------------------------
   TITLES AND TEXT
-------------------------------- */

.text-container {
    width: 100%;
    flex: 0 0 40%;
    min-height: 0;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: flex-end;
    padding: 1rem 0;
}
.text-container.revealing {
    justify-content: center;
}
.title-text {
    font-family: "Carnaby Street Blowout";
    /* position: absolute; */
    font-size: 3rem;
    width: 60%;
    text-align: center;
    text-overflow: wrap;
    font-weight: bold;
    z-index: 20;
    margin: auto;
}

.subtitle-text {
    font-family: var(--font-sans);
    /* position: absolute; */
    width: 60%;
    text-align: center;
    text-overflow: wrap;
    font-weight: 500;
    z-index: 20;
    font-size: medium;
    margin: 0 auto;
}

.round-reveal-text {
    width: 20%;
    max-height: 100%;
    overflow-y: auto;
    box-sizing: border-box;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    font-family: var(--font-sans);
    text-align: center;
    line-height: 1.35;
    overflow-x: wrap;
    gap: 2%;
}

.round-reveal-text p {
    margin: 0.35rem 0;
    text-overflow: wrap;
}

.verdict {
    font-weight: bold;
    margin: 0 0 0.35rem;
}

p {
    height: fit-content;
    text-align: center;
}

p.next {
    font-weight: bold;
    text-transform: uppercase;
}

p.next:hover {
    cursor: pointer;
}


.street-container {
    height: 100svh;
    width: 100svw;
    position: relative;
    overflow: hidden;
    background: #fffdfa;
    --ground: 45.5svh;
    display: flex;
    flex-direction: column;
}

/* STREET */

.street-viewport {
    flex: 1 1 0;
    min-height: 0;
    width: 100%;
    overflow: hidden;
    position: relative;
}

.street-track {
    display: flex;
    flex-direction: row;
    width: 300%;
    height: 100%;
    transition: transform 700ms ease-in-out;
    will-change: transform;
}

.round-panel {
    position: relative;
    flex: 0 0 33.333333%;
    width: 33.333333%;
    height: 100%;
    min-height: 0;
    overflow: hidden;
    background: #fdfaf4;
}

/* BUILDINGS */

.buildings-container {
    display: flex;
    flex-direction: row;
    width: 96%;
    height: min(var(--ground), 100%);
    margin: auto;
    position: relative;
    z-index: 5;
}

.building-container {
    flex: 1 1 0;
    width: 33.333%;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    align-items: center;
    position: relative;
    min-width: 0;
}

/* BUILDING IMAGES */

.building-container img {
    display: block;
    width: 100%;
    height: auto;
    flex-shrink: 0;
    margin: 0;
    /* max-height: 64%; */
}

.building-container .blank {
    opacity: 1;
}

.building-container .full {
    position: absolute;
    bottom: 0;
    left: 0;
    opacity: 0;
    transition: opacity 200ms ease-in-out;
}

.building-container:hover .full {
    opacity: 1;
}

.building-container .full.revealed {
    opacity: 1;
    /* animation: storefrontFadeIn 450ms ease-out both; */
}

.sidewalk {
    position: absolute;
    /* top: 83%; */
    top: calc(var(--ground) - 1px);
    height: 8%;
    width: 100%;
    border-top: 2px solid #160b03c2;
    border-bottom: 2px solid #160b03c2;
    background: repeating-linear-gradient(
        -65deg,
        rgb(254, 245, 229) 0,
        rgb(254, 245, 229) 250px,
        #160b03c2 250px,
        #160b03c2 252px
    );
    z-index: 0;
}

.fill-bottom {
    background-color: #fdfaf4;
    position: absolute;
    z-index: 100;
    top: 91%;
    width: 100%;
    height: 9%;
    margin: 0;
}

/* PROGRESS DOTS */

.progress-dot {
    background-color: #c3af9f;
    height: 20px;
    width: 20px;
    border-radius: 50%;
    aspect-ratio: 1 / 1;
    flex-shrink: 0;
}

.progress-dot.current {
    border: 1.5px solid #fffaf6;
    background-color: black;
    box-shadow: 0 0 0 1.5px black;
}

.progress-dot.correct {
    background-color: #6F8C3A !important;
}

.progress-dot.incorrect {
    background-color: #DF3C18;
}

.progress-panel {
    font-family: var(--font-sans);
    position: absolute;
    width: 20%;
    top: 93%;
    height: 5%;
    left: 50%;
    transform: translateX(-50%);
    display: flex;
    flex-direction: row;
    z-index: 101;
    align-items: center;
    justify-content: center;
    gap: 5%;
    white-space: nowrap;
}

.dots-container {
    display: flex;
    flex-direction: row;
    gap: 7%;
    width: 30%;
    justify-content: space-between;
}

.skip {
    font-weight: 600;
    text-decoration: underline;
}

.skip:hover {
    cursor: pointer;
}

/* TABLET */

@media (max-width: 900px) {
    .street-container { --ground: 82%; }
    .title-text {
        font-size: clamp(1.5rem, 4vw, 2rem);
        top: 5%;
        padding: 0 4%;
        box-sizing: border-box;
    }

    .subtitle-text {
        top: 15%;
        width: 90%;
        left: 5%;
        font-size: clamp(0.85rem, 2vw, 1rem);
    }

    .buildings-container {
        width: 98%;
        /* height: 82svh; */
    }

    .building-container img {
        /* max-height: 60%; */
        object-fit: contain;
        object-position: bottom center;
    }

    .progress-panel {
        width: 45%;
        gap: 5%;
    }

    .dots-container {
        width: 25%;
        gap: 10%;
    }

    .sidewalk {
        height: 3svh;
    }
}

/* MOBILE */

@media (max-width: 600px) {
    .street-container { --ground: 82%; }
    .title-text {
        top: 4%;
        font-size: clamp(1.35rem, 6vw, 1.8rem);
        line-height: 1.15;
        padding: 0 5%;
    }

    .subtitle-text {
        top: 13%;
        width: 90%;
        left: 5%;
        font-size: clamp(0.8rem, 3.5vw, 0.95rem);
        line-height: 1.4;
    }

    .buildings-container {
        width: 98%;
        /* height: 80svh; */
    }

    .building-container {
        flex: 1 1 0;
        width: 33.333%;
        min-width: 0;
    }

    .building-container img {
        width: 100%;
        max-height: 57%;
        object-fit: contain;
        object-position: bottom center;
    }

    .round-reveal-text {
        width: 50%;
        font-size: 0.82rem;
        line-height: 1.3;
    }

    .verdict {
        font-size: 1rem;
        margin-bottom: 0.25rem;
    }

    p.next {
        font-size: 0.8rem;
        margin-top: 0.6rem;
    }

    .sidewalk {
        /* top: 83%; */
        height: 3svh;
        background: repeating-linear-gradient(
            -65deg,
            rgb(254, 245, 229) 0,
            rgb(254, 245, 229) 140px,
            #160b03c2 140px,
            #160b03c2 142px
        );
    }

    .fill-bottom {
        top: 91%;
        height: 9%;
    }

    .progress-panel {
        width: 92%;
        top: 93%;
        height: 5%;
        gap: 4%;
        justify-content: center;
        font-size: clamp(0.7rem, 2.8vw, 0.85rem);
    }

    .dots-container {
        width: auto;
        gap: 12px;
        justify-content: center;
    }

    .progress-dot {
        width: clamp(12px, 3.5vw, 17px);
        height: auto;
    }

}

/* SMALL MOBILE */

@media (max-width: 380px) {

    .title-text {
        font-size: 1.3rem;
    }

    .subtitle-text {
        font-size: 0.78rem;
    }

    .round-reveal-text {
        width: 94%;
        font-size: 0.75rem;
    }

    .progress-panel {
        gap: 3%;
        font-size: 0.68rem;
    }

    .dots-container {
        gap: 8px;
    }

    .sidewalk {
        height: 2svh;
    }

}

</style>