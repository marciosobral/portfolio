export const site = {
  author: 'Márcio Sobral',
  copyrightYear: 2026,
  url: process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000',
};

export const isProduction = process.env.VERCEL_ENV === 'production';
