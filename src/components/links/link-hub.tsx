'use client';

import { useRef } from 'react';

import type { FieldHandle } from '@/components/band/field';
import { Section } from '@/components/layout/section';
import { cx } from '@/lib/cx';

import { LinkBand } from './link-band';
import { type HubLink, LinkCell } from './link-cell';
import { useLinkIcon } from './use-link-icon';

type LinkHubProps = {
  role: string;
  links: readonly HubLink[];
};

export function LinkHub({ role, links }: LinkHubProps) {
  const fieldRef = useRef<FieldHandle>(null);
  const { touringId, handlersFor } = useLinkIcon(
    fieldRef,
    links.map((link) => link.id),
  );

  return (
    <>
      <LinkBand role={role} fieldRef={fieldRef} />
      <main>
        <Section
          as='div'
          swapName='links'
          gutter={false}
          className='grid auto-rows-20 grid-cols-2 max-[22rem]:grid-cols-1 md:auto-rows-26'
        >
          {links.map((link, index) => (
            <div
              key={link.id}
              data-static
              className={cx(
                'border-line-soft',
                index % 2 === 1 &&
                  'border-l max-[22rem]:border-t max-[22rem]:border-l-0',
                index > 1 && 'border-t',
              )}
            >
              <LinkCell
                link={link}
                active={touringId === link.id}
                {...handlersFor(link.id)}
              />
            </div>
          ))}
        </Section>
      </main>
    </>
  );
}
