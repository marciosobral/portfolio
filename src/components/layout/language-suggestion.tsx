'use client';

import { XIcon } from 'lucide-react';
import { useLocale } from 'next-intl';
import { useId, useState } from 'react';

import { useMountLayoutEffect } from '@/hooks/use-mount-effect';
import {
  hasLocaleChoice,
  saveLocaleChoice,
  suggestedLocale,
} from '@/i18n/locale-choice';
import type { Catalog } from '@/i18n/messages';
import { Link, usePathname } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';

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

  const close = () => {
    saveLocaleChoice(current);
    setSuggested(null);
  };

  return (
    <SuggestionBar
      locale={suggested}
      suggestion={suggestions[suggested]}
      onClose={close}
    />
  );
}

type SuggestionBarProps = {
  locale: AppLocale;
  suggestion: Suggestion;
  onClose: () => void;
};

function SuggestionBar({ locale, suggestion, onClose }: SuggestionBarProps) {
  const textId = useId();
  const pathname = usePathname();

  return (
    <aside
      lang={locale}
      aria-labelledby={textId}
      className='fixed inset-x-0 bottom-4 z-30 mx-auto flex min-h-10 w-fit max-w-[calc(100%-2rem)] flex-wrap items-center border border-band bg-band pl-3.5 text-on-band motion-safe:animate-[page-enter_500ms_cubic-bezier(0.22,1,0.36,1)_1200ms_both] md:bottom-6 dark:border-tick'
    >
      <p id={textId} className='mr-3 py-2 type-body-sm'>
        {suggestion.text}
      </p>
      <div className='ml-auto flex items-center'>
        <Link
          href={pathname}
          locale={locale}
          hrefLang={locale}
          scroll={false}
          className='fill-hover border border-on-band bg-on-band px-1.5 type-caption-chip text-band before:bg-band after:absolute after:inset-x-0 after:-inset-y-2.5 hover:text-on-band hover:before:origin-top hover:before:scale-y-100 focus-visible:outline focus-visible:outline-on-band focus-visible:outline-offset-2'
        >
          {suggestion.switch}
        </Link>
        <button
          type='button'
          onClick={onClose}
          aria-label={suggestion.close}
          className='inline-flex size-9.5 items-center justify-center focus-visible:outline focus-visible:-outline-offset-4 focus-visible:outline-on-band'
        >
          <XIcon aria-hidden strokeWidth={1.5} className='size-3.5' />
        </button>
      </div>
    </aside>
  );
}
