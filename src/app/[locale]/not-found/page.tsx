import type { Metadata } from 'next';

import NotFound from '@/app/[locale]/not-found';

export const metadata: Metadata = { robots: { index: false, follow: false } };

export default function NotFoundPage() {
  return <NotFound />;
}
