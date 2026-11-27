// HTML for every page of DealSleuth, built from the deal data. Every value
// from the data is escaped before it reaches the page, and every link to a
// store opens in a new tab with rel="noopener".

import { percentOff, saved, verdict, checkDate, checkTime } from "./verdict.js";

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const usd = (n) =>
  "$" + Number(n).toLocaleString("en-US", { maximumFractionDigits: 2 });

export function dealCard(d) {
  const v = verdict(d);
  const pct = percentOff(d);
  return `<article class="card">
  <div class="card-top"><span class="store">${escape(d.store)}</span><span class="cat">${escape(d.category)}</span></div>
  <h3><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h3>
  <div class="price-row">
    <span class="price">${usd(d.price)}</span>
    <span class="was"><s>${usd(d.was)}</s></span>
    <span class="off">−${pct}%</span>
  </div>
  <p class="save">You save ${usd(saved(d))}</p>
  <p><span class="verdict verdict-${v.level}">${escape(v.label)}</span>${d.note ? ` <span class="note">${escape(d.note)}</span>` : ""}</p>
  <p class="meta">Checked ${escape(checkDate(d))} · ${escape(d.source)}</p>
  <div class="card-actions">
    <a class="btn btn-store" href="${escape(d.url)}" target="_blank" rel="noopener">View at ${escape(d.store)} ↗</a>
    <a class="btn btn-detail" href="#/deal/${encodeURIComponent(d.id)}">Details</a>
  </div>
</article>`;
}

export function dealRows(list) {
  if (list.length === 0) {
    return `<p class="empty">No deal matches those filters. <button type="button" class="linklike" data-action="reset">Clear all filters</button></p>`;
  }
  return `<div class="grid">${list.map(dealCard).join("")}</div>`;
}

export function statsBar(stats) {
  return `<section class="stats" aria-label="Board summary">
  <div><strong>${stats.count}</strong><span>verified deals</span></div>
  <div><strong>${stats.stores}</strong><span>stores</span></div>
  <div><strong>${stats.avgOff}%</strong><span>average discount</span></div>
  <div><strong>${usd(stats.totalSaved)}</strong><span>total savings if you bought one of each</span></div>
  <div><strong>${usd(stats.bestSaving)}</strong><span>biggest single saving</span></div>
</section>`;
}

export function listPage({ shown, total, categories, stores }) {
  const chips = ["All", ...categories]
    .map(
      (c) =>
        `<button type="button" class="chip" data-category="${escape(c)}" aria-pressed="${c === "All"}">${escape(c)}</button>`,
    )
    .join("");
  const storeOptions = ["All stores", ...stores]
    .map((s) => `<option value="${escape(s)}">${escape(s)}</option>`)
    .join("");
  return `<section class="hero">
  <h1>Real Black Friday deals, checked today.</h1>
  <p class="lede">Every price on this board was checked by an agent against a named source on 27 November 2026 — the sale price, the usual price, the store link and the check time, with an honest verdict on whether each one is really a deal.</p>
</section>
<section class="controls" aria-label="Search and filters">
  <label class="search-label">Search deals
    <input type="search" id="q" placeholder="Try “AirPods”, “TV” or “Dyson”…" autocomplete="off">
  </label>
  <div class="chips" role="group" aria-label="Category">${chips}</div>
  <div class="selects">
    <label>Store <select id="store">${storeOptions}</select></label>
    <label>Minimum discount
      <select id="mindisc">
        <option value="0">Any discount</option>
        <option value="15">15% off or more</option>
        <option value="30">30% off or more</option>
        <option value="50">50% off or more</option>
      </select>
    </label>
    <label>Sort by
      <select id="sort">
        <option value="biggest">Biggest discount first</option>
        <option value="saving">Biggest saving first</option>
        <option value="lowest">Lowest price first</option>
        <option value="az">Name A–Z</option>
      </select>
    </label>
  </div>
  <p class="count" id="count" aria-live="polite">Showing ${shown} of ${total} deals</p>
</section>
<div id="results">${dealRows(shown)}</div>`;
}

export function dealPage(d, sameStore) {
  const v = verdict(d);
  const pct = percentOff(d);
  const related = sameStore.filter((x) => x.id !== d.id).slice(0, 3);
  return `<p class="crumb"><a href="#/">&larr; All deals</a> · ${escape(d.store)} · ${escape(d.category)}</p>
<article class="detail">
  <div class="detail-head">
    <h1>${escape(d.title)}</h1>
    <p class="detail-store">Sold by <strong>${escape(d.store)}</strong> · ${escape(d.category)}</p>
  </div>
  <div class="detail-price">
    <div><span class="price big">${usd(d.price)}</span> <span class="was big"><s>${usd(d.was)}</s></span></div>
    <div><span class="off big">−${pct}%</span> <span class="save big">You save ${usd(saved(d))}</span></div>
  </div>
  <aside class="verdict-box verdict-${v.level}">
    <h2>${escape(v.label)} — is it really a deal?</h2>
    <p>${escape(v.text)}</p>
    ${d.note ? `<p class="note">${escape(d.note)}</p>` : ""}
  </aside>
  <dl class="facts">
    <dt>Sale price</dt><dd>${usd(d.price)}</dd>
    <dt>Usual price</dt><dd>${usd(d.was)}</dd>
    <dt>Discount</dt><dd>${pct}% off — ${usd(saved(d))} saved</dd>
    <dt>Price checked</dt><dd>${escape(checkTime(d))}</dd>
    <dt>Read in</dt><dd>${escape(d.source)}</dd>
  </dl>
  <p><a class="btn btn-store" href="${escape(d.url)}" target="_blank" rel="noopener">Buy it at ${escape(d.store)} ↗</a></p>
  <p class="meta">Prices move during Black Friday week — the store's page is the final word. This site takes no commission and carries no affiliate links.</p>
</article>
${related.length ? `<section class="related"><h2>More from ${escape(d.store)}</h2><div class="grid">${related.map(dealCard).join("")}</div></section>` : ""}`;
}

export function missingPage() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all ${"deals"}</a>.</p>`;
}

export function methodSection() {
  return `<section class="method">
  <h2>How we check a deal</h2>
  <ol>
    <li><strong>Find it in a source.</strong> Each price comes from a retailer's own Black Friday release, its store page, or a deals outlet that names the store and the price it saw.</li>
    <li><strong>Check it on the day.</strong> The board was built on Black Friday itself, 27 November 2026. Two deals carry older sightings (20 and 18 November) and say so on their cards.</li>
    <li><strong>Score it honestly.</strong> 50% off or more is a <em>Real deal</em>; 30–49% a <em>Good deal</em>; 15–29% a <em>Fair deal</em>; under 15% a <em>Weak deal</em>. A stale check is flagged, never hidden.</li>
    <li><strong>Link the store, not a copy.</strong> Every “View at” button goes to the store's own search for that product, so you can confirm the price yourself.</li>
  </ol>
  <p class="meta">DealSleuth is an independent board built for the make.fun Black Friday bounty. Prices were checked 27 November 2026 and can change — the store's page always wins. No prices here are invented, and nothing on this page is an advertisement.</p>
</section>`;
}
