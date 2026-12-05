'use client';

import { useState } from 'react';

import { useMountEffect } from '@/hooks/use-mount-effect';

// Throws in the browser so the build stays static and the error boundary renders.
export function ThrowOnMount() {
  const [crashed, setCrashed] = useState(false);
  useMountEffect(() => setCrashed(true));
  if (crashed) throw new Error('Test error');
  return null;
}
