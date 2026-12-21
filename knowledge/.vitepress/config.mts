import tailwindcss from '@tailwindcss/vite'
import { readFileSync } from 'node:fs'
import { relative } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitepress'
import { withSidebar } from 'vitepress-sidebar'

const site = fileURLToPath(new URL('..', import.meta.url))
const order = [...readFileSync(new URL('../index.md', import.meta.url), 'utf8').matchAll(/^- \[[^\]]+\]\(([^)]+)\.md\)$/gmu)].map((match) => match[1])
const rank = (name: string, folder: boolean): number => order.indexOf(folder ? `${name}/index` : name.replace(/\.md$/u, ''))

export default defineConfig(
  withSidebar(
    {
      title: 'URN Smith Knowledge',
      description: 'How humans and AI agents make URN Smith.',
      srcExclude: ['README.md'],
      head: [
        ['link', { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }],
        ['link', { rel: 'preconnect', href: 'https://fonts.googleapis.com' }],
        ['link', { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' }],
        ['link', { rel: 'stylesheet', href: 'https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Condensed:wght@700&family=IBM+Plex+Sans:wght@400;600&family=JetBrains+Mono:wght@400;500&display=swap' }],
      ],
      vite: {
        plugins: [tailwindcss()],
      },
      themeConfig: {
        logo: { light: '/urn-smith-wordmark.svg', dark: '/urn-smith-wordmark-reverse.svg', alt: 'urn:smith' },
        siteTitle: 'Knowledge',
        nav: [{ text: 'Home', link: '/' }],
      },
    },
    {
      documentRootPath: relative(process.cwd(), site) || '/',
      useTitleFromFileHeading: true,
      useFolderTitleFromIndexFile: true,
      useFolderLinkFromIndexFile: true,
      excludeByGlobPattern: ['README.md', '0*.md'],
      sortMenusByCustomFunction: (a, b) => rank(a.fileName, a.isDirectory) - rank(b.fileName, b.isDirectory),
    },
  ),
)
