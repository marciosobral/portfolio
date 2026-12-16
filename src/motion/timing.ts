export function toMs(value: string): number {
  const amount = Number.parseFloat(value);
  return value.trim().endsWith('ms') ? amount : amount * 1000;
}

// The Web Animations API does not resolve var(), so the tokens from motion.css are read here.
export function enterTiming(): { duration: number; easing: string } {
  const style = getComputedStyle(document.documentElement);
  return {
    duration: toMs(style.getPropertyValue('--motion-enter')),
    easing: style.getPropertyValue('--motion-ease').trim(),
  };
}
