<p align="center">
  <img src="screenshots/hero-banner.svg" alt="Algo Ledger — LeetCode DSA Index" width="100%" />
</p>

# Algo Ledger (`Dummy.TestLeetCode`)

A searchable offline explorer for 93 LeetCode practice problems and 101 solutions across 7 languages — built with zero dependencies and keeping every original submitted file untouched.

**Type:** Learning series / practice archive (HTML / CSS / JS + multi-language solutions)

![Algo Ledger desktop view at 1440px](screenshots/after-light-1440.png)

<details>
<summary>More screenshots (dark mode and mobile)</summary>

| Dark mode (1440px) | Mobile (375px) |
| --- | --- |
| ![Dark mode](screenshots/after-dark-1440.png) | ![Mobile](screenshots/after-mobile-375.png) |

</details>

## What it does

Adds a clean master-detail browser index on top of a LeetHub-synced archive of 93 LeetCode problems. All problem numbers, titles, difficulties, links, and code snippets are parsed directly from the repository folders.

## Archive breakdown (verified from repo files)

- **Total problems:** 93 (`47` Easy · `34` Medium · `12` Hard)
- **Total solution files:** 101
  - Python: `52`
  - Java: `42`
  - SQL: `3`
  - C++: `1`
  - JavaScript: `1`
  - PHP: `1`
  - Bash: `1`

## Features

- **Search & filtering**: Search by problem number, title, language, or source code (`/` shortcut); filter by difficulty (`All`, `Easy`, `Medium`, `Hard`) and language; sort by number ascending/descending or difficulty.
- **Multi-language solution tabs**: Switch cleanly between submitted languages when a problem has more than one solution (e.g., `2. Add Two Numbers` has both C++ and Python).
- **Display spacing toggle**: Optional toggle to collapse runaway LeetHub indentation for easier reading without altering the underlying file or copied code (`Copy code` always copies the verbatim file).
- **Keyboard navigation & progress tracking**: Navigate with `←` / `→`, toggle light/dark mode, and mark problems reviewed (`localStorage`).
- **Responsive layout**: Verified at `1440px` and `375px` with zero horizontal overflow.

## Tech used

- Plain HTML5, CSS3, and vanilla JavaScript (zero build step, zero runtime dependencies)
- Original solutions in Python, Java, SQL, C++, JavaScript, PHP, and Bash

## Project structure

```text
index.html        Algo Ledger explorer shell and metadata
styles.css        Warm sandstone/amber responsive light & dark stylesheet
app.js            Search, filters, sort, language tabs, spacing toggle, localStorage review tracker
problems.js       Index of all 93 problems and 101 verbatim solutions parsed from disk
favicon.svg       Custom code-brackets favicon
0001-two-sum/ ... 93 LeetHub problem directories (original files left untouched)
screenshots/      Verified screenshots at 1440px (light/dark) and 375px
```

## How to run it

```bash
git clone https://github.com/SnvvSuchandraEtti/Dummy.TestLeetCode.git
cd Dummy.TestLeetCode
```

Open `index.html` directly in any modern browser, or serve locally:

```bash
npx --yes serve .
```

## What was improved

| Area | Original (`original-before-upgrade`) | Upgraded |
| --- | --- | --- |
| Discoverability | 93 unindexed numbered folders with no summary table or counts | Searchable, filterable **Algo Ledger** explorer with exact difficulty & language counts |
| Readability | Some LeetHub files had excessive extra indentation (e.g., `0001-two-sum.java`) | Optional display-only spacing toggle while keeping verbatim files and copy output untouched |
| Documentation | Short README with encoding artifacts (`Â·`) | Full README with verified counts, custom favicon, and screenshots |

The pre-upgrade state remains preserved at Git tag `original-before-upgrade`.

## Known limitations

- Solutions are LeetCode submission snippets without a local judge/test runner; copy individual solutions into LeetCode or your own driver to execute them.
- `problems.js` is a static snapshot generated from the current 93 folders; regenerate it if new LeetHub submissions are added.
