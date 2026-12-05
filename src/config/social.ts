import type { AppLocale } from '@/i18n/routing';

export const emails = {
  'en-US': 'me@marciosobral.com',
  'pt-BR': 'contato@marciosobral.com',
} satisfies Record<AppLocale, string>;

export const profiles = {
  linkedin: {
    label: 'LinkedIn',
    url: 'https://www.linkedin.com/in/marciosobral',
  },
  github: { label: 'GitHub', url: 'https://github.com/marciosobral' },
  repository: {
    label: 'Portfolio',
    url: 'https://github.com/marciosobral/portfolio',
  },
  discord: { label: 'Discord', url: 'https://discord.com/users/marciosobral' },
} as const;
