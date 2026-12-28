const API_URL = "https://pokeapi.co/api/v2/pokemon";
const SPECIES_API_URL = "https://pokeapi.co/api/v2/pokemon-species";
const ARTWORK_URL = "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork";
// Embedded as a data URL, so the placeholder also works without a connection.
const PLACEHOLDER_IMAGE = "data:image/svg+xml," + encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <g fill="#f8fafc" stroke="#111827" stroke-width="5" opacity="0.6">
            <circle cx="50" cy="50" r="32"/>
            <path d="M18 50a32 32 0 0 1 64 0z" fill="#b3361a"/>
            <circle cx="50" cy="50" r="9"/>
        </g>
    </svg>
`);
const POKEMON_LIMIT = 20;
const MIN_SEARCH_LENGTH = 3;
const FIRST_FORM_ID = 10001;
const MAX_BASE_STAT = 255;
const STAT_LABELS = {
    "hp": "HP",
    "attack": "Attack",
    "defense": "Defense",
    "special-attack": "Sp. Atk",
    "special-defense": "Sp. Def",
    "speed": "Speed"
};

let offset = 0;
let pokemonDetailsData = [];
let displayedPokemonData = [];
let pokemonCache = {};
let pokemonNameList = [];
let evolutionCache = {};
let isLoading = false;
let isSearchActive = false;

const pokemonList = document.querySelector(".pokemon-list");
const loadMoreButton = document.querySelector('[data-id="load-more-button"]');
const dialog = document.querySelector('[data-id="dialog"]');
const pokemonCards = document.querySelector(".pokemon-list");
const searchForm = document.querySelector(".search-form");
const searchInput = document.querySelector('[data-id="search-input"]');
const searchHint = document.querySelector(".search-hint");
const notFound = document.querySelector('[data-id="not-found"]');
const loadError = document.querySelector(".load-error");
const loading = document.querySelector('[data-id="loading"]');

async function init() {
    setEventListener();
    await loadPokemon();
}

function setLoadingState(loadingState) {
    isLoading = loadingState;
    loading.hidden = !loadingState;
    loadMoreButton.disabled = loadingState;
    if (loadingState) clearMessages();
}

function clearMessages() {
    loadError.textContent = "";
    searchHint.textContent = "";
}

async function fetchJson(url) {
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}: ${url}`);
    }

    return response.json();
}

async function fetchPokemonData() {
    return fetchJson(`${API_URL}?limit=${POKEMON_LIMIT}&offset=${offset}`);
}

async function loadPokemon() {
    if (isLoading) return;
    setLoadingState(true);
    try {
        const data = await fetchPokemonData();
        await renderPokemon(data.results);
        offset += POKEMON_LIMIT;
    } catch (error) {
        console.error("Failed to load Pokémon:", error);
        loadError.textContent = "Could not load Pokémon. Please try again.";
    } finally {
        setLoadingState(false);
    }
}

async function renderPokemon(pokemonArray) {
    const pokemonDetails = await getPokemonDetails(pokemonArray);
    pokemonDetailsData = [...pokemonDetailsData, ...pokemonDetails];
    displayedPokemonData = [...pokemonDetailsData];
    renderPokemonCards(pokemonDetails);
}

async function getPokemonDetails(pokemonArray) {
    return Promise.all(
        pokemonArray.map(async (pokemon) => {
            if (pokemonCache[pokemon.name]) {
                return pokemonCache[pokemon.name];
            }

            const data = await fetchJson(pokemon.url);
            pokemonCache[pokemon.name] = data;
            return data;
        })
    );
}

async function searchPokemon() {
    if (isLoading) return;

    const searchTerm = searchInput.value.trim().toLowerCase().replace(/\s+/g, "-");
    clearMessages();

    if (searchTerm.length >= MIN_SEARCH_LENGTH) {
        await showMatchingPokemon(searchTerm);
        return;
    }

    resetPokemonSearch();
    if (searchTerm) searchHint.textContent = "Please enter at least 3 letters.";
}

async function showMatchingPokemon(searchTerm) {
    setLoadingState(true);

    try {
        const matches = await findPokemonByName(searchTerm);
        displaySearchResults(await getPokemonDetails(matches));
    } catch (error) {
        console.error("Search failed:", error);
        searchHint.textContent = "Search failed. Please try again.";
    } finally {
        setLoadingState(false);
    }
}

