<script>
import { base } from "$app/paths";
	import { SymbolFlags } from "typescript";

let { sendIntroCompleteStatus } = $props();

// to do: move to archieML doc
const storesBlankByRound = [
    ["pizza-gray-1","pizza-gray-2","pizza-gray-3"],
    ["bakery-blank-1","bakery-blank-2","bakery-blank-3"],
    ["barber-blank-1","barber-blank-2","barber-blank-3"]
]

const storesFilled = [
    ["pizza-fill-1","pizza-fill-2", "pizza-fill-3"],
    ["bakery-fill-1","bakery-fill-2", "bakery-fill-3"],
    ["barber-fill-1","barber-fill-2","barber-fill-3"]
]

const storesRevealed = [
    ["pizza-reveal-1","pizza-fill-2", "pizza-reveal-3"],
    ["bakery-reveal-1","bakery-reveal-2", "bakery-fill-3"],
    ["barber-fill-1","barber-reveal-2","barber-reveal-3"]
]

const questions = [
    '"Let\'s grab pizza!\" your friend says.',
    '"Then, I need to pick up a cake for the party.\"',
    '"Have you ever gotten a haircut there?"'
]

const questionSubtitles = [
    "One of these names—Carolyn's, Tony's, or Gary's—is far more likely than the others to be a pizzeria.",
    "One of these names—Janet's, AJ's, or Ellie's—is far more likely than the others to be a bakery.",
    "One of these names—Frank's, Caroline's, or Randy's—is far more likely than the others to be a barbershop.",
]

const questionSubitles2 = [
    "Which one is most likely to be a pizzeria?",
    "Which one is most likely to be a bakery?",
    "Which one is most likely to be a barbershop?"
]

const answerExplanations = [
    "Tony's is much more likely than Carolyn's or Gary's to be a pizzeria.",
    "Ellie's is much more likely than Janet's or AJ's to be a bakery.",
    "Frank's is much more likely than Caroline's or Randy's to be a barbershop."
]

const recapStores =  ["pizza-fill-2","bakery-fill-3", "barber-fill-1"]


