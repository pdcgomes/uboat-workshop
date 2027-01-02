# Undersea: standing rules

## Physics is shared, animals are data
The sea answers to what a body really is and really does. It is never scripted for one animal, one boat or one movement.
1. **One simulation.** Swell, displaced water, splash, run-off, air under water, foam and wake follow from the body's own shape, place and speed against the water. The same laws serve whale, shark, fish, diver and boat.
2. **What is unique to an animal is its body and how it moves:** shape, mass, muscles, joints, habits, as numbers with a source or the word estimate (`src/life/rig/kinds.js`). Nothing about water or air stands there.
3. **No names in shared files.** No test for a kind, a named movement ("leap") or a size in metres inside the water, air, foam or body engine. A limit for the sake of speed goes by what is largest or nearest on the screen, or by the size of a cell, and says so.
4. **No amounts by hand.** Nobody orders "2 m³ of air for a landing" or "a fountain at .9 s". If the picture is wrong, mend the law or the body, and every body gains by it.
5. **Ask first: would this also be right for the boat's bow in a swell, a flipper and a falling log?** If not, it is not a law yet. New laws are tested on at least two very different bodies (`test/water.mjs`).
6. A change to a shared law runs the marks of everything that uses it.

Where it lives: `src/motion.js` how the water itself moves · `src/contact.js` what a body does where it meets the sea · `src/life/patch.js` displaced water and waves · `src/life/splash.js` water in the air · `air/src/air.js` air under water and its foam · `src/life/rig/` the body.
`node test/shared.mjs` watches rule 3: its list of old exceptions may only get shorter.

## One copy of everything
Every file of code and every card stands in the repository once. A session that needs a file changes the real one, on a branch.
1. **No working copies.** Never copy files of `src/`, `air/`, `diver/`, `bubbles/` or `tools/` into another folder to work on them, and never land such a folder. A version of its own is a branch; two versions side by side for a comparison are a `git worktree` outside the repository.
2. **Need it from another module? Import it.** If it does not quite fit, give it a parameter or move the shared part down; do not fork it.
3. **`next/` and `benches/` are closed.** No new folders, and nothing in `src/` loads from them. (One old exception: the honeycomb moray in `src/bench/rooms/long.js`.) Unfinished work stays on its branch.
4. **A folder with a `DELETE.md` is dead.** Do not edit, copy or load it. What becomes of the old copies: `docs/copies.md`.

`node test/copies.mjs` watches this. Run it before you land; the numbers in `test/copies.json` may only get smaller, never raise them to get through.

## One straight line of history
`main` has no merge commits and nothing is squashed: every commit of a branch lands.
- To land a branch that is ready: rebase it on the latest `main`, run its checks, then fast-forward `main` to it (`git push origin HEAD:main`). If `main` has moved on meanwhile, rebase again.
- A branch is brought up to date by a rebase on `main`, never by merging `main` into it.
- After a rebase a branch is updated with `--force-with-lease`. `main` is never force-pushed, nor a branch somebody else works on.