function resetPokemonSearch() {
    isSearchActive = false;
    displayedPokemonData = [...pokemonDetailsData];

    renderAllPokemonCards();
    loadMoreButton.textContent = "Load More";
    notFound.hidden = true;
}

async function findPokemonByName(searchTerm) {
    const nameList = await loadPokemonNameList();

    return nameList.filter((pokemon) => pokemon.name.includes(searchTerm));
}

async function loadPokemonNameList() {
    if (pokemonNameList.length === 0) {
        const data = await fetchJson(`${API_URL}?limit=100000`);

        // Special forms (e.g. Mega evolutions) have IDs from 10001 upwards.
        pokemonNameList = data.results.filter(
            (pokemon) => getIdFromUrl(pokemon.url) < FIRST_FORM_ID
        );
    }

    return pokemonNameList;
}

function displaySearchResults(pokemon) {
    isSearchActive = true;
    displayedPokemonData = pokemon;

    pokemonList.innerHTML = pokemon.map(createPokemonCard).join("");
    notFound.hidden = pokemon.length !== 0;
    loadMoreButton.textContent = "Back";
}

function renderAllPokemonCards() {
    pokemonList.innerHTML = pokemonDetailsData.map(createPokemonCard).join("");
}

function renderPokemonCards(pokemonDetails) {
    pokemonList.innerHTML += pokemonDetails.map(createPokemonCard).join("");
}

async function loadEvolutionChain(pokemon) {
    if (evolutionCache[pokemon.id]) {
        return evolutionCache[pokemon.id];
    }

    const speciesData = await fetchJson(`${SPECIES_API_URL}/${pokemon.id}`);
    const evolutionData = await fetchJson(speciesData.evolution_chain.url);
    evolutionCache[pokemon.id] = evolutionData;
    return evolutionData;
}

function getIdFromUrl(url) {
    return Number(url.split("/").at(-2));
}

function updateNavigationButtons(currentIndex) {
    const prevButton = document.querySelector('[data-id="prev-button"]');
    const nextButton = document.querySelector('[data-id="next-button"]');
    const focusedElement = document.activeElement;

    prevButton.disabled = currentIndex <= 0;
    nextButton.disabled = currentIndex >= displayedPokemonData.length - 1;

    // A disabled button loses the focus, so move it to the other one.
    if (focusedElement === prevButton && prevButton.disabled) nextButton.focus();
    if (focusedElement === nextButton && nextButton.disabled) prevButton.focus();
}

async function openPokemonDialog(pokemon) {
    displayPokemonDetails(pokemon);
    updatePokemonDialogNavigation(pokemon);
    showPokemonDialog();
    await displayPokemonEvolution(pokemon);
}

function displayPokemonDetails(pokemon) {
    dialog.className = `type-${pokemon.types[0].type.name}`;
    document.querySelector(".dialog-id").textContent =
        `#${String(pokemon.id).padStart(3, "0")}`;
    document.querySelector(".dialog-name").textContent = pokemon.name;
    document.querySelector(".dialog-types").innerHTML =
        createTypeBadges(pokemon.types);
    document.querySelector(".pokemon-stats").innerHTML =
        pokemon.stats.map(createStatRow).join("");

    displayPokemonImage(pokemon);
}

function displayPokemonImage(pokemon) {
    const dialogImage = document.querySelector('[data-id="dialog-image"]');
    const artwork = pokemon.sprites.other["official-artwork"].front_default;

    dialogImage.src = artwork || pokemon.sprites.front_default;
    dialogImage.alt = pokemon.name;
    dialogImage.dataset.pokemonId = pokemon.id;
}

function getStatLevel(value) {
    if (value < 50) return "stat-low";
    if (value < 90) return "stat-medium";
    return "stat-high";
}

async function displayPokemonEvolution(pokemon) {
    showEvolution(pokemon, "<p>Loading evolution...</p>");

    try {
        const { chain } = await loadEvolutionChain(pokemon);
        const html = chain.evolves_to.length > 0
            ? createEvolutionTree(chain, pokemon.species.name)
            : "<p>This Pokémon does not evolve.</p>";
        showEvolution(pokemon, html);
    } catch (error) {
        console.error("Failed to load evolution:", error);
        showEvolution(pokemon, "<p>Evolution could not be loaded.</p>");
    }
}

