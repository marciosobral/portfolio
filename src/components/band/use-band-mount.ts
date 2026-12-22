import type { RefObject } from 'react';

import { useMountEffect, useMountLayoutEffect } from '@/hooks/use-mount-effect';
import { markPageEnter } from '@/motion/page-enter';

import { continueFromPrevious } from './continuity';
import { releaseEntrance } from './entrance';
import { keepTopTint } from './top-tint';

export function useBandMount(headerRef: RefObject<HTMLElement | null>): void {
  useMountLayoutEffect(markPageEnter);

  useMountLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return continueFromPrevious(header);
  });

  useMountEffect(keepTopTint);

  useMountEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return releaseEntrance(header);
  });
}
