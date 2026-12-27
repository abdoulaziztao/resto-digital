import { Plus } from 'lucide-react'
import { FAQ } from '../content'

export function Faq() {
  return (
    <section id='questions' className='scroll-mt-4 bg-white'>
      <div className='mx-auto grid w-full max-w-6xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[1fr_1.7fr] lg:py-20'>
        <h2 className='font-display text-3xl font-bold tracking-tight text-balance sm:text-4xl'>
          Les questions qu’on nous pose
        </h2>
        <div className='divide-y divide-(--rule) border-y border-(--rule)'>
          {FAQ.map((item) => (
            <details key={item.question} className='group py-4'>
              <summary className='flex cursor-pointer items-center justify-between gap-4 font-display text-lg font-semibold'>
                {item.question}
                <Plus
                  aria-hidden='true'
                  className='size-5 shrink-0 text-(--leaf) transition-transform group-open:rotate-45'
                />
              </summary>
              <p className='mt-2 max-w-xl leading-relaxed text-(--ash)'>
                {item.answer}
              </p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}
