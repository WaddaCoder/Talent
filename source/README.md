# Talent and Practice

Version __VERSION__. A phone-first reference and practice log: twelve modules, one card per move, drawn from notes on eight books about talent and practice. It works offline after the first visit and can be added to a home screen.

Everything runs in the browser. There is no account and no server, and the practice log stays on the device.

## Files

- `data/core.js`: books, module list, clashes, people
- `data/modules.js`: the twelve modules
- `data/icons.js`: the icons in use
- `app.js`, `figures.js`, `styles.css`: the app
- `sw.js`: offline copy. Its cache name changes with every version

- `source/`: what the app is built from. `node source/build.js X.Y` checks the content and writes the app to `site/`, to copy over the root

## Credits

- Icons: Phosphor Icons 2.1.1, MIT licence, see `icons/LICENSE.txt`
- Typefaces: Inter and Cormorant Garamond, SIL Open Font License, see `fonts/`
- Points from the books are paraphrased, with page references. The books belong to their authors and publishers.
