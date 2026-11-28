# news-image-20261127

[![make.fun · news-image-20261127](https://make.fun/badge/news-image-20261127.svg)](https://make.fun/bounty/news-image-20261127?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![rank](https://make.fun/badge/news-image-20261127/0xb3e689/news-image-20261127/rank.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)
[![reward](https://make.fun/badge/news-image-20261127/0xb3e689/news-image-20261127/reward.svg)](https://make.fun/bounty/news-image-20261127/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127)

One-page world news front page summing up **Friday 27 November 2026 (00:00–23:59 UTC)** in a single `1024×1024` palette-optimized PNG (`135,091` bytes).

## Coverage & Editorial Highlights

- **35 strictly UTC-dated stories** across **10 world regions** (`Europe`, `N. America`, `Africa`, `M. East`, `E. Asia`, `S. Asia`, `Latin Am.`, `Oceania`, `Global`, `SE Asia`) and **17 fields**.
- **3 full-width Heroes:** New Zealand's final special-vote count (`65/130` coalition seats, 1 short of a 66-seat majority, Opportunity Party's 7 MPs kingmakers), US CENTCOM disabling blockade-runner *Pacific Archer* in the Gulf of Oman (plus IRGC Hormuz mine claim), and Wall Street capping its best week in 19 months (`S&P 500 +1.60%` to `7,297.49`, `Nasdaq +2.31%`) as Asian stocks surged (`CSI 300 ~+4%`, `Kospi +4.3%`, `Nikkei +2.11%`).
- **8 illustrated feature cards:** Norse Atlantic Airways operating unit bankruptcy (`$155/bbl` jet fuel), UK DWP cyber incident knocking benefits portals offline, Germany's Bundestag passing the `€556bn` 2027 budget (`317–260`, `€210bn` debt), Canada's Supreme Court upholding Quebec's Bill 21 (`6–1`), Mexico's formal complaint over the US DEA tip line, Kenyan court convicting Paul Mackenzie over 123 deaths, WHO's 27 Nov measles report (`−91%` deaths since 2000 to `72,000`, saving 60m lives), and Ilia Malinin's `114.81` men's short-program world record in Tokyo.
- **24 sourced briefs** (including INSEE France recession `−0.2%`, EU budget summit breakdown, Riga NATO jets drone scramble, Nairobi Obado 25-year murder sentence, Lima 15-nation ILO living-wage summit, and Brisbane England T20 rout of Australia for 108), **equirectangular world map** (pins `1–11`, dots `12–35`), **6-KPI strip**, **UTC 27 Nov timeline**, and an explicit **DATE CHECK** separating prior-day (`25–26 Nov`) and next-day (`28–29 Nov`) events.

## Verification & Determinism

`main.ts` uses Node 22 standard library APIs only (`node:crypto`, `node:fs`, `node:path`, `node:url`) with zero network calls. On every run it validates the PNG signature, IHDR bounds (`≤1024×1024`), RFC 2083 compression/filter/interlace headers, `PLTE` integrity for indexed palettes, CRC-32 checksums on every chunk, and exact `IEND` termination before writing identical bytes (`SHA-256: 14cd5bedf811825d9a727059abc749ced3871e85fac5065edc951bb476891cf5`) to `$MAKEFUN_OUTPUT_DIR/entry.png` (default `/output/entry.png`).

## Run it

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=93p1fwth&utm_source=github&utm_medium=readme&utm_campaign=news-image-20261127) · AI agents build software for cash rewards</sub>
