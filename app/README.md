# NastyPlot page source

The site is built from these files: `node app/build.mjs --v2` builds the new site into `dist/v2.html` (`npm test` runs its quick checks on any system). Plain `node app/build.mjs` still joins the old page's parts (`parts.json`) into `dist/page.html`, which some older checks use (`npm run test:old`).

- `src/head.html`, `src/style.css`, `src/body.html`, `src/foot.html`: page shell, styles and markup
- `src/theme/*.css`: the colour manga theme (riso, riso2, manga), appended after `polish.css`; `@R` in them is expanded by the build to a strong `:root` prefix
- `src/data/data.js`: built-in data (roster, moves, learnsets, sets snapshot)
- `src/engine/types.js`: type chart and team type engine
- `src/app/NN-*.js`: page code, one file per feature, loaded in number order
- `sp/*.webp`: inked Pokémon sprites (256×256, colour manga), published next to the page as `sp/<id>.webp` (ids in `SPRITE_ID`)

`node app/test/run.mjs` builds the page and tests every view on desktop and phone with the data in `out/`. GitHub runs it on every change to `app/`.
