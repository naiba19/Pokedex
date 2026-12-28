function createTypeBadges(types) {
    return types
        .map((type) => `<span class="pokemon-type">${type.type.name}</span>`)
        .join("");
}

function createPokemonCard(pokemon) {
    return `
        <li>
           <button class="pokemon-card type-${pokemon.types[0].type.name}" data-id="card" data-pokemon-id="${pokemon.id}" type="button" aria-label="Open ${pokemon.name} details">
                <img data-id="card-image"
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
