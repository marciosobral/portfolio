import { cx } from '@/lib/cx';

type EdgeTicksProps = {
  position?: 'top' | 'bottom';
};

export function EdgeTicks({ position = 'top' }: EdgeTicksProps) {
  const stemOrigin = position === 'bottom' && 'origin-bottom';

  return (
    <span
      aria-hidden
      // Only the upper half: the full tick would hang past the page and add scroll.
      className={cx(
        'pointer-events-none absolute -left-px z-1 hidden w-[calc(100%+2px)] md:block',
        position === 'top'
          ? '-top-1.5 h-3.25'
          : 'bottom-0 h-1.75 overflow-hidden',
      )}
    >
      <span
        data-draw='down'
        className={cx('absolute inset-y-0 left-0 w-px bg-mark', stemOrigin)}
      />
      <span
        data-draw='across'
        className='absolute top-1.5 left-0 h-px w-1.75 origin-left bg-mark'
      />
      <span
        data-draw='down'
        className={cx('absolute inset-y-0 right-0 w-px bg-mark', stemOrigin)}
      />
      <span
        data-draw='across'
        className='absolute top-1.5 right-0 h-px w-1.75 origin-right bg-mark'
      />
    </span>
  );
}
