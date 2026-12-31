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
{ "icon": "🎲", "name": "Game title", "bggId": "123456" }
```

`icon` is the emoji displayed on the card. `name` is the game title without the emoji; the page uses it for display, search, and filtering. `bggId` is the BoardGameGeek game ID from its URL (the number after `/boardgame/`). Include it as a string to link the card directly to that game on BoardGameGeek. If a game has no BGG page, omit `bggId` and its card will not be linked.

To keep titles alphabetized by their main words, move any leading article to the end after a comma, such as `"The Loop"` → `"Loop, The"`. Search still matches the original title with its article at the beginning, and results are sorted alphabetically by the displayed title.

## Theme and footer date

The page opens in dark mode. Use the Light/Dark selector in the header to change themes; the selected preference is saved in the browser.

The footer displays “Page generated on” followed by the full date in Spanish. The date is calculated when the page loads, so it updates automatically on future visits.
