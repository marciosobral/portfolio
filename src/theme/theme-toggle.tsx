'use client';

import { MoonIcon, SunIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';

import { cx } from '@/lib/cx';

import { applyMode, currentMode, storeMode } from './dom';
import { runThemeTransition } from './transitions';

const iconClassName =
  'size-3.5 transition-[rotate,scale,opacity] duration-(--motion-enter) ease-(--motion-ease) motion-reduce:transition-none';

function transitionOrigin(event: MouseEvent<HTMLButtonElement>) {
  // Keyboard activation reports (0, 0); start the reveal from the button instead.
  if (event.detail === 0) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  return { x: event.clientX, y: event.clientY };
}

export function ThemeToggle() {
  const t = useTranslations('shell');

  const toggle = (event: MouseEvent<HTMLButtonElement>) => {
    const next = currentMode() === 'dark' ? 'light' : 'dark';
    storeMode(next);
    runThemeTransition(() => applyMode(next), transitionOrigin(event));
  };

  return (
    <button
      type='button'
      onClick={toggle}
      className='group/theme -m-2 inline-flex items-center justify-center p-2 text-on-band focus-visible:outline focus-visible:outline-on-band'
    >
      <span className='fill-hover inline-flex size-5 items-center justify-center before:bg-on-band group-hover/theme:text-band group-hover/theme:before:origin-top group-hover/theme:before:scale-y-100'>
        <span className='sr-only dark:hidden'>{t('themeToDark')}</span>
        <span className='sr-only hidden dark:inline'>{t('themeToLight')}</span>
        <span className='grid transition-[rotate] duration-(--motion-enter) ease-(--motion-ease) *:col-start-1 *:row-start-1 group-hover/theme:-rotate-15 motion-reduce:transition-none dark:group-hover/theme:rotate-45'>
          <SunIcon
            aria-hidden
            strokeWidth={1.5}
            className={cx(
              iconClassName,
              '-rotate-90 scale-0 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100',
            )}
          />
          <MoonIcon
            aria-hidden
            strokeWidth={1.5}
            className={cx(
              iconClassName,
              'dark:rotate-90 dark:scale-0 dark:opacity-0',
            )}
          />
        </span>
      </span>
    </button>
  );
}
