import { type ReactNode, ViewTransition } from 'react';

type LocaleSwapProps = {
  name: string;
  live?: boolean;
  children: ReactNode;
};

export function LocaleSwap({ name, live = false, children }: LocaleSwapProps) {
  return (
    <ViewTransition
      name={name}
      share={{
        locale: live ? 'locale-live' : 'locale-crossfade',
        default: 'none',
      }}
      default='none'
    >
      {children}
    </ViewTransition>
  );
}
