'use client';

import { MoonIcon, SunIcon } from '@phosphor-icons/react/ssr';
import { useTranslations } from 'next-intl';
import type { MouseEvent } from 'react';

import { cx } from '@/lib/cx';

import { applyMode, currentMode, storeMode } from './dom';
import { runThemeTransition } from './transitions';

type ThemeToggleProps = {
  className?: string;
};

function transitionOrigin(event: MouseEvent<HTMLButtonElement>) {
  // Keyboard activation reports (0, 0); start the reveal from the button instead.
  if (event.detail === 0) {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  return { x: event.clientX, y: event.clientY };
}

export function ThemeToggle({ className }: ThemeToggleProps) {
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
      className={cx(
        '-m-2 inline-flex items-center justify-center p-2 text-on-band transition-opacity hover:opacity-75 focus-visible:outline focus-visible:outline-on-band',
        className,
      )}
    >
      <SunIcon aria-hidden size={14} className='hidden dark:block' />
      <MoonIcon aria-hidden size={14} className='block dark:hidden' />
    </button>
  );
}
