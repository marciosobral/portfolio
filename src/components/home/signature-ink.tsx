'use client';

import { useRef } from 'react';

import { useMountEffect } from '@/hooks/use-mount-effect';

import { createInk } from './ink';

type SignatureInkProps = {
  children: string;
};

export function SignatureInk({ children }: SignatureInkProps) {
  const textRef = useRef<HTMLParagraphElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useMountEffect(() => {
    const text = textRef.current;
    const canvas = canvasRef.current;
    if (!text || !canvas) return;
    const ink = createInk(canvas, text);
    return () => ink.destroy();
  });

  return (
    <>
      <p
        ref={textRef}
        aria-hidden
        className='ml-optical whitespace-nowrap type-display-signature-mobile text-foreground md:type-display-signature'
      >
        {children}
      </p>
      <canvas
        ref={canvasRef}
        aria-hidden
        className='absolute inset-0 size-full touch-pan-y'
      />
    </>
  );
}
