import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'knowledge',
  description: 'knowledge',
  srcExclude: ['README.md'],
  vite: {
    plugins: [tailwindcss()],
  },
  themeConfig: {
    nav: [{ text: 'Home', link: '/' }],
    sidebar: [{ text: 'Guide', items: [{ text: 'Getting Started', link: '/getting-started' }] }],
  },
})
