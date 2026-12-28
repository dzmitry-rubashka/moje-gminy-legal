# Moje Gminy: privacy policy and terms of use

The public pages of the Moje Gminy app in nine languages: https://dzmitry-rubashka.github.io/moje-gminy-legal/

- `texts/<language>/` holds the texts, the Polish version decides. A change goes into all nine languages.
- `details.json` holds the date of the release and the address.
- `node build.mjs` makes the pages in `docs/`, GitHub Pages shows this folder.
- `node build.mjs --draft` makes pages for reading in `draft/`.
