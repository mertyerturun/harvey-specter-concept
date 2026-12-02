import { lazy, Suspense } from 'react'
import type { ReactNode } from 'react'
import { domAnimation, LazyMotion, m, MotionConfig } from 'motion/react'
import { PORTRAIT_CREDIT, PRACTICE, RECORD, RULES } from '@/content/harvey'
import { cn } from '@/lib/utils'

// The form and its validation library sit at the bottom of the page, so they load in their own chunk
const RetainForm = lazy(() => import('@/components/retain-form').then(module => ({ default: module.RetainForm })))

// The hero's ease, so the page reads as one piece
const EASE = [0.16, 1, 0.3, 1] as const

const rise = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.9, delay, ease: EASE }
})

const Eyebrow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <p className={cn('flex items-center gap-3 text-[11px] font-semibold tracking-[0.24em] uppercase', className)}>
    <span aria-hidden className='bg-gold inline-block h-px w-8' />
    {children}
  </p>
)

const Practice = () => (
  <section id='practice' className='bg-charcoal text-ivory scroll-mt-4 px-4 py-24 sm:px-6 lg:px-10 lg:py-32'>
    <div className='mx-auto max-w-[1440px]'>
      <m.div {...rise()} className='grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:items-end'>
        <div>
          <Eyebrow className='text-mist'>Practice</Eyebrow>
          <h2 className='font-display mt-6 text-[clamp(44px,7vw,104px)] leading-[0.9] font-black tracking-[-0.03em] uppercase'>
            I don’t get paid <span className='text-mist'>to lose.</span>
          </h2>
        </div>
        <p className='text-mist max-w-md text-lg leading-relaxed font-light lg:justify-self-end'>
          Four practices, one standard. Every matter is handled personally, prepared like it goes to trial, and closed
          like it never had to.
        </p>
      </m.div>

      <ol className='border-ivory/10 mt-16 border-t lg:mt-24'>
        {PRACTICE.map((area, index) => (
          <m.li
            key={area.title}
            {...rise(index * 0.06)}
            className='group border-ivory/10 grid gap-4 border-b py-8 md:grid-cols-[64px_minmax(0,1.1fr)_minmax(0,1.4fr)_170px] md:items-baseline md:gap-8 lg:py-10'
          >
            <span className='text-gold font-mono text-sm'>{String(index + 1).padStart(2, '0')}</span>
            <h3 className='font-display text-2xl font-black tracking-[-0.02em] uppercase transition-transform duration-500 group-hover:translate-x-2 lg:text-4xl'>
              {area.title}
            </h3>
            <p className='text-mist max-w-xl leading-relaxed font-light'>{area.text}</p>
            <ul className='text-mist/80 flex flex-wrap gap-2 text-xs tracking-[0.12em] uppercase md:flex-col md:gap-1 md:text-right'>
              {area.matters.map(matter => (
                <li key={matter}>{matter}</li>
              ))}
            </ul>
          </m.li>
        ))}
      </ol>
    </div>
  </section>
)

const Record = () => (
  <section id='record' className='bg-navy text-ivory scroll-mt-4 px-4 py-24 sm:px-6 lg:px-10 lg:py-32'>
    <div className='mx-auto max-w-[1440px]'>
      <m.div {...rise()}>
        <Eyebrow className='text-mist'>Record</Eyebrow>
        <h2 className='font-display mt-6 max-w-4xl text-[clamp(36px,5vw,72px)] leading-[0.95] font-black tracking-[-0.03em] uppercase'>
          Prosecutor first. <span className='text-mist'>Closer</span> ever since.
        </h2>
      </m.div>

      <dl className='mt-16 grid gap-px overflow-hidden rounded-2xl bg-steel/30 sm:grid-cols-2 lg:mt-20 lg:grid-cols-4'>
        {RECORD.map((item, index) => (
          <m.div key={item.value} {...rise(index * 0.08)} className='bg-charcoal relative flex flex-col justify-between gap-12 p-8 transition-colors duration-500 before:absolute before:inset-x-8 before:top-0 before:h-px before:origin-left before:scale-x-0 before:bg-gold before:transition-transform before:duration-700 hover:before:scale-x-100 lg:min-h-64'>
            <dt className='text-mist order-2 text-sm leading-relaxed'>{item.label}</dt>
            <dd className='font-display order-1 text-4xl font-black tracking-[-0.03em] uppercase lg:text-5xl'>{item.value}</dd>
          </m.div>
        ))}
      </dl>
    </div>
  </section>
)

