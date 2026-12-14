import { Section } from '@/components/layout/section';
import { site } from '@/config/site';

import { SignatureInk } from './signature-ink';

export function Signature() {
  return (
    <Section as='div' className='pt-6 pb-6.25 md:py-8.75'>
      <SignatureInk>{site.author}</SignatureInk>
    </Section>
  );
}
