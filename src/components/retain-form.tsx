import { useId, useRef, useState } from 'react'
import type { ChangeEvent, FormEvent, ReactNode } from 'react'
import { ArrowUpRightIcon, CheckIcon, LoaderCircleIcon } from 'lucide-react'
import { submitRetainRequest } from '@/lib/retain-client'
import { cn } from '@/lib/utils'
import { HONEYPOT_FIELD, RETAIN_LIMITS, retainRequestSchema, toFieldErrors } from '@/shared/retain'
import type { RetainField, RetainFieldErrors } from '@/shared/retain'

type Values = Record<RetainField, string>
type Status = 'idle' | 'submitting' | 'success'

const EMPTY: Values = { name: '', email: '', company: '', matter: '' }
const FIELD_ORDER: RetainField[] = ['name', 'email', 'company', 'matter']

const FAILURE_MESSAGES = {
  rate_limited: 'Too many requests from this connection. Give it a few minutes and try again.',
  unavailable: 'Something went wrong on our side. Your message was not sent; please try again shortly.',
  network: 'The request did not go through. Check your connection and try again.'
} as const

const inputClass =
  'w-full border-0 border-b bg-transparent py-3 text-lg text-ivory outline-none transition-colors placeholder:text-ivory/35 focus:border-gold aria-[invalid=true]:border-error'

type FieldProps = {
  name: RetainField
  label: string
  error?: string
  hint?: ReactNode
  children: (props: { id: string; 'aria-invalid': boolean; 'aria-describedby'?: string }) => ReactNode
}

