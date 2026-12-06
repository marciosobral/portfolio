'use client';

import { MoonIcon, SunIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';

import { applyMode, currentMode, storeMode } from './dom';
import { runThemeTransition } from './transitions';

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
      aria-label={t('toggleTheme')}
      className='group/theme -m-2 inline-flex items-center justify-center p-2 text-on-band focus-visible:outline focus-visible:outline-on-band'
    >
      <span className='relative isolate inline-flex size-5 items-center justify-center transition-colors duration-200 ease-out before:absolute before:inset-0 before:-z-10 before:origin-bottom before:scale-y-0 before:bg-on-band before:transition-transform before:duration-200 before:ease-out motion-reduce:before:transition-none group-hover/theme:text-band group-hover/theme:before:origin-top group-hover/theme:before:scale-y-100'>
        <SunIcon
          aria-hidden
          size={14}
          strokeWidth={1.5}
          className='hidden dark:block'
        />
        <MoonIcon
          aria-hidden
          size={14}
          strokeWidth={1.5}
          className='block dark:hidden'
        />
      </span>
    </button>
  );
}
