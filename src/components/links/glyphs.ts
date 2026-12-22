import type { Glyph } from '@/components/band/glyph';

// Adapted from Lucide (ISC License, https://lucide.dev/license).
export const glyphs = {
  portfolio: {
    fill: 'M4 6h16a2 2 0 0 1 2 2v10a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-10a2 2 0 0 1 2 -2Z',
    stroke: 'M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2',
    cut: { path: 'M8 6.8V20M16 6.8V20', width: 1.4 },
  },
  email: {
    fill: 'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-16a2 2 0 0 1 -2 -2v-12a2 2 0 0 1 2 -2Z',
    cut: { path: 'M2 7.5L11 13.2a2 2 0 0 0 2 0L22 7.5', width: 1.7 },
  },
  linkedin: {
    fill: 'M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6zM2 9h4v12H2zM2 4a2 2 0 1 0 4 0a2 2 0 1 0 -4 0Z',
    edges: { x: [2, 6, 10, 14, 18, 22], y: [2, 6, 9, 21] },
  },
  github: {
    fill: 'M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4',
    stroke: 'M9 18c-4.51 2-5-2-7-2',
  },
} satisfies Record<string, Glyph>;

export type LinkId = keyof typeof glyphs;
