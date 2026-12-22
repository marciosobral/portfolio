import type { AppLocale } from '@/i18n/routing';

export const email = 'me@marciosobral.com';

export const resume = {
  'en-US': '/resume-marcio-sobral.pdf',
  'pt-BR': '/curriculo-marcio-sobral.pdf',
} satisfies Record<AppLocale, string>;

export const profiles = {
  linkedin: {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/marciosobral',
    display: 'linkedin.com/in/marciosobral',
    handle: 'in/marciosobral',
  },
  github: {
    label: 'GitHub',
    url: 'https://github.com/marciosobral',
    handle: '@marciosobral',
  },
  repository: {
    label: 'Portfolio',
    url: 'https://github.com/marciosobral/portfolio',
  },
} as const;
