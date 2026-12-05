'use client';

import type { RefObject } from 'react';

import { useMountEffect } from '@/hooks/use-mount-effect';
import { cx } from '@/lib/cx';

import { createField } from './field';

type BandFieldProps = {
  panelRef: RefObject<HTMLDivElement | null>;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  className?: string;
  canvasClassName?: string;
};

export function BandField({
  panelRef,
  canvasRef,
  className,
  canvasClassName,
}: BandFieldProps) {
  useMountEffect(() => {
    const panel = panelRef.current;
    const canvas = canvasRef.current;
    if (!panel || !canvas) return;
    const field = createField(canvas, panel);
    return () => field.destroy();
  });

  return (
    <div
      ref={panelRef}
      aria-hidden
      className={cx(
        'absolute inset-x-0 top-0 h-(--band-full) will-change-transform',
        className,
      )}
    >
      <canvas
        ref={canvasRef}
        className={cx('absolute inset-0 size-full', canvasClassName)}
      />
    </div>
  );
}
