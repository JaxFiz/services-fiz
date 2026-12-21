# Services Fiz website

Static site for Services Fiz (pool and spa services), hosted on GitHub Pages.

- French text is in `index.html`; English translations are in `lang.js` (shown when the device is in English or the EN button is pressed). Colors are in `style.css`.
- Put photos in `images/` and replace each `<div class="ph">Photo N</div>` with `<img src="images/your-photo.jpg" alt="...">`.
- `images/hero.jpg` is the homepage banner background (optional).

## Editing
Pages are built from `src/` (partials + pages). Edit there, then run `python3 build.py` and commit the generated HTML.
