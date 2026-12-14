import { type EffectCallback, useEffect, useLayoutEffect, useRef } from 'react';

export function useMountEffect(callback: EffectCallback): void {
  const callbackRef = useRef(callback);
  useEffect(() => callbackRef.current(), []);
}

export function useMountLayoutEffect(callback: EffectCallback): void {
  const callbackRef = useRef(callback);
  useLayoutEffect(() => callbackRef.current(), []);
}
