import { useTranslations } from 'next-intl';

import { TextLink } from '@/components/ui/text-link';
import { site } from '@/config/site';

import { LocaleSwitcher } from './locale-switcher';

export function Footer() {
  const t = useTranslations('shell');

  return (
    <footer className='border-t border-line-soft bg-footer'>
      <div className='page-container flex flex-col gap-4 py-6 md:flex-row md:items-center md:justify-between'>
        <div className='flex flex-wrap items-center gap-1.5'>
          <p className='type-caption-base text-faint'>
            © {site.copyrightYear} · {t('rights')} ·
          </p>
          <TextLink href='/privacy' size='footer'>
            {t('privacy')}
          </TextLink>
        </div>
        <LocaleSwitcher />
      </div>
    </footer>
  );
}
