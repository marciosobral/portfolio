import type { Metadata } from 'next';

import { Band } from '@/components/band/band';
import { About } from '@/components/home/about';
import { Contact } from '@/components/home/contact';
import { Experience } from '@/components/home/experience';
import { Intro } from '@/components/home/intro';
import { LinksStrip } from '@/components/home/links-strip';
import { Services } from '@/components/home/services';
// Signature is off for now; restore it together with <Footer closesPage={false} /> below.
// import { Signature } from '@/components/home/signature';
import { Tools } from '@/components/home/tools';
import { Footer } from '@/components/layout/footer';
import { pageMetadata } from '@/lib/metadata';

export function generateMetadata(): Promise<Metadata> {
  return pageMetadata('/', { absoluteTitle: true });
}

export default function HomePage() {
  return (
    <>
      <Band mode='home' titleId='home-title' />
      <main className='flex flex-1 flex-col'>
        <Intro titleId='home-title' />
        <LinksStrip />
        <About />
        <Services />
        <Tools />
        <Experience />
        <Contact />
      </main>
      <Footer />
      {/* <Signature /> */}
    </>
  );
}
