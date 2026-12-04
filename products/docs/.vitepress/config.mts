import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'docs',
  description: 'docs',
  srcExclude: ['README.md'],
  themeConfig: {
    nav: [{ text: 'Home', link: '/' }],
    sidebar: [{ text: 'Guide', items: [{ text: 'Getting Started', link: '/getting-started' }] }],
  },
})
