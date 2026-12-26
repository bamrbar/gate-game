# Gate-game

Two browser games for 5th graders. **Play them here: https://bamrbar.github.io/gate-game/**

Or open `index.html` from this folder in Chrome, Edge or Safari. No install needed.

| Folder | Game | What it is |
|---|---|---|
| `math-puzzle/` | The Dreaming Grove | 20 drag-and-drop puzzles on 5th grade math in 5 levels (fractions, decimals, expressions, volume and units, coordinates and shapes). Score out of 400 for each level. |
| `gate-test/` | Gate Quest | 8 levels of 20 questions: word pairs, number pairs and picture puzzles. 16 right (80 points) opens the next gate. |

Both games celebrate right answers, explain wrong ones, give a score after each level, and save progress in the browser.

## Easy changes

- **Pass mark or test-day time:** `PASS` and `MINUTES` at the top of `gate-test/game.js`.
- **Word pairs:** the list `V` in `gate-test/questions.js`. One line is `first:second:third:answer|four wrong words|linking sentence`.
- **Math puzzles:** the list `levels` in `math-puzzle/levels.js`.

After changing questions, run the checks (needs Node.js):

    node math-puzzle/test/levels.test.mjs
    node gate-test/test/questions.test.mjs

## About the GATE questions

The three question styles are based on public descriptions of the CogAT Screening Assessment, Form 8. Every question is original. The game is not made or approved by the test publisher or any school.

The Claude skills in `.claude/` stay on the computer and are not part of this repository.
