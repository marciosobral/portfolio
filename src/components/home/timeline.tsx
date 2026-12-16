import { cx } from '@/lib/cx';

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
    <div data-static className='relative pb-10.5 pl-6 md:pt-10 md:pb-0 md:pl-0'>
      <TimelineRuler />
      <ol className='flex flex-col gap-8 md:grid md:grid-cols-3 md:gap-x-16'>
        {items.map((item, index) => (
          <TimelineStop key={item.id} item={item} isCurrent={index === 0} />
        ))}
      </ol>
    </div>
  );
}

function TimelineRuler() {
  return (
    <>
      <span
        aria-hidden
        className='absolute inset-x-0 top-0 hidden h-px bg-line-soft md:block'
      />
      <span
        aria-hidden
        className='absolute inset-x-0 top-px hidden h-1.5 bg-ticks-x md:block'
      />
      <span
        aria-hidden
        className='absolute top-2.25 bottom-0 left-0 w-px bg-line-soft md:hidden'
      />
    </>
  );
}

type TimelineStopProps = {
  item: TimelineItem;
  isCurrent: boolean;
};

// Stems and ticks are drawn per stop so they follow the text; -top-9.75 climbs pt-10, -bottom-8.75 spans gap-8.
function TimelineStop({ item, isCurrent }: TimelineStopProps) {
  return (
    <li className='relative flex flex-col gap-2 md:gap-4'>
      <span
        aria-hidden
        className={cx(
          'absolute -left-6 w-3 md:-top-9.75 md:left-0 md:h-6',
          isCurrent
            ? 'top-2.25 h-0.5 bg-accent md:w-0.5'
            : 'top-2.5 h-px bg-tick md:w-px',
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
