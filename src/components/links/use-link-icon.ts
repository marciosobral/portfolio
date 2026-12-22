import {
  type FocusEvent,
  type PointerEvent,
  type RefObject,
  useRef,
  useState,
} from 'react';

import type { FieldHandle } from '@/components/band/field';
import { useMountEffect } from '@/hooks/use-mount-effect';
import { prefersReducedMotion } from '@/motion/reduced-motion';

import { glyphs, type LinkId } from './glyphs';
import { playTour } from './tour';

let toured = false;

// The band draws the link under the mouse, or else the one with keyboard focus. Touch screens have neither, so they get a tour once per visit.
export function useLinkIcon(
  fieldRef: RefObject<FieldHandle | null>,
  ids: readonly LinkId[],
) {
  const hoveredRef = useRef<LinkId | null>(null);
  const focusedRef = useRef<LinkId | null>(null);
  const stopTourRef = useRef<(() => void) | null>(null);
  const [touringId, setTouringId] = useState<LinkId | null>(null);

  const draw = (id: LinkId | null) => {
    fieldRef.current?.show(id && glyphs[id]);
  };

  const endTour = () => {
    toured = true;
    stopTourRef.current?.();
    stopTourRef.current = null;
    setTouringId(null);
  };

  const drawPicked = () => {
    endTour();
    draw(hoveredRef.current ?? focusedRef.current);
  };

  useMountEffect(() => {
    const canHover = window.matchMedia('(hover: hover)').matches;
    if (!toured && !canHover && !prefersReducedMotion()) {
      stopTourRef.current = playTour(ids, (id) => {
        toured = true;
        setTouringId(id);
        draw(id);
      });
    }
    // Next hides visited pages instead of unmounting them, so the link that was followed must not come back marked.
    return () => {
      stopTourRef.current?.();
      hoveredRef.current = null;
      focusedRef.current = null;
      setTouringId(null);
    };
  });

  const handlersFor = (id: LinkId) => ({
    onPointerEnter: (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      hoveredRef.current = id;
      drawPicked();
    },
    onPointerLeave: (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return;
      hoveredRef.current = null;
      drawPicked();
    },
    onPointerDown: (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') drawPicked();
    },
    onFocus: (event: FocusEvent) => {
      if (!event.currentTarget.matches(':focus-visible')) return;
      focusedRef.current = id;
      drawPicked();
    },
    onBlur: () => {
      focusedRef.current = null;
      drawPicked();
    },
  });

  return { touringId, handlersFor };
}
