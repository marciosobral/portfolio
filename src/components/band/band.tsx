'use client';

import { useRef } from 'react';

import { LocaleSwap } from '@/components/layout/locale-swap';
import { site } from '@/config/site';
import { useMountEffect, useMountLayoutEffect } from '@/hooks/use-mount-effect';
import { Link } from '@/i18n/navigation';
import { markPageEnter } from '@/motion/page-enter';

import { BandField } from './band-field';
import { releaseEntrance } from './entrance';
import { collapseOnLeave, finishCollapse, toggleExpanded } from './expand';
import { ExpandToggle } from './expand-toggle';
import { followScroll } from './follow-scroll';
import { growFromCompact } from './grow';
import { LanguageTheme } from './language-theme';
import { keepTopTint } from './top-tint';

type BandProps = {
  mode: 'home' | 'compact';
  titleId?: string;
};

export function Band({ mode, titleId }: BandProps) {
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useMountLayoutEffect(markPageEnter);
  useMountEffect(keepTopTint);

  useMountEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return releaseEntrance(header);
  });

  useMountLayoutEffect(() => {
    const header = headerRef.current;
    if (mode !== 'home' || !header) return;
    return collapseOnLeave(header);
  });

  useMountLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return finishCollapse(header, mode);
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

  const toggle = () => {
    if (headerRef.current) toggleExpanded(headerRef.current);
  };

  return (
    <>
      <header
        ref={headerRef}
        data-band={mode}
        data-brand={mode === 'compact' ? 'on' : 'off'}
        className='group sticky top-0 z-40 -mx-(--band-bleed) w-[calc(100%+var(--band-bleed)*2)] bg-band selection:bg-on-band selection:text-band data-[band=compact]:[--band-progress:1]'
      >
        {/* Inside the header: WebKit misplaces the live image of a sticky element once the page is scrolled. */}
        <LocaleSwap name='band' live>
          <div className='absolute inset-0 overflow-hidden bg-band'>
            <BandField
              panelRef={panelRef}
              canvasRef={canvasRef}
              pairs={mode === 'home'}
            />
            <div className='absolute inset-x-(--band-bleed) top-0 flex h-(--band-min) items-center justify-between pr-6 pl-5 max-[12rem]:px-0 md:pl-7'>
              <div className='relative flex items-center'>
                <Link
                  href='/'
                  className='invisible translate-y-1 bg-band p-1 type-label-base text-on-band opacity-0 transition-[opacity,translate,visibility] duration-200 focus-visible:outline focus-visible:outline-on-band group-data-[brand=on]:visible group-data-[brand=on]:translate-y-0 group-data-[brand=on]:opacity-100'
                >
                  {site.author}
                </Link>
                {mode === 'home' && <ExpandToggle onToggle={toggle} />}
              </div>
              <LanguageTheme />
            </div>
          </div>
        </LocaleSwap>
      </header>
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