const Field = ({ name, label, error, hint, children }: FieldProps) => {
  const id = `${useId()}-${name}`
  const errorId = `${id}-error`

  return (
    <div className='grid gap-1'>
      <div className='flex items-baseline justify-between gap-4'>
        <label htmlFor={id} className='text-mist text-xs font-semibold tracking-[0.2em] uppercase'>
          {label}
        </label>
        {hint}
      </div>
      {children({ id, 'aria-invalid': Boolean(error), 'aria-describedby': error ? errorId : undefined })}
      {error && (
        <p id={errorId} className='text-error text-sm'>
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * The retainer form. Validates with the same schema as the API for instant feedback, re-checks a field as it is
 * corrected, and shows the server's answer: success, field errors, rate limit or an outage.
 */
export const RetainForm = () => {
  const [values, setValues] = useState<Values>(EMPTY)
  const [errors, setErrors] = useState<RetainFieldErrors>({})
  const [status, setStatus] = useState<Status>('idle')
  const [failure, setFailure] = useState<string | null>(null)
  const [attempted, setAttempted] = useState(false)

  const formRef = useRef<HTMLFormElement>(null)

  const validate = (next: Values) => {
    const result = retainRequestSchema.safeParse(next)

    return result.success ? {} : toFieldErrors(result.error)
  }

  const focusFirstError = (fieldErrors: RetainFieldErrors) => {
    const first = FIELD_ORDER.find(field => fieldErrors[field])

    if (first) formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
  }

  const handleChange = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const field = event.target.name as RetainField
    const next = { ...values, [field]: event.target.value }

    setValues(next)

    // After the first attempt each field re-checks as it is corrected, so errors clear the moment they are fixed
    if (attempted) setErrors(current => ({ ...current, [field]: validate(next)[field] }))
  }

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    if (status === 'submitting') return

    setAttempted(true)
    setFailure(null)

    const fieldErrors = validate(values)

    setErrors(fieldErrors)

    if (Object.keys(fieldErrors).length > 0) {
      focusFirstError(fieldErrors)

      return
    }

    const honeypot = new FormData(event.currentTarget).get(HONEYPOT_FIELD)

    setStatus('submitting')

    const result = await submitRetainRequest({ ...values, [HONEYPOT_FIELD]: typeof honeypot === 'string' ? honeypot : '' })

    if (result.status === 'success') {
      setStatus('success')

      return
    }

    setStatus('idle')

    if (result.status === 'invalid') {
      setErrors(result.fieldErrors)
      focusFirstError(result.fieldErrors)
    } else {
      setFailure(FAILURE_MESSAGES[result.reason])
    }
  }

  if (status === 'success') {
    return (
      <div role='status' className='flex h-full flex-col justify-center gap-6'>
        <span className='bg-gold text-navy grid size-14 place-items-center rounded-full'>
          <CheckIcon aria-hidden className='size-6' />
        </span>
        <p className='font-display text-4xl font-black tracking-[-0.03em] uppercase'>Consider it handled.</p>
        <p className='text-mist'>
          Your request is on my desk. Donna will be in touch at <span className='text-ivory'>{values.email.trim()}</span>.
        </p>
      </div>
    )
  }

  const submitting = status === 'submitting'

  return (
    <form ref={formRef} noValidate onSubmit={handleSubmit} aria-busy={submitting} className='relative grid gap-8'>
      <div className='grid gap-8 sm:grid-cols-2'>
        <Field name='name' label='Name' error={errors.name}>
          {props => (
            <input
              {...props}
              name='name'
              autoComplete='name'
              placeholder='Your full name'
              maxLength={RETAIN_LIMITS.name.max}
              value={values.name}
              onChange={handleChange}
              className={cn(inputClass, 'border-ivory/20')}
            />
          )}
        </Field>
        <Field name='email' label='Email' error={errors.email}>
          {props => (
            <input
              {...props}
              type='email'
              name='email'
              autoComplete='email'
              inputMode='email'
              placeholder='Where I can reach you'
              maxLength={RETAIN_LIMITS.email.max}
              value={values.email}
              onChange={handleChange}
              className={cn(inputClass, 'border-ivory/20')}
            />
          )}
        </Field>
      </div>

      <Field name='company' label='Company' error={errors.company} hint={<span className='text-mist/70 text-xs'>Optional</span>}>
        {props => (
          <input
            {...props}
            name='company'
            autoComplete='organization'
            placeholder='Who you represent'
            maxLength={RETAIN_LIMITS.company.max}
            value={values.company}
            onChange={handleChange}
            className={cn(inputClass, 'border-ivory/20')}
          />
        )}
      </Field>

      <Field
        name='matter'
        label='The matter'
        error={errors.matter}
        hint={
          <span className='text-mist/70 font-mono text-xs tabular-nums' aria-hidden>
            {values.matter.trim().length} / {RETAIN_LIMITS.matter.max}
          </span>
        }
      >
        {props => (
          <textarea
            {...props}
            name='matter'
            rows={4}
            placeholder='What is at stake, in a few lines'
            maxLength={RETAIN_LIMITS.matter.max}
            value={values.matter}
            onChange={handleChange}
            className={cn(inputClass, 'border-ivory/20 resize-none')}
          />
        )}
      </Field>

      {/* Hidden from people and assistive technology; bots that fill every field reveal themselves here */}
      <div aria-hidden className='absolute -left-[9999px] h-px w-px overflow-hidden'>
        <label>
          Website
          <input type='text' name={HONEYPOT_FIELD} tabIndex={-1} autoComplete='off' defaultValue='' />
        </label>
      </div>

      {failure && (
        <p role='alert' className='border-error/40 text-error border-l-2 pl-4 text-sm leading-relaxed'>
          {failure}
        </p>
      )}

      <button
        type='submit'
        disabled={submitting}
        className='group bg-gold text-navy hover:bg-ivory focus-visible:outline-gold inline-flex h-14 items-center justify-between gap-6 justify-self-start rounded-full pr-2 pl-7 text-sm font-semibold tracking-[0.12em] uppercase transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-offset-4 disabled:cursor-wait disabled:opacity-80'
      >
        {submitting ? 'Sending' : 'Request a meeting'}
        <span className='bg-navy text-ivory grid size-10 place-items-center rounded-full transition-transform duration-500 group-enabled:group-hover:rotate-45'>
          {submitting ? (
            <LoaderCircleIcon aria-hidden className='size-4 animate-spin motion-reduce:animate-none' />
          ) : (
            <ArrowUpRightIcon aria-hidden className='size-4' />
          )}
        </span>
      </button>
    </form>
  )
}
