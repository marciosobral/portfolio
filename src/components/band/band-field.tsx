'use client';

import type { RefObject } from 'react';

import { useMountLayoutEffect } from '@/hooks/use-mount-effect';

import { createField } from './field';

type BandFieldProps = {
  panelRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  pairs: boolean;
};

export function BandField({ panelRef, canvasRef, pairs }: BandFieldProps) {
  useMountLayoutEffect(() => {
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    if (!panel || !canvas) return;
    const field = createField(canvas, panel, { pairs });
    return () => field.destroy();
  });

  return (
    <div
      ref={panelRef}
      aria-hidden
      data-band-panel
      className='absolute inset-x-0 top-0 h-(--band-full) translate-y-[calc((var(--band-height)-var(--band-full))/2)] will-change-transform'
    >
      <canvas
        ref={canvasRef}
        className='absolute inset-0 size-full mask-[linear-gradient(to_right,rgb(0_0_0/calc(1-var(--band-progress,0)*(1-var(--band-open))))_0_10rem,#000_20rem)]'
      />
    </div>
  );
}
