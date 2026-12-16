'use client';

import { useRef } from 'react';

import { LocaleSwap } from '@/components/layout/locale-swap';
import { site } from '@/config/site';
import { useMountEffect, useMountLayoutEffect } from '@/hooks/use-mount-effect';
import { Link } from '@/i18n/navigation';
import { markPageEnter } from '@/motion/page-enter';

import { BandField } from './band-field';
import { releaseEntrance } from './entrance';
import { followScroll } from './follow-scroll';
import { growFromCompact } from './grow';
import { LanguageTheme } from './language-theme';

type BandProps = {
  mode: 'home' | 'compact';
  titleId?: string;
};

export function Band({ mode, titleId }: BandProps) {
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useMountLayoutEffect(markPageEnter);

  useMountEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return releaseEntrance(header);
  });

  useMountLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return growFromCompact(header, mode);
  });

  useMountLayoutEffect(() => {
    const header = headerRef.current;
    if (mode !== 'home' || !header) return;
    return followScroll({
      header,
      title: titleId ? document.getElementById(titleId) : null,
    });
  });

  return (
    <>
      <LocaleSwap name='band' live>
        <header
          ref={headerRef}
          data-band={mode}
          data-brand={mode === 'compact' ? 'on' : 'off'}
          className='group sticky top-0 z-40 -mb-(--band-height) h-(--band-height) w-full overflow-hidden bg-band [--band-height:var(--band-full)] data-[band=compact]:[--band-height:var(--band-min)] data-[band=compact]:[--band-progress:1]'
        >
          <BandField
            panelRef={panelRef}
            canvasRef={canvasRef}
            pairs={mode === 'home'}
          />
          <div className='absolute inset-x-0 top-0 flex h-(--band-min) items-center justify-between pr-6 pl-5 max-[12rem]:px-0 md:pl-7'>
            <Link
              href='/'
              className='invisible translate-y-1 bg-band p-1 type-label-base text-on-band opacity-0 transition-[opacity,translate,visibility] duration-200 focus-visible:outline focus-visible:outline-on-band group-data-[brand=on]:visible group-data-[brand=on]:translate-y-0 group-data-[brand=on]:opacity-100'
            >
              {site.author}
            </Link>
            <LanguageTheme />
          </div>
        </header>
      </LocaleSwap>
      <div
        aria-hidden
        className={
          mode === 'compact'
            ? 'h-(--band-min) shrink-0'
            : 'h-(--band-full) shrink-0'
        }
      />
    </>
  );
}
