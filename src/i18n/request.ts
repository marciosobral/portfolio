import { notFound } from 'next/navigation';
import * as rootParams from 'next/root-params';
import { hasLocale } from 'next-intl';
import { getRequestConfig } from 'next-intl/server';

import { getCatalog } from './messages';
import { routing } from './routing';

export default getRequestConfig(async ({ locale: override }) => {
  const value = override ?? (await rootParams.locale());
  if (!hasLocale(routing.locales, value)) notFound();

  return {
    locale: value,
    messages: getCatalog(value),
  };
});
