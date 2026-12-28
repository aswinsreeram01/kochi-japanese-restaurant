# Japanese restaurant, Kochi

Concept design for a Japanese restaurant on the ground floor of a building in Kochi, Kerala: pictures, a 3D walk-through and drawings to download.

**Website: https://aswinsreeram01.github.io/kochi-japanese-restaurant/**

## Downloads

| File | What it is |
| --- | --- |
| [Drawing set](downloads/restaurant-drawings-a2.pdf) | All four sheets, PDF at A2 |
| [A-01 Floor plan](downloads/a-01-floor-plan.pdf) | PDF at A2 |
| [A-02 Ceiling and lighting](downloads/a-02-ceiling-and-lighting.pdf) | PDF at A2 |
| [A-03 Sections](downloads/a-03-sections.pdf) | PDF at A2 |
| [A-04 Street front and koi pond](downloads/a-04-street-front-and-koi-pond.pdf) | PDF at A2 |
| [CAD file](downloads/restaurant-drawings.dxf) | DXF, full size in millimetres |
| [All 21 pictures](downloads/restaurant-pictures.zip) | Full-size JPEGs in a ZIP |

Concept design, not for construction. Existing sizes are approximate, so measure on site before building from the drawings.

## What is in each folder

- `index.html`, `style.css`, `script.js`: the website. There is no build step.
- `img/`: the pictures on the website.
- `downloads/`: the drawings and pictures people can download.
- `walk/`: the 3D walk-through.

## Changing the website

- GitHub Pages serves the `main` branch. A change there goes live within a few minutes.
- To see a change first, run `python3 -m http.server` in this folder and open http://localhost:8000.
- Search engines are asked not to list the website. To let them, delete the line `<meta name="robots" content="noindex, nofollow">` from `index.html` and `walk/index.html`.

## Credits

Fonts: Shippori Mincho, Zen Kaku Gothic New and Yuji Boku (SIL Open Font License). 3D: [three.js](https://threejs.org) (MIT).
