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
      title: 'URN Smith',
      description: 'Write a domain contract, and URN Smith builds and grades the code of the domain.',
      srcExclude: ['README.md'],
      vite: {
        plugins: [tailwindcss()],
      },
      themeConfig: {
        nav: [{ text: 'Home', link: '/' }],
      },
    },
    {
      documentRootPath: relative(process.cwd(), site) || '/',
      useTitleFromFileHeading: true,
      excludeByGlobPattern: ['README.md'],
      sortMenusByCustomFunction: (a, b) => rank(a.fileName, a.isDirectory) - rank(b.fileName, b.isDirectory),
    },
  ),
)
