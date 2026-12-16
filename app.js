const alphabet = ["#", ..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const titleCollator = new Intl.Collator("es", { sensitivity: "base", numeric: true });
const accountFilters = document.querySelector("#account-filters");
const alphabetFilter = document.querySelector("#alphabet");
const searchInput = document.querySelector("#search-input");
const gameList = document.querySelector("#game-list");
const resultsCount = document.querySelector("#results-count");
const activeFilterLabel = document.querySelector("#active-filter-label");
const emptyState = document.querySelector("#empty-state");

let activeAccount = "Todas";
let activeLetter = "";

function normalize(value) {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("es");
}

function getInitial(name) {
  const firstLetter = name.replace(/^[^\p{L}\p{N}]*/u, "").charAt(0);
  return /\p{N}/u.test(firstLetter) ? "#" : firstLetter.toLocaleUpperCase("es");
}

function getOriginalTitle(name) {
  const match = name.match(/^(.*),\s*(El|La|Los|Las|Un|Una|The|A|An|Le|Les|Une|Des|Der|Die|Das)$/iu);
  return match ? `${match[2]} ${match[1]}` : name;
}

function getVisibleGames() {
  const query = normalize(searchInput.value.trim());

  return window.GAME_CATALOG.flatMap((account) =>
    account.games
      .filter((game) => activeAccount === "Todas" || account.name === activeAccount)
      .filter((game) => !activeLetter || getInitial(game.name) === activeLetter)
      .filter((game) => !query || normalize(game.name).includes(query) || normalize(getOriginalTitle(game.name)).includes(query))
      .map((game) => ({ ...game, account: account.name })),
  ).sort((first, second) => titleCollator.compare(first.name, second.name));
}

function renderAccounts() {
  const total = window.GAME_CATALOG.reduce((sum, account) => sum + account.games.length, 0);
  const filters = [
    { name: "Todas", label: "Todas", count: total },
    ...window.GAME_CATALOG.map((account) => ({
      name: account.name,
      label: account.name,
      count: account.games.length,
    })),
  ];

  accountFilters.replaceChildren(
    ...filters.map((filter) => {
      const button = document.createElement("button");
      button.className = "account-chip";
      button.type = "button";
      button.setAttribute("aria-label", `${filter.label}: ${filter.count} juegos`);
      button.setAttribute("aria-pressed", String(filter.name === activeAccount));

      const label = document.createElement("span");
      label.textContent = filter.label;
      const count = document.createElement("span");
      count.className = "account-count";
      count.textContent = filter.count;
      button.append(label, count);

      button.addEventListener("click", () => {
        activeAccount = filter.name;
        render();
      });
      return button;
    }),
  );
}

function renderAlphabet() {
  const availableLetters = new Set(
    window.GAME_CATALOG
      .filter((account) => activeAccount === "Todas" || account.name === activeAccount)
      .flatMap((account) => account.games.map((game) => getInitial(game.name))),
  );

  alphabetFilter.replaceChildren(
    ...alphabet.map((letter) => {
      const button = document.createElement("button");
      button.className = "letter-button";
      button.type = "button";
      button.textContent = letter;
      button.setAttribute("aria-label", letter === "#" ? "Números" : `Letra ${letter}`);
      button.setAttribute("aria-pressed", String(activeLetter === letter));
      button.disabled = !availableLetters.has(letter) && activeLetter !== letter;
      button.addEventListener("click", () => {
        activeLetter = activeLetter === letter ? "" : letter;
        render();
      });
      return button;
    }),
  );
}

function renderGames(games) {
  const fragment = document.createDocumentFragment();

  for (const game of games) {
    const card = document.createElement(game.bggId ? "a" : "article");
    card.className = "game-card";
    if (game.bggId) {
      card.href = `https://boardgamegeek.com/boardgame/${game.bggId}`;
      card.target = "_blank";
      card.rel = "noopener noreferrer";
    }

    const icon = document.createElement("span");
    icon.className = "game-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = game.icon;

    const text = document.createElement("div");
    const name = document.createElement("span");
    name.className = "game-name";
    name.textContent = game.name;

    const account = document.createElement("span");
    account.className = "game-account";
    account.textContent = game.account === "Google Chrome" ? "Chrome" : game.account;
    account.hidden = activeAccount !== "Todas";

    text.append(name, account);
    card.append(icon, text);
    fragment.append(card);
  }

  gameList.replaceChildren(fragment);
  resultsCount.textContent = `${games.length} ${games.length === 1 ? "juego" : "juegos"}`;
  emptyState.hidden = games.length > 0;
}

function render() {
  renderAccounts();
  renderAlphabet();
  const games = getVisibleGames();
  renderGames(games);
  activeFilterLabel.textContent = activeLetter || "Todas";
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("games-theme", theme);
  const isDark = theme === "dark";
  document.querySelector("#theme-toggle").setAttribute(
    "aria-label",
    isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro",
  );
  document.querySelector(".theme-label").textContent = isDark ? "Modo claro" : "Modo oscuro";
  document.querySelector(".theme-icon").textContent = isDark ? "☀" : "☾";
}

document.querySelector("#total-count").textContent = window.GAME_CATALOG
  .reduce((total, account) => total + account.games.length, 0);
document.querySelector("#account-count").textContent = window.GAME_CATALOG.length;
document.querySelector("#generated-date").textContent =
  `Página generada el ${new Intl.DateTimeFormat("es-ES", { dateStyle: "full" }).format(new Date())}`;

searchInput.addEventListener("input", render);
document.querySelector("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  activeAccount = "Todas";
  activeLetter = "";
  render();
  searchInput.focus();
});
document.querySelector("#theme-toggle").addEventListener("click", () => {
  const currentTheme = document.documentElement.dataset.theme;
  setTheme(currentTheme === "dark" ? "light" : "dark");
});
document.querySelector("#back-to-top").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
window.addEventListener("scroll", () => {
  document.querySelector("#back-to-top").classList.toggle("is-visible", window.scrollY > 420);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "/" && document.activeElement !== searchInput) {
    event.preventDefault();
    searchInput.focus();
  }
  if (event.key === "Escape" && document.activeElement === searchInput) {
    searchInput.value = "";
    render();
    searchInput.blur();
  }
});

setTheme(localStorage.getItem("games-theme") || "dark");
render();
