// Rendering for PriceHunt: pure functions from deal data to HTML strings.
// The board, the top-deals strip, the filter bar, deal cards with cross-store
// comparisons, and the per-deal detail page. No network, no framework.

import { money, priceLabel, wasLabel, discountPct, saving, dealScore, checkedLabel, esc } from "./format.js";

export const VERDICTS = {
  "true-low": { label: "True low", hint: "Lowest or near-lowest price seen for this item" },
  "strong": { label: "Strong deal", hint: "A deep, genuine cut from the usual price" },
  "routine": { label: "Routine sale", hint: "A normal sale price, seen outside Black Friday too" },
  "inflated": { label: "Check the math", hint: "The usual price looks padded, so the cut reads bigger than it is" },
};

export function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${esc(deal.verdict)}" title="${esc(v.hint)}">${esc(v.label)}</span>`;
}

// Other listings of the same product on the board, cheapest first.
export function alsoAt(deal, allDeals) {
  if (!deal.group) return [];
  return allDeals
    .filter((d) => d.group === deal.group && d.id !== deal.id)
    .sort((a, b) => a.price - b.price);
}

export function compareLine(deal, allDeals) {
  const others = alsoAt(deal, allDeals);
  if (!others.length) return "";
  const parts = others.map((o) =>
    `<a href="#/deal/${esc(o.id)}">${esc(o.store)} ${priceLabel(o)}</a>`).join(", ");
  return `<p class="compare">Also on this board: ${parts}</p>`;
}

export function dealCard(deal, allDeals) {
  const pct = discountPct(deal);
  return `<article class="card" data-id="${esc(deal.id)}">
    <div class="card-top">
      <span class="pct">-${pct}%</span>
      ${verdictBadge(deal)}
      <span class="score" title="Deal score: discount size adjusted for verdict evidence">Score ${dealScore(deal)}</span>
    </div>
    <h3 class="card-title"><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
    <p class="card-meta">${esc(deal.store)} &middot; ${esc(deal.category)} &middot; ${esc(deal.region)}</p>
    <p class="price-row"><span class="price">${priceLabel(deal)}</span> <span class="was">was ${wasLabel(deal)}</span> <span class="save">save ${money(saving(deal))}</span></p>
    <p class="card-note">${esc(deal.note)}</p>
    ${compareLine(deal, allDeals)}
    <p class="card-foot"><a class="store-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)}</a> <span class="checked">${checkedLabel(deal.checked)}</span></p>
  </article>`;
}

export function statsStrip(deals) {
  const stores = new Set(deals.map((d) => d.store)).size;
  const cats = new Set(deals.map((d) => d.category)).size;
  const avg = Math.round(deals.reduce((s, d) => s + discountPct(d), 0) / deals.length);
  const best = deals.reduce((a, b) => (saving(b) > saving(a) ? b : a));
  const trueLows = deals.filter((d) => d.verdict === "true-low").length;
  return `<section class="stats" aria-label="Board totals">
    <div class="stat"><strong>${deals.length}</strong><span>deals checked today</span></div>
    <div class="stat"><strong>${stores}</strong><span>stores</span></div>
    <div class="stat"><strong>${cats}</strong><span>categories</span></div>
    <div class="stat"><strong>${avg}%</strong><span>average discount</span></div>
    <div class="stat"><strong>${trueLows}</strong><span>true lows</span></div>
    <div class="stat"><strong>${money(saving(best))}</strong><span>biggest saving (${esc(best.store)})</span></div>
  </section>`;
}

export function topStrip(deals, allDeals) {
  const top = [...deals].sort((a, b) => dealScore(b) - dealScore(a)).slice(0, 3);
  return `<section class="top-strip" aria-label="Top deals right now">
    <h2>Top deals right now</h2>
    <div class="grid grid-top">${top.map((d) => dealCard(d, allDeals)).join("")}</div>
  </section>`;
}

