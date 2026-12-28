'use client';

import { useTranslations } from 'next-intl';

import { cx } from '@/lib/cx';

type ExpandToggleProps = {
  onToggle: () => void;
};

const arrowClassName =
  'origin-center rotate-[calc(var(--band-wide)*180deg)] transition-[translate] duration-(--motion-quick) ease-out transform-fill motion-reduce:transition-none';

// Lucide's maximize-2. Each arrow turned half way draws minimize-2, so the icon turns along with the band.
function ExpandIcon() {
  return (
    <svg
      aria-hidden
      viewBox='0 0 24 24'
      fill='none'
      stroke='currentColor'
      strokeWidth={1.5}
      strokeLinecap='round'
      strokeLinejoin='round'
      className='size-3.5 overflow-visible'
    >
      <path
        d='M15 3h6v6M21 3l-7 7'
        className={cx(
          arrowClassName,
          'group-hover/expand:translate-x-px group-hover/expand:-translate-y-px group-data-expanded:group-hover/expand:translate-0',
        )}
      />
      <path
        d='M9 21H3v-6M3 21l7-7'
        className={cx(
          arrowClassName,
          'group-hover/expand:-translate-x-px group-hover/expand:translate-y-px group-data-expanded:group-hover/expand:translate-0',
        )}
      />
    </svg>
  );
}

export function ExpandToggle({ onToggle }: ExpandToggleProps) {
  const t = useTranslations('shell');

  return (
    <div
      data-band-enter
      className='absolute -left-1 flex bg-band p-1 transition-[opacity,visibility] duration-(--motion-quick) group-data-[brand=on]:invisible group-data-[brand=on]:opacity-0'
    >
      <button
        type='button'
        onClick={onToggle}
        className='group/expand -m-2 inline-flex items-center justify-center p-2 text-on-band focus-visible:outline focus-visible:outline-on-band'
      >
        <span className='fill-hover inline-flex size-5 items-center justify-center before:bg-on-band group-hover/expand:text-band group-hover/expand:before:origin-top group-hover/expand:before:scale-y-100'>
          <span className='sr-only group-data-expanded:hidden'>
            {t('expandBand')}
          </span>
          <span className='sr-only hidden group-data-expanded:inline'>
            {t('collapseBand')}
          </span>
          <ExpandIcon />
        </span>
      </button>
    </div>
  );
}
