'use client';

import { CheckIcon, CopyIcon } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';

import { useMountEffect } from '@/hooks/use-mount-effect';
import { cx } from '@/lib/cx';

type EmailCopyProps = {
  email: string;
};

export function EmailCopy({ email }: EmailCopyProps) {
  const t = useTranslations('email');
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  useMountEffect(() => () => window.clearTimeout(timer.current));

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${email}`;
    }
  };

  return (
    <button
      type='button'
      onClick={copy}
      aria-label={t('copyLabel', { email })}
      className='group inline-flex items-start gap-3 text-left'
    >
      <span className='flex flex-col'>
        <span
          className='grid type-label-base text-foreground'
          aria-live='polite'
        >
          <span
            className={cx('col-start-1 row-start-1', copied && 'invisible')}
          >
            {email}
          </span>
          {copied && (
            <span className='col-start-1 row-start-1 inline-flex items-center gap-2'>
              <CheckIcon aria-hidden size={18} strokeWidth={1.5} />
              {t('copied')}
            </span>
          )}
        </span>
        <span aria-hidden className='mt-1.5 block h-px w-full bg-accent' />
      </span>
      <span className='inline-flex items-center gap-1.5 pt-0.5 text-soft transition-colors group-hover:text-foreground'>
        <CopyIcon aria-hidden size={18} strokeWidth={1.5} />
        <span className='type-body-sm'>{t('copy')}</span>
      </span>
    </button>
  );
}