export function filterBar(state, categories, stores) {
  const opts = (list, current, allLabel) =>
    [`<option value="">${allLabel}</option>`]
      .concat(list.map((c) => `<option value="${esc(c)}"${current === c ? " selected" : ""}>${esc(c)}</option>`)).join("");
  const discOpts = [["", "Any discount"], ["30", "30% off or more"], ["50", "50% off or more"], ["70", "70% off or more"]]
    .map(([v, l]) => `<option value="${v}"${state.minDiscount === v ? " selected" : ""}>${l}</option>`).join("");
  const verdictOpts = [["", "Any verdict"], ["true-low", "True lows"], ["strong", "Strong deals"], ["routine", "Routine sales"], ["inflated", "Check the math"]]
    .map(([v, l]) => `<option value="${v}"${state.verdict === v ? " selected" : ""}>${l}</option>`).join("");
  const sortOpts = [["score", "Deal score"], ["discount", "Biggest discount"], ["priceAsc", "Price: low to high"], ["priceDesc", "Price: high to low"], ["saving", "Biggest saving"], ["checked", "Most recently checked"]]
    .map(([v, l]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${l}</option>`).join("");
  return `<section class="filters" aria-label="Search and filters">
    <label class="search-box"><span class="visually-hidden">Search deals</span>
      <input id="f-search" type="search" placeholder="Search products, stores, categories..." value="${esc(state.query)}">
    </label>
    <div class="filter-row">
      <label>Category <select id="f-category">${opts(categories, state.category, "All categories")}</select></label>
      <label>Store <select id="f-store">${opts(stores, state.store, "All stores")}</select></label>
      <label>Discount <select id="f-discount">${discOpts}</select></label>
      <label>Verdict <select id="f-verdict-filter">${verdictOpts}</select></label>
      <label>Sort <select id="f-sort">${sortOpts}</select></label>
      <label class="verdict-toggle"><input id="f-verdict" type="checkbox"${state.onlyReal ? " checked" : ""}> Real deals only</label>
    </div>
  </section>`;
}

export function boardView(state, shown, allDeals, categories, stores) {
  const cards = shown.map((d) => dealCard(d, allDeals)).join("");
  const empty = shown.length === 0
    ? `<p class="empty">No deals match that search yet. Clear a filter or try a shorter word.</p>` : "";
  const hero = state.query || state.category || state.store || state.minDiscount || state.verdict || state.onlyReal
    ? "" : topStrip(allDeals, allDeals);
  return `${statsStrip(allDeals)}
  ${filterBar(state, categories, stores)}
  ${hero}
  <p class="result-count" role="status">Showing ${shown.length} of ${allDeals.length} checked deals</p>
  <section class="grid">${cards}</section>${empty}`;
}

export function dealView(deal, allDeals) {
  const pct = discountPct(deal);
  const others = alsoAt(deal, allDeals);
  const compare = others.length ? `<h3>Same product, other stores on this board</h3>
    <ul class="compare-list">${others.map((o) =>
      `<li><a href="#/deal/${esc(o.id)}">${esc(o.store)}</a>: ${priceLabel(o)} (was ${wasLabel(o)}), ${checkedLabel(o.checked).toLowerCase()}</li>`).join("")}
    </ul>` : "";
  return `<p class="back"><a href="#/">&larr; All deals</a></p>
  <article class="detail">
    <div class="card-top">
      <span class="pct pct-big">-${pct}%</span>
      ${verdictBadge(deal)}
      <span class="score">Score ${dealScore(deal)}</span>
    </div>
    <h2>${esc(deal.title)}</h2>
    <p class="card-meta">${esc(deal.store)} &middot; ${esc(deal.category)} &middot; ${esc(deal.region)}</p>
    <p class="price-row price-big"><span class="price">${priceLabel(deal)}</span> <span class="was">was ${wasLabel(deal)}</span> <span class="save">you save ${money(saving(deal))}</span></p>
    <h3>Is it really a deal?</h3>
    <p>${esc(deal.note)}</p>
    ${compare}
    <h3>Where and when this price was checked</h3>
    <p>${checkedLabel(deal.checked)}. Read from: ${esc(deal.source)}.</p>
    <p><a class="store-link store-link-big" href="${esc(deal.url)}" target="_blank" rel="noopener">Open this deal at ${esc(deal.store)}</a></p>
    <p class="fine">Prices were live when checked and can end or sell out during Black Friday weekend. Confirm the price on the store page before paying.</p>
  </article>`;
}

export function notFoundView() {
  return `<p class="back"><a href="#/">&larr; All deals</a></p><p class="empty">That deal is not on the board. It may have sold out and been removed.</p>`;
}
