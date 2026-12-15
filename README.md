# Yihao Wu's academic website

`source` contains the editable Hugo project. GitHub Actions builds it with Hugo **0.145.0 Extended** and publishes the result to `main` (https://yihaow.com/). Edit `source`; generated HTML on `main` is overwritten by the next deployment.

[Site changes](CHANGELOG.md)

## Editing content

- `content/_index.md`: research summary, biography, publications, posters, academic service and contact information.
- `content/updates.md` feeds both [News](https://yihaow.com/news/) and the four most recent homepage updates. Use a `## YYYY.MM` heading and one Markdown bullet per item. Within a month, put the newest update first. A year alone is also valid.
- `content/silicon/*.md` holds the featured chip descriptions and metadata. Keep exactly one chip marked `featured: true`. Set `image_ratio` to the image width and height, such as `1444 / 800`. Keep the headless bundle file `index.md`.
- [Research timeline](https://yihaow.com/research-timeline/) uses the standalone layout `themes/wyh_card_style/layouts/_default/research-timeline.html`. Edit the sequence there. The theme assets include `research-axis.css`, `research-axis.js`, `research-transition.js` and `ising-degree-data.js`. Photos and circuit layers live in `static/images/research-story/`.
- `content/blog/*.md`: blog articles. Front matter supports `title`, `date`, `cover`, `summary`, and `tags`. Search indexes titles, summaries, full text and tags automatically at build time; drafts and future-dated posts stay unpublished.
- `config.toml`: profile name, subtitle, images, social links, email and site metadata. The email button opens the visitor's email application using `mailto:`.
- `static/files/papers/`: publication PDFs; use `/files/papers/filename.pdf` in publication shortcodes.
- `static/images/`: images and local SVG icons. `static/fonts/`: locally hosted Lato and Zhuque Fangsong with their license/source notices.

Keep the existing shortcodes (`intro`, `section`, `pubs`, `publication-card`, `poster`, `poster-card`) when updating the home page. Publication cards accept `type`, `topic` (or `topics`), `source`, `sourcelink`, `pagelink`, `pdf`, and optional `remark`/`remarkcolor`. Filters are generated from the type and topic fields. The Chinese profile font is currently a small subset for 吴逸豪; changing that name requires updating the subset or providing a full font.

## Theme and validation

Theme templates are in `themes/wyh_card_style/layouts/`. CSS and JavaScript live in `themes/wyh_card_style/assets/`; Hugo fingerprints them for cache invalidation. `sand-mist.css` contains the Warm Sand & Mist palette and glass tokens. `site-ui.css` controls typography, spacing and responsive layouts. The liquidGL adapter adds decorative refraction over the prism wallpaper. The vendor script is fingerprinted by Hugo and loaded on demand. Open `/?glass=off` to use the baseline material.

```sh
hugo server
```

Before pushing:

```sh
node --test tests/performance.test.cjs
hugo --cleanDestinationDir
python3 tests/check-build.py public
```

The integration check also builds temporary Markdown fixtures using the `hugo` command (or the `HUGO_BIN` environment variable). To regenerate the starfield after editing `static/images/soft-tile.svg`, run `python3 scripts/build-starfield.py`.
