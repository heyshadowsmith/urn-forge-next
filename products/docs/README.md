# URN Forge Product Docs

This directory contains the docs that humans and AI agents use to understand the [URN Forge product](../urn-forge/README.md).

## Contents

- [`index.md`](index.md) is the home page of the product docs site and links each page.
- [`.vitepress/config.mts`](.vitepress/config.mts) configures the VitePress site.
- [`.vitepress/theme/index.ts`](.vitepress/theme/index.ts) adds the global stylesheet to the default VitePress theme of the product docs.
- [`.vitepress/theme/style.css`](.vitepress/theme/style.css) is the global stylesheet of the product docs, with Tailwind CSS and the ui-sdk styles.
- [`package.json`](package.json) holds the VitePress scripts of the product docs site.
- [`vercel.json`](vercel.json) holds the Vercel build settings of the product docs site.

## Tools

- [VitePress](https://vitepress.dev/) 1.6.4
- [Tailwind CSS](https://tailwindcss.com/) 4.3.5
- [ui-sdk](https://ui-sdk.dev/) 0.1.0-beta.24, with [a knowledge page](../../knowledge/ui-sdk.md) on what to read first
