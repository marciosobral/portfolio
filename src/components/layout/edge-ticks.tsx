export function EdgeTicks() {
  return (
    <span
      aria-hidden
      className='pointer-events-none absolute -top-1.5 -left-px hidden h-3.25 w-[calc(100%_+_2px)] md:block'
    >
      <span className='absolute top-0 left-0 h-3.25 w-px bg-tick' />
      <span className='absolute top-1.5 left-0 h-px w-1.75 bg-tick' />
      <span className='absolute top-0 right-0 h-3.25 w-px bg-tick' />
      <span className='absolute top-1.5 right-0 h-px w-1.75 bg-tick' />
    </span>
  );
}
