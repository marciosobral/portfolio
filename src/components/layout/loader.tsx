import { site } from '@/config/site';

export function Loader() {
  return (
    <div
      aria-hidden
      className='loader pointer-events-none fixed inset-0 z-50 items-center justify-center bg-background'
    >
      <span className='type-wordmark-24 text-foreground'>{site.author}</span>
    </div>
  );
}
