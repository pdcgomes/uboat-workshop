# U-boat research repository

Notes on animals, reef and water: see [`INDEX.md`](INDEX.md).

Structured data for a future U-boat encyclopaedia. Data and notes only. Compiled 2026-12-23.

| File | Records | Contents |
|---|---|---|
| `types.json` | 62 | 42 WWII types, variants, midgets and projects (plus one bucket for captured boats), 19 WWI classes at a coarser level |
| `boats.json` | 1,173 | All 1,153 boats in the Wikipedia lists of WWII U-boats, 14 captured foreign boats, 6 notable WWI boats |
| `equipment.json` | 73 | Engines, motors, snorkel, torpedoes, mines, fire control, sonar, radar, warning receivers, decoys, radio, Enigma, guns |

**Spoiler flags.** Some boat records carry `"spoiler": "shadow-divers"`. Hide them, and leave them out of search, counts by location and wreck lists, until the reader opts in. `spoilerBasis` says whether the link to the book is sourced or from memory; the set errs on the side of caution and may not be complete.

## Schema

Each file is `{ meta, <records> }`, with the records under `types`, `boats` or `equipment`. `meta` holds licence, units, confidence definitions and the builder table.

Shared fields:

- `id`: stable key. `iid`, `viic`, `ixc40` and `xxi` match `src/boats.js` (also given as `visualiserId`). WWII boats are `u-47`, WWI boats `sm-u-9`, captured boats `ua`, `uit-22`.
- `sources[]`: URLs, or keys of `meta.sourceIndex` (`ds:…`, `derived:…`).
- `confidence`: level for the whole record.
- `fieldConfidence`: overrides by field path, e.g. `{"crew": "unverified-memory"}`. `"*"` covers every field. **Check it before displaying a number.**
- `conflicts[]`: where sources disagree, in plain text.

| Confidence | Meaning |
|---|---|
| `cross-checked` | Core facts agree in two or more sources. Not every field was checked |
| `search-summary` | From web-search summaries of the listed pages |
| `secondary-single-source` | From the Wikipedia-derived dataset only |
| `unverified-memory` | Background knowledge, needs a source |

Boat fields worth explaining:

- `typeId` links to `types.json`; `carriedBy` in `equipment.json` uses the same ids (`"*"` = general issue).
- `commanders` lists **notable** commanders only (`commandersComplete` is always false). The upstream list sometimes includes men who served aboard in another role.
- `shipsSunk` splits merchant ships, merchant total losses and warships. `tons` is GRT for merchants and displacement for warships, so `totalTons` mixes units.
- `fate.note` is the raw upstream note. `fate.cause` is filled only when that note reads as a cause or a curated source gave one. `afterSurrender` marks fates dated after 8 May 1945.
- `launchYear` is the upstream "Year" column, which behaves like a launch year.
- `summaryOrigin` is `written` or `generated-from-fields`.

## Coverage

For the 1,153 numbered WWII boats:

| Field | Filled |
|---|---|
| Type, builder, commissioning date, patrol count, sinkings, fate event | 1,153 |
| Exact fate date | 1,137 |
| Cause of loss | 633 |
| At least one commander | 236 |
| Hand-written summary and extra sources | 53 |
| Fate location | 54 |
| Casualties | 22 |

Not covered, or thin:

- Full commander lists, crew casualties and loss positions for almost all boats.
- Ship-by-ship sinkings, and individual midget craft.
- Most captured foreign boats are stubs. Only 6 of the roughly 375 WWI boats are included.
- Minor project types (IV-VI, VIII, XIII, XV, XVI, XIX, XXV and others) are left out because nothing usable was found.
- Wolfpack entries are incomplete: the upstream scrape kept one spell per pack name and lost some lists.
- Many beam, draught, motor and gun details in `types.json`, and many introduction dates in `equipment.json`, are flagged as memory.

## Sources and licences

1. **WW2_Analysis `uboats.csv`** by Cormac Dacker (github.com/AI-Enthusiast/WW2_Analysis, commit `2c10aed`). The repository is MIT licensed, but the content was scraped from English Wikipedia, which is CC BY-SA. The MIT label cannot remove that. **Treat `boats.json` as CC BY-SA 4.0**: credit Wikipedia contributors, link the article (first URL in `sources`) and share adaptations alike.
2. **uboat.net, Wikipedia, NOAA, US Navy, PBS NOVA, navypedia, NavWeaps, uboatarchive.net, Crypto Museum and others**, read only through web-search summaries because direct access was blocked. Facts were restated in new words. uboat.net is copyrighted and offers no bulk licence, so ask before importing from it at scale.
3. **Builders** were inferred from U-number blocks. The result matches the published uboat.net total for every yard where one was found (including Blohm & Voss 224, AG Weser 162, Germaniawerft 131, Schichau 94). One boat is still unexplained: the city table gives Hamburg 393 and Kiel 232, while this data gives 394 and 231.

Checks: type counts agree with uboat.net where it published one (for example IXB 14, XXI 118). Merchant tonnages match uboat.net exactly for four of the seven top boats compared (U-37, U-99, U-107, U-124).

## Known conflicts

- **Tonnage of the leading boats** differs between uboat.net and Wikipedia's "most successful" list (U-48, U-99, U-103, U-107, U-123, U-124, U-37), mainly over what counts as sunk.
- **Revised fates.** uboat.net reports 166 reassessed losses. The upstream list has adopted many, not all: it still credits HMS Wolverine with U-47.
- **Diving depth** is quoted as operational, test or crush depth without saying which. VIIC figures run from 100 m to 295 m, XXI from 240 m to 280 m.
- **IXC/40 displacement:** uboat.net 1,120/1,232 t; `src/boats.js` 1,144/1,257 t.
- **XXI numbers:** 118 or 119 commissioned, 340 or 365 nm submerged range.
- **Total commissioned:** 1,153 or 1,154, and higher if captured boats are added.
- **Introduction dates** for the T IV, Naxos, Tunis, Hohentwiel and LUT vary by months. The first snorkel patrol is credited to U-264 or U-539.
- **Date slips** upstream: five boats have patrol dates that run out of order, noted in each record.

## Next steps

1. Allow `query.wikidata.org` and `en.wikipedia.org`. Wikidata is CC0 and could supply positions, commanders and images in one pass.
2. Import the US Navy casualty tables at ibiblio.org/hyperwar for crew losses, after checking them against later revisions.
3. Contact uboat.net about permission for commander, patrol and casualty data.
4. Clear the `unverified-memory` flags in `types.json` against Gröner or Rössler, starting with the four types in the visualiser.
5. Parse patrol, flotilla and wolfpack date strings into ISO ranges, then build a timeline and map.
6. Add ships as their own file, linked to boats and patrols.
7. Show confidence and conflicts in the interface instead of hiding them.
