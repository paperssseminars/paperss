'use client'
import { useRef, useState, type FormEvent } from 'react'
import { personLabels, semesters, formats, months, wordCount, proposal } from '@/proposal'

type Errors = Record<string, string>
const autocomplete: Record<string, string> = {
  firstName: 'given-name',
  lastName: 'family-name',
  email: 'email',
  affiliation: 'organization',
  position: 'organization-title',
}
function progress(count: number) {
  const words = count + (count === 1 ? ' word' : ' words')
  if (!count) return words
  if (count < 500) return words + ' · ' + (500 - count) + ' to go'
  if (count > 700) return words + ' · ' + (count - 700) + ' over'
  return words + ' · Length OK'
}
function Person({ prefix, errors }: { prefix: string; errors: Errors }) {
  return (
    <div className="fields">
      {Object.entries(personLabels).map(([field, label]) => {
        const name = prefix + field
        return (
          <label key={field} className={field === 'email' ? 'wide' : ''}>
            {label}
            <input
              required
              name={name}
              autoComplete={prefix ? 'off' : autocomplete[field]}
              maxLength={field === 'email' ? 254 : 300}
              type={field === 'email' ? 'email' : 'text'}
              aria-invalid={!!errors[name]}
              aria-describedby={errors[name] ? name + '-error' : undefined}
            />
            {errors[name] && (
              <span className="error" id={name + '-error'}>
                {errors[name]}
              </span>
            )}
          </label>
        )
      })}
    </div>
  )
}
export function ApplicationForm() {
  const [count, setCount] = useState(0)
  const [authors, setAuthors] = useState<number[]>([])
  const next = useRef(0)
  const added = useRef(-1)
  const addButton = useRef<HTMLButtonElement>(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [done, setDone] = useState(false)
  const [selected, setSelected] = useState<string[]>([])
  const [errors, setErrors] = useState<Errors>({})
  function keepErrors(keep: (name: string) => boolean) {
    const remaining = Object.fromEntries(Object.entries(errors).filter(([name]) => keep(name)))
    setErrors(remaining)
    if (!Object.keys(remaining).length) setError('')
  }
  function removeAuthor(id: number) {
    setAuthors(authors.filter((a) => a !== id))
    keepErrors((name) => !name.startsWith(id + '-'))
    addButton.current?.focus()
  }
  function toggleMonth(m: string) {
    if (selected.includes(m)) setSelected(selected.filter((v) => v !== m))
    else
      setSelected(
        m === 'No preference' ? [m] : [...selected.filter((v) => v !== 'No preference'), m],
      )
  }
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (saving) return
    const data = new FormData(event.currentTarget)
    const person = (prefix: string) =>
      Object.fromEntries(Object.keys(personLabels).map((k) => [k, data.get(prefix + k)]))
    const parsed = proposal.safeParse({
      ...person(''),
      coauthors: authors.map((id) => person(id + '-')),
      title: data.get('title'),
      abstract: data.get('abstract'),
      semester: data.get('semester'),
      format: data.get('format'),
      months: data.getAll('months'),
    })
    if (!parsed.success) {
      const invalid: Errors = {}
      for (const { path } of parsed.error.issues) {
        const field = String(path.at(-1))
        const name = path[0] === 'coauthors' ? authors[Number(path[1])] + '-' + field : field
        invalid[name] =
          field === 'abstract'
            ? 'Write 500–700 words.'
            : field === 'email'
              ? 'Enter a valid email address.'
              : field === 'months'
                ? 'Choose one or more months or select “No preference”.'
                : field === 'format' || field === 'semester'
                  ? 'Choose an option.'
                  : 'Complete this field.'
      }
      setErrors(invalid)
      setError('Please check the highlighted fields before submitting.')
      const first = Array.from(event.currentTarget.elements).find(
        (el) => el instanceof HTMLElement && invalid[el.getAttribute('name') || ''],
      )
      if (first instanceof HTMLElement) first.focus()
      return
    }
    setErrors({})
    setError('')
    setSaving(true)
    try {
      const response = await fetch('/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })
      if (response.ok) setDone(true)
      else setError((await response.json()).message)
    } catch {
      setError('Could not confirm submission. Please contact the organisers.')
    } finally {
      setSaving(false)
    }
  }
  if (done)
    return (
      <section
        id="apply"
        className="split screen"
        role="status"
        tabIndex={-1}
        ref={(node) => {
          node?.focus()
        }}
      >
        <h2>Proposal received</h2>
        <p>
          Thank you for sending us your work. The organisers will review your proposal and contact
          you by email if they can offer you a place in the programme.
        </p>
      </section>
    )
  return (
    <form
      id="apply"
      method="post"
      action="/submit"
      noValidate
      onSubmit={send}
      onChange={(e) => {
        const name = e.target.getAttribute('name') || ''
        if (errors[name]) keepErrors((other) => other !== name)
      }}
    >
      <noscript>Enable JavaScript to submit your proposal.</noscript>
      <section className="split">
        <div>
          <p className="meta tag">Submissions open</p>
          <h2>Submit a proposal</h2>
        </div>
        <div className="block">
          <p>
            The person presenting the paper should complete this form. All fields are required
            unless marked optional.
          </p>
          <p className="hint">Local demo. Use fictional information only.</p>
        </div>
      </section>
      <section className="split">
        <h3>Your details</h3>
        <Person prefix="" errors={errors} />
      </section>
      <section className="split">
        <h3>Your paper</h3>
        <div className="block">
          <label>
            Working title
            <input
              name="title"
              required
              maxLength={1000}
              aria-invalid={!!errors.title}
              aria-describedby={errors.title ? 'title-error' : undefined}
              placeholder="Title of your paper"
            />
            {errors.title && (
              <span className="error" id="title-error">
                {errors.title}
              </span>
            )}
          </label>
          <label>
            Extended abstract
            <textarea
              name="abstract"
              rows={8}
              required
              maxLength={50000}
              aria-invalid={!!errors.abstract}
              aria-describedby="hint counter"
              onChange={(e) => setCount(wordCount(e.target.value))}
              placeholder="What question does your paper ask? Describe the evidence you use, your approach and what you’ve found so far."
            />
          </label>
          <div className="field-note">
            <span className={errors.abstract ? 'error' : ''} id="hint">
              Write 500–700 words.
            </span>
            <output id="counter" aria-live="off">
              {progress(count)}
            </output>
          </div>
        </div>
      </section>
      <section className="split">
        <h3>
          Co-authors <small>(optional)</small>
        </h3>
        <div className="block">
          <p>Add each co-author separately. Leave this section empty if you’re the only author.</p>
          {authors.map((id, i) => (
            <fieldset
              className="author"
              key={id}
              ref={(node) => {
                // Start typing straight away in the co-author that was just added.
                if (node && added.current === id) {
                  added.current = -1
                  node.querySelector('input')?.focus()
                }
              }}
            >
              <legend>Co-author {i + 1}</legend>
              <Person prefix={id + '-'} errors={errors} />
              <button type="button" onClick={() => removeAuthor(id)}>
                Remove co-author
              </button>
            </fieldset>
          ))}
          <button
            className="button"
            type="button"
            ref={addButton}
            onClick={() => {
              added.current = next.current++
              setAuthors([...authors, added.current])
            }}
          >
            Add co-author ＋
          </button>
        </div>
      </section>
      <section className="split">
        <div className="block">
          <h3>Your availability</h3>
          <p className="hint">
            These preferences help us plan the programme. We’ll confirm a date with you if we accept
            your proposal.
          </p>
        </div>
        <div>
          {(
            [
              ['semester', 'Preferred semester', semesters],
              ['months', 'Preferred months · Select all that apply', months],
              ['format', 'Preferred presentation format', formats],
            ] as const
          ).map(([name, label, options]) => (
            <fieldset className="options" key={name}>
              <legend>{label}</legend>
              <div className={name === 'months' ? 'choices months' : 'choices'}>
                {options.map((value) => (
                  <label key={value}>
                    <input
                      name={name}
                      value={value}
                      aria-invalid={!!errors[name]}
                      aria-describedby={errors[name] ? name + '-error' : undefined}
                      {...(name === 'months'
                        ? {
                            type: 'checkbox',
                            checked: selected.includes(value),
                            onChange: () => toggleMonth(value),
                          }
                        : { type: 'radio', required: true })}
                    />
                    {value === 'Both' ? 'Both options work for me' : value}
                  </label>
                ))}
              </div>
              {errors[name] && (
                <span className="error" id={name + '-error'}>
                  {errors[name]}
                </span>
              )}
            </fieldset>
          ))}
        </div>
      </section>
      <section className="split">
        <h3>Before you submit</h3>
        <div className="block">
          <p>
            Only the PAPERSS organisers can read your proposal. Your submission stays private. If
            your paper is accepted, we’ll agree with you what to publish.
          </p>
          {error && (
            <p className="error" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="button solid" disabled={saving}>
            {saving ? 'Submitting…' : 'Submit proposal'}
          </button>
        </div>
      </section>
    </form>
  )
}
