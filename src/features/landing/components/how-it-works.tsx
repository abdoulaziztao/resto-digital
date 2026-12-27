import { STEPS } from '../content'

export function HowItWorks() {
  return (
    <section
      id='comment-ca-marche'
      className='scroll-mt-4 border-t border-(--rule)'
    >
      <div className='mx-auto w-full max-w-6xl px-5 py-16 sm:px-8 lg:py-20'>
        <h2 className='max-w-xl font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
          De la table à la cuisine en trois étapes
        </h2>
        <ol className='mt-10 divide-y divide-(--rule) border-y border-(--rule)'>
          {STEPS.map((step, index) => (
            <li
              key={step.title}
              className='grid gap-2 py-6 sm:grid-cols-[5rem_1fr_1.4fr] sm:gap-8'
            >
              <span
                aria-hidden='true'
                className='font-display text-4xl font-bold text-(--leaf)'
              >
                {index + 1}
              </span>
              <h3 className='font-display text-xl font-semibold'>
                {step.title}
              </h3>
              <p className='leading-relaxed text-(--ash)'>{step.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
