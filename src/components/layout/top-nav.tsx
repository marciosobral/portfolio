import { useLocale, useTranslations } from 'next-intl';

import { buttonClassName } from '@/components/ui/button';
import { TextLink } from '@/components/ui/text-link';
import { site } from '@/config/site';
import { emails } from '@/config/social';
import { Link } from '@/i18n/navigation';
import { ThemeToggle } from '@/theme/theme-toggle';

type TopNavProps = {
  showHome?: boolean;
};

export function TopNav({ showHome = true }: TopNavProps) {
  const t = useTranslations('shell');
  const locale = useLocale();

  return (
    <header className='page-container flex h-23 items-center justify-between gap-4'>
      <Link
        href='/'
        className='type-wordmark-24 whitespace-nowrap text-foreground'
      >
        {site.author}
      </Link>
      <div className='flex items-center gap-6 md:gap-8'>
        {showHome && (
          // The underline sits below the label; 7px top padding centers the label row.
          <div className='hidden pt-1.75 md:block'>
            <TextLink href='/' icon='back'>
              {t('home')}
            </TextLink>
          </div>
        )}
        <ThemeToggle />
        <a
          href={`mailto:${emails[locale]}`}
          className={buttonClassName('primary', 'max-md:min-w-0 max-md:px-4')}
        >
          {t('contact')}
        </a>
      </div>
    </header>
  );
}