function showEvolution(pokemon, html) {
    const dialogImage = document.querySelector('[data-id="dialog-image"]');

    // Ignore late responses for a Pokémon that is no longer shown.
    if (Number(dialogImage.dataset.pokemonId) !== pokemon.id) return;

    document.querySelector('[data-id="evolution-chain"]').innerHTML = html;
}

function updatePokemonDialogNavigation(pokemon) {
    const currentIndex = displayedPokemonData.findIndex(
        (item) => item.id === pokemon.id
    );

    updateNavigationButtons(currentIndex);
}

function showPokemonDialog() {
    if (!dialog.open) {
        dialog.showModal();
    }

    document.body.style.overflow = "hidden";
}

function showNextPokemon() {
    const currentId = Number(
        document.querySelector('[data-id="dialog-image"]').dataset.pokemonId
    );

    const currentIndex = displayedPokemonData.findIndex(
        (pokemon) => pokemon.id === currentId
    );

    const nextPokemon = displayedPokemonData[currentIndex + 1];

    if (nextPokemon) {
        openPokemonDialog(nextPokemon);
    }
}

function showPreviousPokemon() {
    const currentId = Number(
        document.querySelector('[data-id="dialog-image"]').dataset.pokemonId
    );

    const currentIndex = displayedPokemonData.findIndex(
        (pokemon) => pokemon.id === currentId
    );
    const previousPokemon = displayedPokemonData[currentIndex - 1];

    if (previousPokemon) {
        openPokemonDialog(previousPokemon);
    }
}

function setEventListener() {
    setSearchEventListeners();
    setLoadMoreEventListeners();
    setPokemonCardEventListeners();
    setNavigationEventListeners();
    setDialogEventListeners();
    setImageErrorListener();
}

function setImageErrorListener() {
    // Error events do not bubble, so they are caught in the capture phase.
    document.addEventListener("error", showPlaceholderImage, true);
}

function showPlaceholderImage(event) {
    const image = event.target;

    if (!image.matches("main img, dialog img")) return;
    if (image.src !== PLACEHOLDER_IMAGE) image.src = PLACEHOLDER_IMAGE;
}

function setSearchEventListeners() {
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        searchPokemon();
    });
}

function setLoadMoreEventListeners() {
    loadMoreButton.addEventListener("click", () => {
        if (isSearchActive) {
            searchInput.value = "";
            searchPokemon();
            return;
        }

        loadMorePokemon();
    });
}

async function loadMorePokemon() {
    const firstNewIndex = pokemonDetailsData.length;
    await loadPokemon();

    const firstNewCard = document.querySelectorAll('[data-id="card"]')[firstNewIndex];
    (firstNewCard || loadMoreButton).focus();
}

function setPokemonCardEventListeners() {
    pokemonCards.addEventListener("click", (event) => {
        const card = event.target.closest('[data-id="card"]');

        if (!card) return;

        const pokemonId = Number(card.dataset.pokemonId);
        const pokemon = displayedPokemonData.find(
            (item) => item.id === pokemonId
        );

        if (pokemon) openPokemonDialog(pokemon);
    });
}

function setNavigationEventListeners() {
    document.querySelector('[data-id="next-button"]')
        .addEventListener("click", showNextPokemon);

    document.querySelector('[data-id="prev-button"]')
        .addEventListener("click", showPreviousPokemon);

    document.addEventListener("keydown", handleDialogKeyboardNavigation);
}

function handleDialogKeyboardNavigation(event) {
    if (!dialog.open) return;

    if (event.key === "ArrowRight") showNextPokemon();
    if (event.key === "ArrowLeft") showPreviousPokemon();
}

function setDialogEventListeners() {
    document.querySelector('[data-id="close-dialog-button"]')
        .addEventListener("click", closePokemonDialog);

    dialog.addEventListener("click", handleDialogBackdropClick);
    dialog.addEventListener("close", resetBodyScroll);
}

function handleDialogBackdropClick(event) {
    if (event.target === dialog) {
        dialog.close();
    }
}

function closePokemonDialog() {
    dialog.close();
}

function resetBodyScroll() {
    document.body.style.overflow = "";
}
