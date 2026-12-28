# Pokédex

A responsive Pokédex web app built with plain HTML, CSS and JavaScript. It loads its data from the [PokéAPI](https://pokeapi.co/) and shows types, base stats and full evolution trees.

**[Open the live demo](https://naiba19.github.io/Pokedex/)**

![Pokémon list with cards colored by type](./assets/screenshots/pokemon-list.webp)

## Features

- **Pokémon list:** cards with artwork, name and types, colored by the main type
- **Load more:** 20 Pokémon at a time, with a loading screen
- **Search:** finds any Pokémon by name, starting at 3 letters
- **Detail view:** artwork, ID, types and all six base stats as bars
- **Evolution tree:** images for every stage, including branches such as Eevee's
- **Navigation:** switch Pokémon with the on-screen arrows or the arrow keys
- **Responsive:** works from 320px wide up to large desktop screens

| Detail view | Mobile |
| --- | --- |
| <img src="./assets/screenshots/pokemon-details.webp" alt="Detail view of Eevee with stats and evolution tree" width="560"> | <img src="./assets/screenshots/mobile-view.webp" alt="Detail view of Charizard on a phone" width="220"> |

## Built with

- HTML5, including the native `<dialog>` element
- CSS3 with Grid, Flexbox and custom properties
- JavaScript (ES6+) with `fetch` and `async`/`await`
- [PokéAPI](https://pokeapi.co/)

There are no frameworks, dependencies or build steps.

## Technical highlights

- **Caching:** Pokémon details and evolution chains are kept in memory, so they are not requested again.
- **Lazy loading:** evolution data is only requested when a Pokémon is opened, and the full name list only on the first search.
- **Late responses:** if you switch Pokémon quickly, an older response cannot overwrite the current view.
- **Error handling:** failed requests show a message and can be tried again.
- **Accessibility:** semantic lists and buttons, ARIA labels, keyboard navigation and support for reduced motion.

## What I learned

When I switched Pokémon quickly, an older response could overwrite the newer one. I learned to check whether a response still belongs to the Pokémon on screen.

## Run locally

```bash
git clone https://github.com/naiba19/Pokedex.git
cd Pokedex
python -m http.server
```

Then open <http://localhost:8000>. You can also open `index.html` directly in a browser.

## Project structure

```text
index.html     Page structure and dialog
style.css      Layout, type colors and responsive styles
script.js      API requests, caching, search and navigation
template.js    HTML templates for cards, stats and evolutions
assets/        Logo, favicon and screenshots
```

## Credits

Data and images come from [PokéAPI](https://pokeapi.co/). Pokémon and Pokémon character names are trademarks of Nintendo. This is a non-commercial learning project.
