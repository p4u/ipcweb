# Design system

**Direction: an official gazette, not a campaign.** White paper, black ink, ruled registers. Nothing decorates;
the only images are the logo, people's photos, video stills and a chamber of 300 seats drawn from the constitution.

## Rules
- **Equal weight.** One type family, IBM Plex Sans, drawn for Latin, Arabic and Hebrew together, so no script looks
  like the guest. Languages sit side by side in the top bar, each in its own script. RTL is a mirror, never a variant.
- **The double rule** (`6px double`, two equal lines) is the signature: under the masthead and above every `.band`.
  It is the only ornament. Hairlines (`--hair`) separate rows; a single ink line opens a list.
- **Neutral colour.** Ink and paper plus one accent, aubergine, which belongs to neither flag. Never add blue,
  green, red or black-white-green-red combinations, flags, or photos of holy sites. The logo is the only place
  the flags appear; it is used on white only (its white areas are transparent).
- **Registers, not cards.** Lists are ruled rows with the date first (`.rows`, `.people`, `.ways`, `.faq`).
  No shadows, no rounded cards, corners 2px at most, no gradients, no label above a heading.
- **Bands.** A section is a `.band`: heading in a 15rem side column from 62rem up, stacked below that.
- Running text is capped at `--measure`; the page at `--page`. Use CSS logical properties only.

## Tokens (`src/styles/global.css`, `:root`)
| Token | Value | Use |
| --- | --- | --- |
| `--paper` / `--wash` | `#fff` / `#f2f2f0` | page / language bar, sign-up panel |
| `--ink` / `--ink-soft` | `#15171c` / `#4b4f58` | text, rules, footer / secondary text (8:1 on paper) |
| `--hair` | `#d5d6da` | row separators only, never text |
| `--accent` / `--accent-deep` / `--accent-wash` | `#5a2757` / `#3f173d` / `#f4edf3` | links, primary button, focus / hover / notices |
| `--page` / `--measure` / `--gutter` / `--gap` | `76rem` / `42rem` / fluid / fluid | widths and section spacing |
| `--leading` / `--track` | 1.6 and -0.015em (Latin), 1.85 (Arabic), 1.7 (Hebrew), tracking 0 | set per `lang` |

Type: body 17px/400; headings 600 only (h1 fluid 1.9-3rem, h2 1.35-1.7rem, h3 1.125rem). Weights 400 and 600, one
Latin italic. Breakpoints: 40, 46, 52, 62rem. Buttons: `.btn` (accent) and `.btn.line` (ink outline), 44px high.

## Behaviour
- Works without JavaScript: menu open, lists complete, videos link to YouTube, forms post. `html.js` enables the
  collapsed menu, search fields (`data-needs-js`), click-to-load video and local event time.
- `data-end` marks event times; the script adds `.is-past` and CSS (`.only-upcoming`, `.only-past`, `.none`) does the rest.
- Text shown in English on an Arabic or Hebrew page carries `lang="en" dir="ltr"` (`original()` in `src/lib/content.ts`).
- Fonts are subset by `unicode-range`; `Base.astro` preloads the script of the page language only.
- The logo and icons come from `src/assets/logo-original.jpg` (lettering removed, white made transparent, 3x upscale);
  `public/og.png` is a static 1200x630 card.
