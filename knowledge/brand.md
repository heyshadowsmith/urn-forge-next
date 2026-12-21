# Brand

The docs sites and the READMEs show the URN Smith brand: the Proof palette, its fonts and its logos.

## Palette

The `.vitepress/theme/brand.css` file of each site maps the Proof palette onto the theme variables of VitePress.
The `style.css` file of the site loads it last, as [ui-sdk](ui-sdk.md#styles) tells.

| Part | Light | Dark |
| --- | --- | --- |
| Background | soft gray `#e8e8e4` | charcoal `#292929` |
| Text | charcoal `#1c1c1a` | off-white `#f2f2ee` |
| Links | deep green `#3a6600` | chartreuse `#acff1f` |
| Brand button | chartreuse text on charcoal | charcoal text on chartreuse |

The file also sets the `tip`, `note`, `important`, `warning` and `danger` colors in each mode.
Buttons have square corners, with a 4px radius.

## Fonts

The `head` of the `.vitepress/config.mts` file of each site loads the fonts from Google Fonts:

- IBM Plex Sans, in weights 400 and 600, for the text.
- IBM Plex Sans Condensed, in weight 700, for the name and the text of the hero on the home page.
- JetBrains Mono, in weights 400 and 500, for code.

## Logos

The `public/` folder of each site holds its logo files, and the site serves them at its root.

- The nav bar of each site shows the `urn:smith` wordmark, in charcoal on a light page and in off-white on a dark page.
  The knowledge site adds the title Knowledge beside it, and the product docs site shows only the wordmark.
- The favicon of each site is the `u:s` mark on charcoal.
- The home page of the product docs shows the `u:s` mark as its hero image, in light and dark versions.

The [root README](https://github.com/heyshadowsmith/urn-forge-next/blob/main/README.md) and the [product README](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/urn-smith/README.md) start with the wordmark as a banner above the H1.
The banner is a `<picture>` block that picks the light or the dark wordmark from `products/docs/public/` by the color scheme of the reader.
`docs-check` accepts one such block before the H1 of a README, as [Documentation](documentation.md#layers) tells.

## Two copies

Each site keeps its own copy of `brand.css` and of its `public/` files.
A site builds only when a file in its own folder changes, as [Skipped builds](deployment.md#skipped-builds) tells.
So a change to the brand changes the two copies in the same pull request.

## Command colors

On a terminal, the `urn-smith` command shows its output in color, as [the product docs](https://github.com/heyshadowsmith/urn-forge-next/blob/main/products/docs/domain-contracts.md#colors) tell.
It uses the 16 colors of the terminal, not the Proof palette.
