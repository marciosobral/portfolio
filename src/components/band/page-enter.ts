const ENTER_MS = 1000;

// Each page mounts its own band, so a mount on a new path is a navigation. The mark waits for the mount because a locale switch resets the <html> attributes.
let lastPath: string | null = null;
let enterPath: string | null = null;

export function markPageEnter(): () => void {
  const path = window.location.pathname;
  if (lastPath !== null && lastPath !== path) enterPath = path;
  lastPath = path;
  if (enterPath !== path) return () => {};

  const root = document.documentElement;
  root.dataset.pageEnter = '';
  const timer = window.setTimeout(() => {
    enterPath = null;
    delete root.dataset.pageEnter;
  }, ENTER_MS);
  return () => {
    window.clearTimeout(timer);
    delete root.dataset.pageEnter;
  };
}
