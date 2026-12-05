import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { isProduction } from '@/config/site';
import { pageMetadata } from '@/lib/metadata';

import { ThrowOnMount } from './throw-on-mount';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/error', 'error', { noindex: true });
}

// Lets the error screen be checked outside production; production gets a 404.
export default function ErrorTestPage() {
  if (isProduction) notFound();
  return <ThrowOnMount />;
}
