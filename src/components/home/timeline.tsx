import { cx } from '@/lib/cx';

import { RulerArea } from './ruler-area';

export type TimelineItem = {
  id: string;
  label: string;
  description: string;
};

type TimelineProps = {
  items: readonly TimelineItem[];
};

export function Timeline({ items }: TimelineProps) {
  return (
    <RulerArea
      stops={items.length}
      className='relative pb-10.5 pl-6 [--stop-gap:4rem] md:pt-10 md:pb-0 md:pl-0'
    >
      <TimelineRuler items={items} />
      <span
        aria-hidden
        className='absolute top-2.25 bottom-0 left-0 w-px bg-line-soft md:hidden'
      />
      <ol className='flex flex-col gap-8 md:grid md:grid-cols-3 md:gap-x-(--stop-gap)'>
        {items.map((item, index) => (
          <TimelineStop key={item.id} item={item} isCurrent={index === 0} />
        ))}
      </ol>
    </RulerArea>
  );
}

function TimelineRuler({ items }: TimelineProps) {
  return (
    <div
      aria-hidden
      className='absolute inset-x-0 top-0 hidden h-6.25 [--stop-x:calc((100%+var(--stop-gap))/3*var(--stop))] md:block'
    >
      <span className='absolute top-0 -right-8 left-0 h-px bg-line-soft' />
      <span className='absolute top-px -right-8 left-0 h-1.5 bg-ticks-x' />
      <span className='absolute inset-x-0 top-px h-6 bg-ticks-x mask-ruler-wave' />
      <div className='absolute inset-x-0 top-px grid grid-cols-3 gap-x-(--stop-gap)'>
        {items.map((item) => (
          <span key={item.id} className='h-6 w-px bg-tick' />
        ))}
      </div>
      <span className='absolute top-px left-(--stop-x) h-6 w-0.5 bg-accent' />
    </div>
  );
}

type TimelineStopProps = {
  item: TimelineItem;
  isCurrent: boolean;
};

// Stacked, stems and ticks are drawn per stop so they follow the text; -bottom-8.75 spans gap-8.
function TimelineStop({ item, isCurrent }: TimelineStopProps) {
  return (
    <li className='relative flex flex-col gap-2 md:gap-4'>
      <span
        aria-hidden
        className={cx(
          'absolute -left-6 w-3 md:hidden',
          isCurrent ? 'top-2.25 h-0.5 bg-accent' : 'top-2.5 h-px bg-tick',
        )}
      />
      <span
        aria-hidden
        className='absolute top-6.25 -bottom-8.75 -left-6 w-1.5 bg-ticks-y md:hidden'
      />
      <h3 className='type-label-caps text-foreground'>{item.label}</h3>
      <p className='type-body-sm text-soft'>{item.description}</p>
    </li>
  );
}
