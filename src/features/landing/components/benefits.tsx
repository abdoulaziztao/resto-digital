import { BENEFITS } from '../content'

export function Benefits() {
  return (
    <section id='avantages' className='scroll-mt-4 bg-white'>
      <div className='mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.7fr] lg:py-20'>
        <h2 className='font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:sticky lg:top-8 lg:self-start'>
          Pensé pour le service, pas pour la paperasse
        </h2>
        <dl className='divide-y divide-(--rule) border-y border-(--rule)'>
          {BENEFITS.map((benefit) => (
            <div key={benefit.title} className='py-5'>
              <dt className='font-display text-lg font-semibold'>
                {benefit.title}
              </dt>
              <dd className='mt-1 max-w-xl leading-relaxed text-(--ash)'>
                {benefit.text}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
