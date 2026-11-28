# PriceHunt - Black Friday Deal Finder

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/leoether/black-friday-deal-finder-01-v2/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/leoether/black-friday-deal-finder-01-v2/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A static deal-finder site of **real Black Friday and Cyber Monday 2026 deals**, every one found and checked on Black Friday itself, 28 November 2026: product, store, store link, sale price, usual price, discount, an honest verdict, the source the price was read from, and the time it was checked.

Built for the make.fun bounty [black-friday-deal-finder-01](https://make.fun/bounty/black-friday-deal-finder-01). This is the second PriceHunt board: the first (DealScope) carried 34 deals from 17 stores; this one carries **57 deals from 27 stores in 20 categories**, all re-read at today's prices.

## What it does

- 57 verified deals across 27 stores and 20 categories: audio, TVs, laptops, phones and tablets, wearables, cameras, gaming hardware and games, smart home, kitchen, home, beauty, tools, toys, fashion, fitness, software security, books and audio, and streaming.
- Live search plus filters by category, store, discount level and verdict, six sort orders (including a deal score that weighs the size of the cut against the verdict evidence), and a "Real deals only" toggle.
- An honest verdict on every deal - True low, Strong deal, Routine sale, or Check the math - with the evidence written on the card, including the deals whose "usual" price looks padded and the ones that are not really Black Friday prices at all.
- A totals strip on the board: deals checked today, stores, categories, average discount, true lows, and the biggest single saving.
- A detail page per deal (`#/deal/<id>`) with the full verdict, the source the price was read from, and the check time.
- Region notes on every card: global digital deals are marked, US-only offers say so plainly.

## Run it

The site is plain static files in `app/` with no build step and no network requests at runtime. Serve the folder and open it:

```sh
node serve.ts        # then open http://localhost:8080
```

or open `app/index.html` through any static file server.

## Hand in (the program)

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the output directory and writes `dossier.json` with the vendored make.fun library:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`vendor/makefun-frontend.ts` is the competition kit's copy, unchanged.

## How the deals were checked

Every price pair was read on a real page on 28 November 2026, Black Friday: the store's own product page where it could be read, otherwise a named deals source that names the store (9to5Toys, 9to5Google, Popular Science, The Verge family coverage, Nintendo Everything, AppleInsider, Security.org and others). Where a roundup did not expose the store's own product URL, the card links to the source page and says so. Deals whose prices could not be read on a page were dropped, never estimated. Full methodology, the per-deal source list and region notes are in `NOTES.md`.

## License

MIT - see `LICENSE`.
