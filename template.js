function createTypeBadges(types) {
    return types
        .map((type) => `<span class="pokemon-type">${type.type.name}</span>`)
        .join("");
}

function createPokemonCard(pokemon) {
    return `
        <li>
           <button class="pokemon-card type-${pokemon.types[0].type.name}" data-id="card" data-pokemon-id="${pokemon.id}" type="button" aria-label="Open ${pokemon.name} details">
                <img data-id="card-image" loading="lazy"
                    src="${pokemon.sprites.other["official-artwork"].front_default}"
                    alt="${pokemon.name}">
                <span class="pokemon-name">${pokemon.name}</span>
                <span class="pokemon-types">${createTypeBadges(pokemon.types)}</span>
            </button>
        </li>
    `;
}

function createStatRow(stat) {
    const value = stat.base_stat;
    const width = (value / MAX_BASE_STAT) * 100;

    return `
        <li class="stat-row">
            <span class="stat-label">${STAT_LABELS[stat.stat.name]}</span>
            <span class="stat-value">${value}</span>
            <span class="stat-bar" aria-hidden="true">
                <span class="stat-fill ${getStatLevel(value)}" style="width: ${width}%"></span>
            </span>
        </li>
    `;
}

function createEvolutionTree(chain, currentName) {
    return `<ul class="evolution-tree">${createEvolutionBranch(chain, currentName)}</ul>`;
}

function createEvolutionBranch(chain, currentName) {
    return `
        <li class="evolution-branch">
            ${createEvolutionItem(chain.species, currentName)}
            ${createNextEvolutions(chain.evolves_to, currentName)}
        </li>
    `;
}

function createNextEvolutions(evolutions, currentName) {
    if (evolutions.length === 0) return "";

    const layout = evolutions.length > 3 ? "evolution-grid" : "";
    const branches = evolutions
        .map((evolution) => createEvolutionBranch(evolution, currentName))
        .join("");

    return `
        <span class="evolution-arrow" aria-hidden="true">→</span>
        <ul class="evolution-options ${layout}">${branches}</ul>
    `;
}

function createEvolutionItem(species, currentName) {
    const isCurrent = species.name === currentName;

    return `
        <span class="evolution-item" ${isCurrent ? 'aria-current="true"' : ""}>
            <img src="${ARTWORK_URL}/${getIdFromUrl(species.url)}.png" alt="">
            <span>${species.name}</span>
        </span>
    `;
}

function createNotFoundMessage() {
    return `<p class="not-found" data-id="not-found" role="alert">No match found.</p>`;
}
