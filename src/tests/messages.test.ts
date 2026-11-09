import { describe, expect, it } from 'vitest';

import en from '#messages/en-US.json';
import pt from '#messages/pt-BR.json';

function leaves(value: unknown, prefix = ''): Array<[string, unknown]> {
  if (typeof value !== 'object' || value === null) return [[prefix, value]];
  return Object.entries(value).flatMap(([key, child]) =>
    leaves(child, prefix ? `${prefix}.${key}` : key),
  );
}

describe('message catalogs', () => {
  it('have exactly the same keys in every locale', () => {
    const keys = (catalog: unknown) =>
      leaves(catalog)
        .map(([key]) => key)
        .sort();
    expect(keys(pt)).toEqual(keys(en));
  });

  it.each([
    ['en-US', en],
    ['pt-BR', pt],
  ] as const)('%s has only non-empty strings', (_locale, catalog) => {
    const invalid = leaves(catalog)
      .filter(([, value]) => typeof value !== 'string' || value.trim() === '')
      .map(([key]) => key);
    expect(invalid).toEqual([]);
  });
});
