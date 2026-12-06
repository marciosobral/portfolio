'use client';

import { useRef } from 'react';

import { site } from '@/config/site';
import { useMountEffect } from '@/hooks/use-mount-effect';
import { Link } from '@/i18n/navigation';

import { BandField } from './band-field';
import { releaseEntrance } from './entrance';
import { followScroll } from './follow-scroll';
import { LanguageTheme } from './language-theme';

type BandProps = {
  mode: 'home' | 'compact';
  titleId?: string;
};

export function Band({ mode, titleId }: BandProps) {
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useMountEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return releaseEntrance(header);
  });

  useMountEffect(() => {
    const header = headerRef.current;
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    if (mode !== 'home' || !header || !panel || !canvas) return;
    return followScroll({
      header,
      panel,
      canvas,
      title: titleId ? document.getElementById(titleId) : null,
    });
  });

  return (
    <>
      <header
        ref={headerRef}
        data-mode={mode}
        data-brand={mode === 'compact' ? 'on' : 'off'}
        className='group sticky top-0 z-40 -mb-(--band-height,var(--band-full)) h-(--band-height,var(--band-full)) w-full overflow-hidden bg-band data-[mode=compact]:-mb-(--band-min) data-[mode=compact]:h-(--band-min)'
      >
        <BandField
          panelRef={panelRef}
          canvasRef={canvasRef}
          pairs={mode === 'home'}
          className='group-data-[mode=compact]:translate-y-[calc((var(--band-min)-var(--band-full))/2)]'
          canvasClassName='group-data-[mode=compact]:mask-[linear-gradient(to_right,transparent_0_160px,#000_320px)]'
        />
        <Link
          href='/'
          className='invisible absolute top-[calc((var(--band-min)-32px)/2)] left-5 translate-y-1 bg-band p-1 type-label-base text-on-band opacity-0 transition-[opacity,translate,visibility] duration-200 focus-visible:outline focus-visible:outline-on-band group-data-[brand=on]:visible group-data-[brand=on]:translate-y-0 group-data-[brand=on]:opacity-100 md:left-7'
        >
          {site.author}
        </Link>
        <div className='absolute top-[calc((var(--band-min)-28px)/2)] right-6'>
          <LanguageTheme />
        </div>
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