let currentRound = $state(0)
let roundComplete = $state([false, false, false])
let currentRoundSelected = $state(0)
let correctAnswerIndices = [1, 2, 0]
let roundCorrect = $state([])
</script>
<div class="quiz-container">
    <div class="text-container">
        {#if currentRound===3}
        <!-- end of quiz-->
         <div class="conclusion-container">
            <div class="conclusion-text-container">
                <p class="result-text">You got {roundCorrect.filter(result => result === true).length} of 3 correct!</p>
                <p class ="title">Who's in a name?</p>
                <p class="continue-button"
                    onclick={() => sendIntroCompleteStatus(true)}
                    role="presentation"
                >Continue to story</p>
            </div>
            <!-- <div class="conclusion-dots"></div> -->
        </div>
        {:else if !roundComplete[currentRound]}
        <!-- question -->
            <div class="question-text-container">
                <p class="question">{questions[currentRound]}</p>
                <p class="question-explanation">{questionSubtitles[currentRound]}</p>
                <p class="question-explanation">{questionSubitles2[currentRound]}</p>
            </div>
        {:else}
            <!-- answer reveal -->
            <div class="answer-text-container">
                {#each storesRevealed[currentRound] as store, i}
                    <div class="answer-col">
                        <div class="answer-text">
                            {#if i === currentRoundSelected}
                                {#if roundCorrect[currentRound]}
                                    <p class="answer">Correct!</p>
                                {:else}
                                    <p class="answer">Incorrect!</p>
                                {/if}
                                <p class="answer-explanation">{answerExplanations[currentRound]}</p>
                                <button class="next-stop" aria-label="Next" onclick={()=> {
                                    currentRound+=1
                                    answerRevealed = false
                                    }    
                                }>
                                    {currentRound==2 ? "See results" : "Next stop"} &gt&gt
                                </button>
                            {/if}
                        </div>
                    </div>
                {/each}
            </div>
        {/if}
    </div>
    <div class="quiz-viewport">
        <div class="street-long" style={`transform: translateX(calc(-${currentRound} * var(--round-width)))`}>
            <!-- draw all stores on street-->
            {#each storesBlankByRound as storesBlank, r}
                <div class="round-container">
                <!-- 3 stores in round's view -->
                {#each storesBlank as store, s}
                    <button class="img-container" onclick={() => {
                         roundComplete[r]=true
                         currentRoundSelected = s
                         roundCorrect.push(correctAnswerIndices[r]===s)
                    }}>
                        <!--window interior-->
                        <img class="fill" class:visible={!roundComplete[r]}
                            src="{base}/img/guessing-game/{storesFilled[r][s]}.png"
                            alt="Storefront"/>
                        <!-- blank interior-->
                        <img class="blank" class:visible={!roundComplete[r]}
                            src="{base}/img/guessing-game/{store}.png"
                            alt="Storefront"/>
                        <!-- answer -->   
                        <img class="answer" class:visible={roundComplete[r]}
                            src="{base}/img/guessing-game/{storesRevealed[r][s]}.png"
                            alt="Storefront"/>
                    </button>
                {/each}
            </div>
            {/each}
            <div class="round-container">
                {#each recapStores as store, i}
                    <div class="img-container">
                        <img class="recap" src="{base}/img/guessing-game/{store}.png" alt="Storefront"/>
                    </div>
                {/each}
            </div>
                
        </div>
        <div class="sidewalk" style={`transform: translateX(calc(-${currentRound} * var(--round-width)))`}></div>
    </div>
    <div class="progress-container">
        <div class="rounds-text">{(currentRound+1)< 4 ? currentRound+1 : 3 }/3 rounds</div>
        <div class="dots-container">
            {#each correctAnswerIndices as answer, i}
                <div class="dot"
                    class:correct={roundCorrect[i]}
                    class:incorrect={roundCorrect[i]===false}
                    class:current={currentRound === i}></div>
            {/each}
        </div>
            <div class="skip-button" 
                onclick={() => sendIntroCompleteStatus(true)}
                role="presentation">
                {roundCorrect.length !==3 ? "Skip quiz" : "Continue"}</div>
    </div>
</div>
<style>

:root {
    --store-width: 33svw;
    --store-gap: .5svw;
    --round-width: 100svw;
}

.quiz-container {
    width: 100svw;
    height: 100svh;
    display: flex;
    flex-direction: column;
    font-family: var(--font-sans)
}

.text-container {
    height: 40%;
    width: 100%;
    background-color: rgb(238, 248, 251); /* sky blue */
    /*formerly blue*/
}

.conclusion-container {
    display: flex;
    flex-direction: column;
    width: 100%;
    height: 100%;
}

.conclusion-text-container,
.question-text-container {
    display: flex;
    flex-direction: column;
    width: 70%;
    height: 100%;
    margin: auto;
    text-align: center;
    justify-content: center;
    align-items: center;
    font-size: clamp(24px, 2.8vw, 36px);

}

.title {
    font-size: clamp(46px, 40vw, 60px);
    font-weight: 500;
    font-family: 'Carnaby Street Blowout', var(--font-sans);
}

.question {
    font-weight: 500;
    font-family:  "Carnaby Street Blowout", var(--font-sans);

    font-size: clamp(24px, 3.2vw, 36px);

}

.result-text,
.question-explanation {
    /* font-size: large; */
    font-size: clamp(16px, 1.4vw, 20px);
}
.answer-text-container {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    height: 100%;
}

.answer-col {
    flex: 0 0 33%;
    text-align: center;
    /* border: 1px solid blue; */
}

.answer-text {
    width: 50%;
    display: flex;
    flex-direction: column;
    margin: auto;
}

.answer {
    /* text-transform: uppercase; */
    color: black;
    font-weight: bold;
    font-size: x-large;
    letter-spacing: -.02em;
    font-family:  "Carnaby Street Blowout", var(--font-sans);
    font-size: clamp(24px, 2.8vw, 36px);
    font-weight: 500;
}

.answer-explanation {
    font-size: large;
    font-size: clamp(16px, 1.4vw, 20px);
}

.continue-button,
.next-stop {
    text-transform: uppercase;
    background: none;
    color: black;
    font-weight: bold;
    font-size: medium;
    letter-spacing: -.02em;
    font-size: clamp(14px, 1.1vw, 17px);
    text-decoration: underline;
}

.continue-button {
    cursor: pointer
}

.quiz-viewport {
    width: 100%;
    height: fit-content;
    background: #EEF8FB;
    /* background: lightgreen; */
    overflow: hidden;
    display: flex;
    flex-direction: column;
}

.sidewalk {
    width: 400svw;
    height: 2.8svw; /* try: width for sidewalk height? */
    border-top: 2px solid #160b03c2;
    border-bottom: 2px solid #160b03c2;
    background: repeating-linear-gradient(
        -55deg,
        rgb(254, 227, 202) 0,
        rgb(254, 227, 202) 15svw,
        #160b03c2 15svw,
        #160b03c2 15.1svw
    );
    z-index: 0;
    transition: transform .3s ease-out;

}

.street-long {
    height: fit-content;;
    width: fit-content;
    display: flex;
    flex-direction: row;
    align-items: flex-end;
    gap: 0px;
    transition: transform .3s ease-out;
}

.round-container {
    width: 100svw;
    display: flex;
    flex-direction: row;
    /* border: 2px solid hotpink; */
    justify-content: space-between;
}

.img-container {
    width: var(--store-width);
    flex: 0 0 var(--store-width);
    object-fit: contain;
    position: relative;
    border: none;
    padding: 0;
    background: none;
    cursor: pointer;
    display: flex;
    align-items: flex-end;
    /* border: 2px solid orange */
}

.img-container img {
    display: block;
    width: 100%;
    height: auto;
}

img.blank,
img.recap {
    /* border: 1px solid orange; */
    object-position: center bottom;
}

img.fill,
img.answer {
    position: absolute;
    bottom: 0;
    left: 0;
    opacity: 0;
    transition: opacity 300ms ease;
}

.img-container:hover img.fill.visible {
    opacity: 1;
}

img.answer.visible {
    opacity: 1
}

img.fill:not(.visible),
img.blank:not(.visible)  {
  opacity: 0
}


.progress-container {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    gap: clamp(12px, 2vw, 32px);

    width: fit-content;
    min-width: 25svw;
    margin: auto;
    padding: 8px 12px;
    border: 2px solid black;
    border-radius: 4px;
    /* background-color: #fdfaf4 !important; */
}

.rounds-text,
.skip-button {
    white-space: nowrap;
    flex-shrink: 0;
}

.skip-button {
    text-decoration: underline;
    cursor: pointer;
}
.dots-container {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: clamp(5px, 0.7vw, 10px);
}

.dot {
    width: clamp(14px, 1.4vw, 20px);
    aspect-ratio: 1;
    flex-shrink: 0;
    border-radius: 50%;
    background-color: #c3af9f;
}

.dot.current {
    outline: 2px solid rgb(54, 53, 53);
}
.dot.correct {
    background-color: green;
}

.dot.incorrect {
    background-color: red;
}

@media (max-width: 600px) {

    .title {
        font-size: clamp(2rem, 10vw, 3rem);
    }
    .answer {
        font-size: x-large;
    }

    .answer-explanation {
        font-size: small;
    }
    
    .answer-text {
        width: 100%;
    }
}
</style>