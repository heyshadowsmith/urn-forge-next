# URN Smith Knowledge

This directory contains the knowledge that humans and AI agents use to make [URN Smith products](../products/README.md) and to keep them in working order.

## Contents

- [`index.md`](index.md) is the home page of the knowledge site and links each page.
- [`.vitepress/config.mts`](.vitepress/config.mts) configures the VitePress site.
- [`.vitepress/theme/brand.css`](.vitepress/theme/brand.css) sets the URN Smith colors, fonts and button corners of the site, as [the brand page](brand.md) tells.
- [`.vitepress/theme/index.ts`](.vitepress/theme/index.ts) extends the default VitePress theme with the global stylesheet.
- [`.vitepress/theme/style.css`](.vitepress/theme/style.css) loads Tailwind CSS and the ui-sdk styles in their layers, then the brand styles.
- [`public/`](public/README.md) holds the logo and the icon that the site serves.
- [`package.json`](package.json) holds the `dev`, `build` and `preview` scripts of the site.
- [`vercel.json`](vercel.json) holds the Vercel build settings of the site.

## Dependencies

- [VitePress](https://vitepress.dev/) 1.6.4
- [vitepress-sidebar](https://vitepress-sidebar.cdget.com/) 1.41.0, which builds the sidebar from the pages in the order of the index
- [Tailwind CSS](https://tailwindcss.com/) 4.3.5
- [ui-sdk](https://ui-sdk.dev/) 0.1.0-beta.24: read [the ui-sdk page](ui-sdk.md) before you use it
