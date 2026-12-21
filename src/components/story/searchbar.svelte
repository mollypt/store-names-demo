
<script>
    let { names = [], onSelect = () => {} } = $props();

    let query = $state("");
    let filteredNames = $derived(
        query.trim()
            ? names.filter(entry =>
                entry.name.toLowerCase().includes(query.trim().toLowerCase())
            ).slice(0, 10)
            : []
    );

    function selectName(name) { 
        onSelect(name); 
        query = "";
    }
</script>

<div class="search-wrapper">
    <div class="search-input-container">
        <span class="search-icon">⌕</span>

        <input type="text" bind:value={query}
            placeholder="Search for a name"
            aria-label="Search names"
        />

        {#if query}
            <button class="clear" onclick={() => query = ""} aria-label="Clear search">×</button>
        {/if}
    </div>

    {#if query.trim()}
        <div class="search-results">
            {#if filteredNames.length > 0}
                {#each filteredNames as entry (entry.name)}
                    <button class="search-result" onclick={() => selectName(entry.name)}>
                        <span>{entry.name}</span>
                        <span class="result-count">
                            {Number(entry.count)?.toLocaleString() ?? ""}
                        </span>
                    </button>
                {/each}
            {:else}
                <div class="no-results">No names found.</div>
            {/if}
        </div>
    {/if}
</div>

<style>

.search-wrapper {
    position: relative;
    width: 100%;
    max-width: 500px;
    font-family: "Carnaby Street Clean", var(--font-sans);
    letter-spacing: 0.02em;
    font-weight: 400;
    color: black;
}

.search-input-container {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    box-sizing: border-box;
    padding: 10px 14px;
    background: white;
    border: 3px solid black;
    border-radius: 6px;
}

.search-icon {
    flex-shrink: 0;
    font-size: 1.5rem;
    color: #777;
    line-height: 1;
}

input {
    flex: 1;
    min-width: 0;
    border: none;
    outline: none;
    background: transparent;
    font-family: inherit;
    font-size: 1.125rem;
    font-weight: inherit;
    letter-spacing: inherit;
    color: black;
}

input::placeholder {
    color: #888;
    opacity: 1;
}

.clear {
    flex-shrink: 0;
    padding: 0;
    border: none;
    background: none;
    font-family: inherit;
    font-size: 1.375rem;
    font-weight: inherit;
    line-height: 1;
    cursor: pointer;
    color: #777;
}

.search-results {
    position: absolute;
    top: 100%;
    left: 0;
    width: 100%;
    max-height: 300px;
    overflow-y: auto;
    box-sizing: border-box;
    background: white;
    border: 1px solid #ccc;
    border-top: none;
    z-index: 100;
    letter-spacing: inherit;
}

.search-result {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    width: 100%;
    padding: 10px 14px;
    border: none;
    background: white;
    text-align: left;
    font-family: inherit;
    font-size: 1.125rem;
    font-weight: inherit;
    letter-spacing: inherit;
    cursor: pointer;
    color: black;
}

.search-result:hover {
    background: #f5eee8;
}

.result-count {
    flex-shrink: 0;
    font-size: 0.875rem;
    color: #888;
}

.no-results {
    padding: 12px 14px;
    font-family: inherit;
    font-size: 1rem;
    font-weight: inherit;
    letter-spacing: inherit;
    color: #888;
}

.search-wrapper span {
    text-transform: capitalize;
}

</style>
