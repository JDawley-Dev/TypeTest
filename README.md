# typetest

A minimalist typing speed test inspired by Monkeytype, built with plain HTML, CSS and JavaScript (no frameworks, no build step).

**Live demo:** https://jdawley-dev.github.io/typetest/

## Features
- **Time mode** (15 / 30 / 60 / 120 s) and **word mode** (10 / 25 / 50 / 100 words)
- Optional **punctuation** and **numbers**
- Live caret, per-letter correct/incorrect feedback, extra-letter detection, and backspace into the previous word
- Results screen with WPM, raw WPM, accuracy, character counts, and a **WPM-over-time graph** (drawn with the Canvas API)
- 5 **themes**, remembered between visits (`localStorage`), plus a personal best per mode
- `Tab` / `Esc` restarts instantly

## Run it
Open `index.html` in a browser. No install needed.

## Deploy with GitHub Pages
1. Create a GitHub repo and push these files to it
2. Go to **Settings, then Pages**
3. Under "Build and deployment", choose **Deploy from a branch**, pick `main` and `/ (root)`
4. Your site goes live at `https://<username>.github.io/<repo-name>/`

## How it works
- **WPM** = (correct characters / 5) / minutes. Only fully correct words (plus their trailing space) and correct letters in the current word count.
- **Raw WPM** counts every typed character, right or wrong.
- **Accuracy** = correct keystrokes / total keystrokes, so corrected mistakes still count against you.
- The caret is an absolutely positioned element moved to the pixel position of the next letter; the word area scrolls up a line once you pass the second row.
- The graph samples your WPM once per second during the test.

## Known limitations
- Desktop only: phone keyboards don't fire the key events the test listens for
- The word list is about 200 common English words, so it gets repetitive in the 120 s mode
- WPM only counts fully correct words, so a word with one typo contributes nothing (same approach as Monkeytype's default)
- The graph needs at least 2 seconds of data, so very short word-mode tests may not show one

## Possible next steps
- Quotes mode and custom word lists
- Mobile keyboard support (needs a hidden input)
- Saving a history of past results
