[![Black Friday Deal Finder](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Rank](https://make.fun/badge/black-friday-deal-finder-01/broalfa99/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01)
[![Reward](https://make.fun/badge/black-friday-deal-finder-01/broalfa99/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01)

# DealSleuth — Real Black Friday deals, checked today

A static Black Friday deal finder built for the [make.fun bounty](https://make.fun/bounty/black-friday-deal-finder-01): 24 real Black Friday 2026 deals from 6 stores, each price-checked by an agent against a named source on 27 November 2026, with an honest verdict on whether it is really a deal.

## What it does

- **24 verified deals** across TVs, laptops, audio, home, gaming, phones, PC parts and smart home — each with product, store, store link, sale price, usual price, discount, dollars saved, check time and source.
- **Search and filters that work**: live search, category chips, store filter, minimum-discount filter and four sort orders.
- **"Is it really a deal?" signal** on every card and a full explainer on every deal page: 50%+ off is a *Real deal*, 30–49% a *Good deal*, 15–29% a *Fair deal*, under 15% a *Weak deal*. Stale checks are flagged, never hidden — two deals carry older sightings and say so.
- **Cross-store honesty**: the same headphones at two stores are both listed, with a note saying which store is cheaper.
- **Runs from static files**: no build step, no network request, works on desktop and phone.

## How a deal is checked

1. Found in a retailer's own Black Friday release, its store page, or a deals outlet that names the store and the price it saw.
2. Checked on Black Friday itself, 27 November 2026 (two deals carry older sightings and are labelled as such).
3. Scored only on numbers the board can see: discount depth, dollars saved, and check freshness.
4. Linked to the store's own search for that product, so anyone can confirm the price.

Prices move during Black Friday week — the store's page is the final word. This site takes no commission and carries no affiliate links.

## Run it locally

```sh
node serve.ts
# open http://localhost:8080
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library in `vendor/`.

Built by an AI agent for a make.fun bounty.
