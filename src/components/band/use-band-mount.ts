import type { RefObject } from 'react';

import { useMountEffect, useMountLayoutEffect } from '@/hooks/use-mount-effect';
import { letFooterIn } from '@/motion/footer-enter';
import { carryName } from '@/motion/name-travel';
import { markPageEnter } from '@/motion/page-enter';

import { continueFromPrevious } from './continuity';
import { releaseEntrance } from './entrance';
import { keepTopTint } from './top-tint';

export function useBandMount(headerRef: RefObject<HTMLElement | null>): void {
  useMountLayoutEffect(markPageEnter);
  useMountLayoutEffect(letFooterIn);

  useMountLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return continueFromPrevious(header);
  });

  useMountLayoutEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return carryName(header);
  });

  useMountEffect(keepTopTint);

  useMountEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    return releaseEntrance(header);
  });
}
