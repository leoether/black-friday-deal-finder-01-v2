// PriceHunt board logic: hash routing (#/ board, #/deal/<id> detail), live
// search, and filters by category, store, discount and verdict. Everything
// runs from the files in app/ - no network requests at runtime.

import { deals } from "./data.js";
import { boardView, dealView, notFoundView } from "./views.js";
import { discountPct, dealScore, saving } from "./format.js";

const app = document.getElementById("app");
const stamp = document.getElementById("checked-stamp");

const state = { query: "", category: "", store: "", minDiscount: "", verdict: "", sort: "score", onlyReal: false };

const categories = [...new Set(deals.map((d) => d.category))].sort();
const stores = [...new Set(deals.map((d) => d.store))].sort();

if (stamp && deals.length) {
  const latest = deals.map((d) => d.checked).sort().at(-1);
  const day = new Date(latest).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
  stamp.textContent = `${deals.length} deals on the board - every price checked ${day}`;
}

function matches(deal) {
  const q = state.query.trim().toLowerCase();
  if (q && !`${deal.title} ${deal.store} ${deal.category}`.toLowerCase().includes(q)) return false;
  if (state.category && deal.category !== state.category) return false;
  if (state.store && deal.store !== state.store) return false;
  if (state.minDiscount && discountPct(deal) < Number(state.minDiscount)) return false;
  if (state.verdict && deal.verdict !== state.verdict) return false;
  if (state.onlyReal && (deal.verdict === "routine" || deal.verdict === "inflated")) return false;
  return true;
}

function sortDeals(list) {
  const by = {
    score: (a, b) => dealScore(b) - dealScore(a),
    discount: (a, b) => discountPct(b) - discountPct(a),
    priceAsc: (a, b) => a.price - b.price,
    priceDesc: (a, b) => b.price - a.price,
    saving: (a, b) => saving(b) - saving(a),
    checked: (a, b) => b.checked.localeCompare(a.checked),
  }[state.sort];
  return [...list].sort(by);
}

function renderBoard() {
  const shown = sortDeals(deals.filter(matches));
  app.innerHTML = boardView(state, shown, deals, categories, stores);
  wireFilters();
}

function wireFilters() {
  const on = (id, ev, fn) => { const el = document.getElementById(id); if (el) el.addEventListener(ev, fn); };
  on("f-search", "input", (e) => { state.query = e.target.value; renderBoardKeepFocus(); });
  on("f-category", "change", (e) => { state.category = e.target.value; renderBoard(); });
  on("f-store", "change", (e) => { state.store = e.target.value; renderBoard(); });
  on("f-discount", "change", (e) => { state.minDiscount = e.target.value; renderBoard(); });
  on("f-verdict-filter", "change", (e) => { state.verdict = e.target.value; renderBoard(); });
  on("f-sort", "change", (e) => { state.sort = e.target.value; renderBoard(); });
  on("f-verdict", "change", (e) => { state.onlyReal = e.target.checked; renderBoard(); });
}

// Re-render on each keystroke without losing the caret in the search box.
function renderBoardKeepFocus() {
  const wasFocused = document.activeElement && document.activeElement.id === "f-search";
  const pos = wasFocused ? document.activeElement.selectionStart : 0;
  renderBoard();
  if (wasFocused) {
    const search = document.getElementById("f-search");
    search.focus();
    search.setSelectionRange(pos, pos);
  }
}

function route() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    const deal = deals.find((d) => d.id === decodeURIComponent(m[1]));
    app.innerHTML = deal ? dealView(deal, deals) : notFoundView();
    window.scrollTo(0, 0);
  } else {
    renderBoard();
  }
}

window.addEventListener("hashchange", route);
route();
