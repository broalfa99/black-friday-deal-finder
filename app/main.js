// DealSleuth controller: hash routing, live search, category chips, store /
// discount / sort filters, and the board stats. No network: everything the
// page shows comes from data.js, and the page is fully usable with
// JavaScript's fetch-free, static-file load.
//
//   #/            the board: search, filters, every deal
//   #/deal/<id>   one deal, with its verdict and facts
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { deals, boardStats } from "./data.js";
import { percentOff, saved } from "./verdict.js";
import { dealRows, statsBar, listPage, dealPage, missingPage, methodSection } from "./views.js";

const app = document.getElementById("app");
const stats = boardStats(deals);
const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

// Current filter state. The category starts on "All"; the URL keeps the
// search query so a filtered board can be shared and re-opened.
const state = {
  q: "",
  category: "All",
  store: "All stores",
  minDisc: 0,
  sort: "biggest",
};

function applyFilters() {
  const q = state.q.trim().toLowerCase();
  let shown = deals.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (percentOff(d) < state.minDisc) return false;
    if (q !== "" && !`${d.title} ${d.store} ${d.category}`.toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    biggest: (a, b) => percentOff(b) - percentOff(a),
    saving: (a, b) => saved(b) - saved(a),
    lowest: (a, b) => a.price - b.price,
    az: (a, b) => a.title.localeCompare(b.title),
  };
  shown = [...shown].sort(by[state.sort] || by.biggest);
  return shown;
}

function renderResults() {
  const shown = applyFilters();
  const results = document.getElementById("results");
  const count = document.getElementById("count");
  if (results) results.innerHTML = dealRows(shown);
  if (count) count.textContent = `Showing ${shown.length} of ${deals.length} deals`;
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset.category === state.category));
  });
}

function renderList() {
  document.title = "DealSleuth — Real Black Friday deals, checked today";
  app.innerHTML =
    statsBar(stats) +
    listPage({ shown: applyFilters(), total: deals.length, categories, stores }) +
    methodSection();
  const search = document.getElementById("q");
  search.value = state.q;
  search.addEventListener("input", () => {
    state.q = search.value;
    renderResults();
  });
  document.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.category;
      renderResults();
    });
  });
  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    renderResults();
  });
  document.getElementById("mindisc").addEventListener("change", (e) => {
    state.minDisc = Number(e.target.value);
    renderResults();
  });
  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    renderResults();
  });
  renderResults();
}

// The reset button lives inside #results, which renderResults rewrites, so
// its listener is delegated on #app once — never re-attached per render.
app.addEventListener("click", (e) => {
  if (e.target.matches("[data-action='reset']")) {
    state.q = "";
    state.category = "All";
    state.store = "All stores";
    state.minDisc = 0;
    state.sort = "biggest";
    renderList();
  }
});

function renderDeal(id) {
  const found = deals.find((d) => d.id === decodeURIComponent(id));
  if (!found) {
    document.title = "Deal not found | DealSleuth";
    app.innerHTML = missingPage();
    return;
  }
  document.title = `${found.title} | DealSleuth`;
  app.innerHTML =
    statsBar(stats) +
    dealPage(found, deals.filter((d) => d.store === found.store)) +
    methodSection();
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) renderDeal(match[1]);
  else renderList();
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
