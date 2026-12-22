import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { playTour } from '@/components/links/tour';

beforeEach(() => {
  vi.useFakeTimers();
});

afterEach(() => {
  vi.useRealTimers();
});

describe('playTour', () => {
  it('shows every stop once, in order, and ends empty', () => {
    const show = vi.fn();
    playTour(['a', 'b', 'c'], show);
    vi.advanceTimersByTime(60_000);
    expect(show.mock.calls.flat()).toEqual(['a', null, 'b', null, 'c', null]);
    expect(vi.getTimerCount()).toBe(0);
  });

  it('stops where it is', () => {
    const show = vi.fn();
    const stop = playTour(['a', 'b'], show);
    vi.advanceTimersByTime(1500);
    stop();
    vi.advanceTimersByTime(60_000);
    expect(show.mock.calls.flat()).toEqual(['a']);
  });
});
