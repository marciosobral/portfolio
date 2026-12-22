'use client';

import type { RefObject } from 'react';

import { useMountLayoutEffect } from '@/hooks/use-mount-effect';
import { cx } from '@/lib/cx';

import { createField, type FieldHandle } from './field';

type BandFieldProps = {
  panelRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  pairs: boolean;
  maskClassName?: string;
  fieldRef?: RefObject<FieldHandle | null>;
};

export function BandField({
  panelRef,
  canvasRef,
  pairs,
  maskClassName = 'mask-[linear-gradient(to_right,rgb(0_0_0/calc(1-var(--band-fade)))_0_10rem,#000_20rem)]',
  fieldRef,
}: BandFieldProps) {
  useMountLayoutEffect(() => {
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    if (!panel || !canvas) return;
    const field = createField(canvas, panel, { pairs });
    if (fieldRef) fieldRef.current = field;
    return () => {
      if (fieldRef) fieldRef.current = null;
      field.destroy();
    };
  });

  return (
    <div
      ref={panelRef}
      aria-hidden
      data-band-panel
      className='absolute inset-x-0 top-0 will-change-transform'
    >
      <canvas
        ref={canvasRef}
        className={cx('absolute inset-0 size-full', maskClassName)}
      />
    </div>
  );
}
