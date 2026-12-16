'use client';

import { XIcon } from 'lucide-react';
import { useLocale } from 'next-intl';
import { type AnimationEvent, useId, useState } from 'react';

import { LocaleLink } from '@/components/ui/locale-link';
import { useMountLayoutEffect } from '@/hooks/use-mount-effect';
import {
  hasLocaleChoice,
  saveLocaleChoice,
  suggestedLocale,
} from '@/i18n/locale-choice';
import type { Catalog } from '@/i18n/messages';
import type { AppLocale } from '@/i18n/routing';
import { prefersReducedMotion } from '@/motion/reduced-motion';

type Suggestion = Catalog['languageSuggestion'];

type LanguageSuggestionProps = {
  suggestions: Record<AppLocale, Suggestion>;
};

export function LanguageSuggestion({ suggestions }: LanguageSuggestionProps) {
  const current = useLocale();
  const [suggested, setSuggested] = useState<AppLocale | null>(null);

  // Next hides visited pages instead of unmounting them, so a choice made meanwhile must clear the old suggestion.
  useMountLayoutEffect(() => {
    setSuggested(
      hasLocaleChoice() ? null : suggestedLocale(navigator.languages, current),
    );
  });

  if (!suggested) return null;

  return (
    <SuggestionBar
      locale={suggested}
      suggestion={suggestions[suggested]}
      onClose={() => saveLocaleChoice(current)}
      onClosed={() => setSuggested(null)}
    />
  );
}

type SuggestionBarProps = {
  locale: AppLocale;
  suggestion: Suggestion;
  onClose: () => void;
  onClosed: () => void;
};

function SuggestionBar({
  locale,
  suggestion,
  onClose,
  onClosed,
}: SuggestionBarProps) {
  const textId = useId();
  const [closing, setClosing] = useState(false);

  const close = () => {
    onClose();
    if (prefersReducedMotion()) {
      onClosed();
      return;
    }
    setClosing(true);
  };

  const finish = (event: AnimationEvent<HTMLElement>) => {
    if (closing && event.target === event.currentTarget) onClosed();
  };

  return (
    <aside
      lang={locale}
      data-notice={closing ? 'closing' : 'open'}
      onAnimationEnd={finish}
      aria-labelledby={textId}
      className='fixed inset-x-0 bottom-4 z-30 mx-auto flex min-h-10 w-fit max-w-[calc(100%-2rem)] flex-wrap items-center border border-band bg-band pl-3.5 text-on-band selection:bg-on-band selection:text-band md:bottom-6 dark:border-tick'
    >
      <p id={textId} className='mr-3 py-2 type-body-sm'>
        {suggestion.text}
      </p>
      <div className='ml-auto flex items-center'>
        <LocaleLink
          locale={locale}
          className='fill-hover border border-on-band bg-on-band px-1.5 type-caption-chip text-band before:bg-band after:absolute after:inset-x-0 after:-inset-y-2.5 hover:text-on-band hover:before:origin-top hover:before:scale-y-100 focus-visible:outline focus-visible:outline-on-band focus-visible:outline-offset-2'
        >
          {suggestion.switch}
        </LocaleLink>
        <button
          type='button'
          onClick={close}
          aria-label={suggestion.close}
          className='inline-flex size-9.5 items-center justify-center focus-visible:outline focus-visible:-outline-offset-4 focus-visible:outline-on-band'
        >
          <XIcon aria-hidden strokeWidth={1.5} className='size-3.5' />
        </button>
      </div>
    </aside>
  );
}
