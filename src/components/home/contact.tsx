import { useTranslations } from 'next-intl';

import { Section } from '@/components/layout/section';
import { ContactLinks } from '@/components/ui/contact-links';

export const contactId = 'contact';

export function Contact() {
  const t = useTranslations('contact');

  return (
    <Section
      id={contactId}
      swapName='contact'
      className='flex scroll-mt-(--band-min) flex-col gap-8 pt-12.25 pb-12 md:gap-10 md:pt-15.25 md:pb-16'
    >
      <h2 className='ml-optical type-display-headline-mobile text-foreground md:type-display-headline'>
        {t.rich('headline', {
          dot: (chunks) => <span className='text-accent'>{chunks}</span>,
        })}
      </h2>
      <ContactLinks />
    </Section>
  );
}
