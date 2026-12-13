import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';
import { coursePlugin } from './vite-plugin-course.ts';

// GitHub Pages serves project sites from /<repo>/. The deploy workflow sets
// BASE_PATH (for example "/semester1-study-hub/"); locally it stays "/".
function normaliseBase(raw: string | undefined): string {
  if (!raw) return '/';
  // Git Bash on Windows rewrites "/name/" into "C:/Program Files/Git/name/"; undo that.
  const cleaned = raw.replace(/^[A-Za-z]:[\\/]Program Files[\\/]Git/, '');
  return `/${cleaned.replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');
}
const base = normaliseBase(process.env.BASE_PATH);

export default defineConfig({
  base,
  plugins: [
    coursePlugin(),
    react(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-180.png', 'icon-192.png', 'icon-512.png'],
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,woff}'],
        navigateFallback: 'index.html',
        maximumFileSizeToCacheInBytes: 6 * 1024 * 1024,
      },
      manifest: {
        name: 'Semester 1 Study Hub',
        short_name: 'Study Hub',
        description: 'BCAD Year 1 Semester 1: lessons, practice tools, flashcards and mock exams, offline.',
        theme_color: '#4f46e5',
        background_color: '#ffffff',
        display: 'standalone',
        orientation: 'any',
        start_url: base,
        scope: base,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  build: { chunkSizeWarningLimit: 900 },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
