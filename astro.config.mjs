// @ts-check
import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// https://astro.build/config
export default defineConfig({
  site: 'https://alexisbahamonde172-lang.github.io',
  base: '/portal-editorial',
  vite: {
    plugins: [tailwindcss()],
  },
});
