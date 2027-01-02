# The copies, and what becomes of them

Looked through on 2 January 2027 (commit 7560ed1). The rule is in `CLAUDE.md`, "One copy of everything"; `node test/copies.mjs` watches it. Before anything is deleted the state gets a tag, `before-refactor`.

Every copied file was compared by content with all versions its real file ever had, on every branch: 536 are one of those versions. 76 are not; those are judged below.

## Marked for deletion: 529 files
Each of these folders has a `DELETE.md`. No page, tool or branch uses them.

| Folder | Changed files | Why they can go |
|---|---|---|
| `benches/clownfish` | 17 | drafts of 30 December, 19:11; the real files were finished that evening and have moved on since. Its four tools without a counterpart (`joinhero.py`, `open.mjs`, `phone.mjs`, `tangle.mjs`) belong to that draft |
| `next/elbows` | 5 | the arms' own way at the end and the outer curtain are in `src/seascape/anemonebody.js`; the real files are eight hours newer |
| `next/moray` | 17 | older steps of moray and ray; the real ones have the same and more (faster search for places, mark worked out in pieces) |
| `next/morayskin` | 3 | the real skin has the same and no glow in the shut mouth |
| `next/ray` | 1 | the real `raymind.js` mends what this one does |
| `next/rocks` | 2 | a first way to wear the rock (`WORN=1`, `crag_worn.bin`) that nothing loads; a test that is in `tools/` |
| `next/speed` | 3 | one untried idea, see below; the third is a test that is in `tools/` |
| `next/arms` | 0 | |

**The idea in `next/speed`** (`skin.js`, `formskin.js`): where a pattern is laid from three sides, leave out a side that counts under 1.2 %. Never in the real files. `research/reef/phone_notes.md` has it as "for the phone to decide". To try it, write it into today's files; the old ones are far behind.

## Keep: 6 files with work that is nowhere else
| File | What is in it |
|---|---|
| `next/honeycomb/src/seascape/morayform.js`, `morayskin.js`, `moraybreath.js`, `moraymaker.js`, `morayview.js` | the morays' new teeth and head, a net on the skin, single eyes, slanting folds |
| `diver/template/src/seascape/cards/moray_giant.json` | the giant moray's numbers for the new teeth, with the better notes on its breath |

They go into `src/` together with the honeycomb's own files (`moraynet.js`, `moraynetlook.js`, `moraynetskin.js`, `morayteeth.js`, `cards/moray_honeycomb.json`; take those from `next/honeycomb`, the newer ones). Join, do not overwrite: the real `morayskin.js` may be ahead in places. The giant moray will look different, so it has to be looked at.

## Goes once those are in
- **Rest of `next/honeycomb`:** 7 changed files: three only point at the real file, `fishcast.js`, `moray_homes.json` and `moray_giant.json` are older, `morayreef.js` needs one thing carried over: it takes its painter from `painterFor`.
- **`diver/template`, `diver/air`:** the diver runs on them, so first his imports go to `src/` and `air/src/`. Of the 14 changed files one is kept (above); five morays are in `next/honeycomb` as good or newer; `moraymind.js` and four of the ray are older; `animalbench.js`, `animals.json` and `index.html` are the old bench, replaced by `bench.html`.
- **`next/greatwhite`, `next/humpback`, `next/terrain`, `next/tools`:** mostly work of their own, not copies. To be sorted into `tools/`, `test/` and `research/` with whoever works on them. `next/greatwhite/tools/bench.mjs` is older than `tools/bench.mjs`; its `README.md` is its own.

Judged from the differences in the text and the dates, not by running the old versions.
