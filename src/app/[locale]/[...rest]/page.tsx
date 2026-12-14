import { notFound } from 'next/navigation';

// notFound() always throws, so instant validation can never render this page.
export const instant = false;

export default function CatchAllPage() {
  notFound();
}
