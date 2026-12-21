# URN Smith Product Docs

This directory contains the docs that humans and AI agents use to understand the [URN Smith product](../urn-smith/README.md).

## Contents

- [`index.md`](index.md) is the home page of the product docs site and links each page.
- [`.vitepress/config.mts`](.vitepress/config.mts) configures the VitePress site.
- [`.vitepress/theme/brand.css`](.vitepress/theme/brand.css) sets the URN Smith colors and fonts in the theme of the product docs.
- [`.vitepress/theme/index.ts`](.vitepress/theme/index.ts) adds the global stylesheet to the default VitePress theme of the product docs.
- [`.vitepress/theme/style.css`](.vitepress/theme/style.css) is the global stylesheet of the product docs, with Tailwind CSS and the ui-sdk styles.
- [`public/`](public/README.md) holds the logos and the icon of the product docs site.
- [`package.json`](package.json) holds the VitePress scripts of the product docs site.
- [`vercel.json`](vercel.json) holds the Vercel build settings of the product docs site.

## Dependencies

- [VitePress](https://vitepress.dev/) 1.6.4
- [vitepress-sidebar](https://vitepress-sidebar.cdget.com/) 1.41.0, which lists each page of the product docs in the sidebar, as the home page orders them
- [Tailwind CSS](https://tailwindcss.com/) 4.3.5
- [ui-sdk](https://ui-sdk.dev/) 0.1.0-beta.24, with [a knowledge page](../../knowledge/ui-sdk.md) on what to read first
