'use client';

import { useRef } from 'react';

import { site } from '@/config/site';
import { useMountEffect } from '@/hooks/use-mount-effect';
import { Link } from '@/i18n/navigation';

import { BandField } from './band-field';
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
  const toolsRef = useRef<HTMLDivElement>(null);

  useMountEffect(() => {
    const header = headerRef.current;
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    const tools = toolsRef.current;
    if (mode !== 'home' || !header || !panel || !canvas || !tools) return;
    return followScroll({
      header,
      panel,
      canvas,
      tools,
      title: titleId ? document.getElementById(titleId) : null,
    });
  });

  return (
    <>
      <header
        ref={headerRef}
        data-mode={mode}
        data-brand={mode === 'compact' ? 'on' : 'off'}
        className='group fixed inset-x-0 top-0 z-40 mx-auto h-(--band-full) overflow-hidden bg-band data-[mode=compact]:h-(--band-min) md:max-w-band'
      >
        <BandField
          panelRef={panelRef}
          canvasRef={canvasRef}
          className='group-data-[mode=compact]:translate-y-[calc((var(--band-min)_-_var(--band-full))/2)]'
          canvasClassName='group-data-[mode=compact]:[mask-image:linear-gradient(to_right,transparent_0_160px,#000_320px)]'
        />
        <Link
          href='/'
          className='invisible absolute top-[calc((var(--band-min)_-_32px)/2)] left-5 translate-y-1 bg-band p-1 type-label-base text-on-band opacity-0 transition-[opacity,translate,visibility] duration-200 focus-visible:outline focus-visible:outline-on-band group-data-[brand=on]:visible group-data-[brand=on]:translate-y-0 group-data-[brand=on]:opacity-100 md:left-7'
        >
          {site.author}
        </Link>
        <div
          ref={toolsRef}
          className='absolute top-6 right-6 group-data-[mode=compact]:top-[calc((var(--band-min)_-_28px)/2)]'
        >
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
