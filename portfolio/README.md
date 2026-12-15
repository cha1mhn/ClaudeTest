# chai

A single-file personal site. No build step, no dependencies. Open `index.html`.

## Editing

Content lives in three arrays at the top of the `<script>` block: `WORK`, `LINKS`
and `EDU`. The two intro paragraphs are plain HTML in the body. Every work row
expands to show its `note`. The profile photo is `chai.png`.

## Unverified copy

Nothing on the page is invented. Every claim traces to the LinkedIn profile or
to notes supplied by Chai.

Figures still missing, where the work is described but the result is not:
MEDDICC adoption (how many AEs), closed-lost recovery (deals or value), ISV
partner count and influenced pipeline, Claude app library size and users. Add
them to the iplicit note in `WORK` when known. Rough numbers beat none.


## Logos

`logos/*.png`, one per organisation, all on an identical 136x60 canvas shown at
68x30. White is **baked into the image**, not applied by CSS, because four of the
marks (POLIMI, DCKAP, ProsperoHub, iplicit) are dark-on-white and would vanish on
the dark theme. Inverting them was not an option: it turns DCKAP's orange rhino
blue.

Two treatments went into making one canvas work:

- Full-bleed colour tiles (QUB, Nottingham, Finner, Zeni) are **not** trimmed, so
  they keep their square and sit centred.
- Wordmarks on white (POLIMI, DCKAP, ProsperoHub, iplicit) are trimmed first, so
  they fill the canvas width instead of floating in their own margins.

To regenerate from a new source file, pick the matching line:

```sh
# colour tile
convert src.png -background white -alpha remove -alpha off \
  -resize 60x60 -gravity center -extent 136x60 -strip logos/name.png
# wordmark on white
convert src.png -background white -alpha remove -alpha off \
  -fuzz 3% -trim +repage -resize 126x50 \
  -gravity center -extent 136x60 -strip logos/name.png
```

Each chip is a link to that organisation's site. The work rows expand on click,
so the click handler ignores anything inside `.logo`; the chip sits outside the
`<button>` because a button cannot legally contain a link.

## Colour

Two custom properties set per theme: `--ac` rust and `--ac2` teal, opposite each
other on the wheel. Rust marks the work list, teal marks anything you can click
through to. Change those two values and the page follows.

## Interactions

- Hovering a list dims the other rows; the hovered row slides and its year opens up
- Click a company to expand. The plus turns to a minus over a half turn
- Sound: short Web Audio tones on expand, collapse and outbound links. No audio
  files. Header toggle, saved to `localStorage`
- Haptics: `navigator.vibrate` on the same events, independent of the sound
  toggle. Android Chrome only, iOS Safari has never supported it
- Light/dark toggle, saved, follows the system by default, drives `theme-color`
- All motion off under `prefers-reduced-motion`

## Deploying

One HTML file plus one image. GitHub Pages, Netlify, Vercel, any static host.
