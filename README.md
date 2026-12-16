# Juegos en Notebook

Static game catalog with search, alphabetical filters, and account selection. No dependencies are required: open `index.html` in a browser or serve this folder with any static web server.

## Files

- `index.html`: page structure.
- `styles.css`: styles and responsive layouts.
- `app.js`: search, filters, theme selector, and footer date.
- `games.js`: catalog data displayed on the page.
- `favicon.svg`: browser tab icon.

The page and account filters calculate their game totals directly from `games.js` when loaded.

## Adding a game

Edit `games.js` and add an object to the `games` array for the relevant account:

```js
{ "icon": "🎲", "name": "Game title" }
```

`icon` is the emoji displayed on the card. `name` is the game title without the emoji; the page uses it for display, search, and filtering. To keep titles alphabetized by their main words, move any leading article to the end after a comma, such as `"The Loop"` → `"Loop, The"`. Search still matches the original title with its article at the beginning, and results are sorted alphabetically by the displayed title.

When a matching item is present in `collection.xml`, the game record also has a `bggId`. Its card links directly to that BoardGameGeek page and opens it in a new tab.

## BoardGameGeek collection data

Download the collection XML using this URL and save it in the project root as `collection.xml`. Replace `lorem-ipsum` with the corresponding BoardGameGeek username:

`https://boardgamegeek.com/xmlapi2/collection?username=lorem-ipsum&subtype=boardgame&excludesubtype=boardgameexpansion&stats=1&own=1`

## Theme and footer date

The page opens in dark mode, and the selected theme preference is saved in the browser.

The footer displays “Page generated on” followed by the full date in Spanish. The date is calculated when the page loads, so it updates automatically on future visits.
