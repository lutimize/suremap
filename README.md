# SureMap

**Find the right answers you don't understand yet.**

SureMap is a three-tier diagnostic for beginner Python learners. For each of ten short code-tracing questions the learner gives:

1. an **answer** (what does this program print?),
2. the **reason** behind it (each wrong reason is tied to a named misconception),
3. a **confidence** level (Guessing / Unsure / Sure).

Every response is then sorted into one of four states:

| | Right answer | Wrong answer |
|---|---|---|
| **Sure + right reason** | Mastered | Misconception (confidently wrong) |
| **Guessing, unsure, or wrong reason** | Fragile (a score counts this as learned) | Gap |

The result page shows the plain score next to the number of truly mastered items and the **hidden fragility** rate (share of right answers that were guesses or rested on a wrong reason), colours a prerequisite concept map, orders the concepts to fix (prerequisites first), and explains each detected misconception with a line-by-line trace of what the computer actually does.

A **class view** aggregates learners' share codes (a short string of their choices, no names) into concept-state bars and the most common misconceptions. A synthetic demo class (24 simulated learners, clearly labelled) shows how it works.

Live: https://lutimize.github.io/suremap/

## Run locally

No build step. Serve the folder with any static server, for example:

```
npx serve .
```

Tests (Node 20+):

```
npm test
```

`tools/shots.mjs` runs the whole flow in a headless browser, checks for console errors and horizontal overflow at 375 px, and saves screenshots.

## Structure

- `src/data.js` item bank: 5 concepts with prerequisites, 13 misconceptions, 10 questions with tagged distractors, tagged reasons and execution traces. Every expected output was checked by running the snippet in CPython 3.13.
- `src/scoring.js` pure scoring: classification, per-concept state, prerequisite-first fix order, class aggregation, share codes.
- `src/app.js` UI (vanilla JS, English and Korean).
- `test/scoring.test.mjs` unit tests.

## Privacy

Everything runs in the browser. Answers are kept in `localStorage` on the learner's device and are never sent anywhere.

## AI use

Built with help from an AI coding assistant (Claude Code). Every expected program output in the item bank was verified by running it in CPython, and the scoring logic is covered by unit tests.

## License

MIT
