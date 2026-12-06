import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

import { themeColors } from '@/theme/config';

const css = readFileSync(
  resolve(process.cwd(), 'src/styles/tokens.css'),
  'utf8',
);

function block(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start < 0) throw new Error(`Missing block ${selector}`);
  const end = css.indexOf('}', start);
  return css.slice(start, end);
}

const blocks = {
  light: block(":root,\n[data-theme='flexoki'][data-mode='light']"),
  dark: block("[data-theme='flexoki'][data-mode='dark']"),
};

function token(source: string, name: string): string {
  const match = source.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6});`));
  if (!match?.[1]) throw new Error(`Missing token --${name}`);
  return match[1];
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((index) => {
    const value = Number.parseInt(hex.slice(index, index + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  const [r = 0, g = 0, b = 0] = channels;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return ((light ?? 0) + 0.05) / ((dark ?? 0) + 0.05);
}

describe.each(['light', 'dark'] as const)('Flexoki %s', (mode) => {
  const source = blocks[mode];
  const background = token(source, 'background');

  it.each(['foreground', 'text-muted', 'text-soft', 'text-faint'])(
    '%s on background meets WCAG AA for text',
    (name) => {
      expect(contrast(token(source, name), background)).toBeGreaterThanOrEqual(
        4.5,
      );
    },
  );

  it('on-accent on accent meets WCAG AA for text', () => {
    expect(
      contrast(token(source, 'on-accent'), token(source, 'accent')),
    ).toBeGreaterThanOrEqual(4.5);
  });

  it('on-band on band meets WCAG AA for text', () => {
    expect(
      contrast(token(source, 'on-band'), token(source, 'band')),
    ).toBeGreaterThanOrEqual(4.5);
  });
});

it('system dark matches the dark theme', () => {
  const tokens = (source: string) =>
    source.match(/--[\w-]+:\s*#[0-9a-fA-F]+;/g);
  expect(tokens(block(':root:not([data-mode])'))).toEqual(tokens(blocks.dark));
});

it.each(['light', 'dark'] as const)(
  'theme-color for %s matches the band',
  (mode) => {
    expect(themeColors[mode]).toBe(token(blocks[mode], 'band'));
  },
);
