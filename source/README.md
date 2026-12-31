# Talent and Practice

Version __VERSION__. A phone-first reference and practice log: twelve modules, one card per move, drawn from twelve books about talent and practice. The main points of each book are inside, by chapter, and searchable. Every page reference opens in the app. It works offline after the first visit and can be added to a home screen.

Everything runs in the browser. There is no account and no server, and the practice log stays on the device.

## Files

- `data/manifest.json`: version, changelog and the list of every other data file
- `data/books/01.json` to `12.json`: the main points of each book, by chapter, each with its page
- `data/modules/`: the twelve modules, one file each
- `data/clashes.json`, `data/people.json`, `data/about.json`
- `covers/`: a small picture of each book
- `people/`: outline drawings for the people cards, with `CREDITS.md`
- `icons.js`: the icons in use
- `app.js`, `figures.js`, `styles.css`: the app
- `sw.js`: offline copy. Its cache name changes with every version

- `source/`: what the app is built from. `node source/build.js X.Y` checks the content, including that every page reference has a point to open, and writes the app to `site/`, to copy over the root

## Credits

- Icons: Phosphor Icons 2.1.1, MIT licence, see `icons/LICENSE.txt`
- Drawings of people: made from pictures on Wikimedia Commons, see `people/CREDITS.md`. Three of them are under CC BY-SA
- Typefaces: Inter and Cormorant Garamond, SIL Open Font License, see `fonts/`
- The book files hold main points only, paraphrased, with page references. They do not replace the books. The books and their covers belong to their authors and publishers.
