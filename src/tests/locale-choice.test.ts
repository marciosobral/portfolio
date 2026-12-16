import { describe, expect, it } from 'vitest';

import { suggestedLocale } from '@/i18n/locale-choice';

describe('suggestedLocale', () => {
  it('suggests the visitor language when the page is in the other one', () => {
    expect(suggestedLocale(['en-US', 'en'], 'pt-BR')).toBe('en-US');
    expect(suggestedLocale(['pt-BR', 'pt'], 'en-US')).toBe('pt-BR');
  });

  it('matches other regions of a supported language', () => {
    expect(suggestedLocale(['en-GB'], 'pt-BR')).toBe('en-US');
    expect(suggestedLocale(['pt'], 'en-US')).toBe('pt-BR');
  });

  it('uses the first supported language in the browser order', () => {
    expect(suggestedLocale(['es', 'en', 'pt-BR'], 'pt-BR')).toBe('en-US');
  });

  it('suggests nothing when the page already fits', () => {
    expect(suggestedLocale(['pt-BR', 'en-US'], 'pt-BR')).toBeNull();
  });

  it('suggests nothing when no browser language is supported', () => {
    expect(suggestedLocale(['es-ES', 'fr'], 'en-US')).toBeNull();
    expect(suggestedLocale([], 'en-US')).toBeNull();
  });
});