const Rules = () => (
  <section id='rules' className='bg-ivory text-navy scroll-mt-4 px-4 py-24 sm:px-6 lg:px-10 lg:py-32'>
    <div className='mx-auto max-w-[1440px]'>
      <m.div {...rise()}>
        <Eyebrow className='text-steel'>The Specter rules</Eyebrow>
      </m.div>

      <div className='mt-12 space-y-16 lg:mt-16 lg:space-y-24'>
        {RULES.map((rule, index) => (
          <m.figure
            key={rule.quote}
            {...rise(0.05)}
            className={cn('max-w-5xl', index % 2 === 1 && 'lg:ml-auto lg:text-right')}
          >
            <blockquote className='font-display text-balance text-[clamp(30px,4.6vw,68px)] leading-[1] font-black tracking-[-0.03em] uppercase'>
              <span aria-hidden className='text-gold'>
                “
              </span>
              {rule.quote}
              <span aria-hidden className='text-gold'>
                ”
              </span>
            </blockquote>
            <figcaption className='text-steel mt-5 font-mono text-sm'>
              Rule {String(index + 1).padStart(2, '0')} · {rule.note}
            </figcaption>
          </m.figure>
        ))}
      </div>
    </div>
  </section>
)

const Contact = () => (
  <section id='contact' className='bg-navy text-ivory scroll-mt-4 px-4 py-24 sm:px-6 lg:px-10 lg:py-32'>
    <div className='mx-auto grid max-w-[1440px] gap-16 lg:grid-cols-2 lg:gap-24'>
      <m.div {...rise()}>
        <Eyebrow className='text-mist'>Retain</Eyebrow>
        <h2 className='font-display mt-6 text-[clamp(44px,7vw,112px)] leading-[0.88] font-black tracking-[-0.04em] uppercase'>
          You want <br />
          to win? <br />
          <span className='text-mist'>Let’s talk.</span>
        </h2>
        <p className='text-mist mt-8 max-w-sm leading-relaxed'>
          New matters are taken by referral and by appointment. Tell me what is at stake; I will tell you how we win it.
        </p>
      </m.div>

      <m.div {...rise(0.1)} className='lg:pt-16'>
        <Suspense fallback={<div aria-busy className='min-h-[520px]' />}>
          <RetainForm />
        </Suspense>
      </m.div>
    </div>
  </section>
)

const Footer = () => (
  <footer className='bg-deep text-mist px-4 pt-20 pb-10 sm:px-6 lg:px-10'>
    <div className='mx-auto max-w-[1440px]'>
      <p className='font-display text-ivory text-[clamp(64px,16vw,240px)] leading-[0.8] font-black tracking-[-0.05em] uppercase'>
        Specter<span className='text-gold'>.</span>
      </p>
      <div className='border-steel/40 mt-12 grid gap-6 border-t pt-8 text-sm md:grid-cols-2'>
        <p className='max-w-lg leading-relaxed'>
          A fan-made portfolio concept. Harvey Specter is a fictional character from the television series Suits; this
          site is not affiliated with or endorsed by its creators, network or cast, and offers no legal services.
        </p>
        <p className='md:text-right'>
          Portrait: model photo by{' '}
          <a href={PORTRAIT_CREDIT.url} target='_blank' rel='noreferrer' className='text-ivory decoration-gold underline underline-offset-4'>
            {PORTRAIT_CREDIT.author}
          </a>{' '}
          on Unsplash.
          <br />
          Design and build for portfolio use.
        </p>
      </div>
    </div>
  </footer>
)

export const SiteSections = () => (
  <MotionConfig reducedMotion='user'>
    <LazyMotion features={domAnimation}>
      <Practice />
      <Record />
      <Rules />
      <Contact />
      <Footer />
    </LazyMotion>
  </MotionConfig>
)
