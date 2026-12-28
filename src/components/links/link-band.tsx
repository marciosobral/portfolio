'use client';

import { type RefObject, useRef } from 'react';

import { BandField } from '@/components/band/band-field';
import type { FieldHandle } from '@/components/band/field';
import { LanguageTheme } from '@/components/band/language-theme';
import { useBandMount } from '@/components/band/use-band-mount';
import { LocaleSwap } from '@/components/layout/locale-swap';
import { site } from '@/config/site';

type LinkBandProps = {
  role: string;
  fieldRef: RefObject<FieldHandle | null>;
};

export function LinkBand({ role, fieldRef }: LinkBandProps) {
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useBandMount(headerRef);

  return (
    <div className='relative z-(--z-band) min-h-75 flex-1 md:min-h-95'>
      {/* Apart from the flex item: Chromium measures that one before it grows. */}
      <div className='@container-size absolute inset-0'>
        <header
          ref={headerRef}
          data-band='fill'
          className='absolute -inset-x-(--band-bleed) top-0 bg-band selection:bg-on-band selection:text-band'
        >
          <LocaleSwap name='band' live>
            {/* The name travels from below the band, so it must show outside. */}
            <div className='absolute inset-0 overflow-hidden bg-band text-on-band has-data-traveling:overflow-visible'>
              <div className='absolute inset-0 overflow-hidden'>
                <BandField
                  panelRef={panelRef}
                  canvasRef={canvasRef}
                  fieldRef={fieldRef}
                  pairs
                  maskClassName='mask-band-corner'
                />
              </div>
              <div className='absolute inset-x-(--band-bleed) top-0 flex h-(--band-min) items-center justify-end pr-6'>
                <LanguageTheme />
              </div>
              <div
                data-band-text
                data-name-travel
                className='absolute inset-x-(--band-bleed) bottom-[calc(100%-100cqh)] flex flex-col gap-1 pb-5.5 pl-6 md:gap-2 md:pb-7.5 md:pl-8'
              >
                <h1 className='-ml-0.5 type-display-name-mobile md:type-display-name'>
                  {site.author}
                </h1>
                <p className='type-body-lead-mobile md:type-body-lead'>
                  {role}
                </p>
              </div>
            </div>
          </LocaleSwap>
        </header>
      </div>
    </div>
  );
}
