import { useEffect, useState, type FormEvent } from 'react'
import {
  createDiscountCode,
  deleteDiscountCode,
  fetchDiscountCodes,
  setDiscountCodeActive,
  UnauthorizedError,
  type DiscountCode,
} from '../../api/admin'

const DEFAULT_PREFIX = 'BEAUTY'
const CODE_PATTERN = /^[A-Za-z0-9]{3,30}$/

// The "Rabattkoder" page: the owner makes codes (BEAUTY10 = 10 % off), switches them on and off, and removes them.
// The name suggests itself from the percentage (10 -> BEAUTY10) until she types her own.
export function DiscountCodesPage({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [codes, setCodes] = useState<DiscountCode[] | null>(null)
  const [percent, setPercent] = useState('10')
  const [codeInput, setCodeInput] = useState('')
  // Once she has typed her own name, the suggestion stops following the percentage
  const [customName, setCustomName] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [created, setCreated] = useState<string | null>(null)

  const percentNumber = Number(percent)
  const percentValid = Number.isInteger(percentNumber) && percentNumber >= 1 && percentNumber <= 100
  const suggestion = percentValid ? `${DEFAULT_PREFIX}${percentNumber}` : DEFAULT_PREFIX
  const code = (customName ? codeInput : suggestion).trim().toUpperCase()
  const codeValid = CODE_PATTERN.test(code)

  useEffect(() => {
    fetchDiscountCodes()
      .then(setCodes)
      .catch((e: Error) => {
        if (e instanceof UnauthorizedError) onUnauthorized()
        else setError(e.message)
      })
  }, [onUnauthorized])

  async function run<T>(action: () => Promise<T>): Promise<T | null> {
    setError(null)
    try {
      return await action()
    } catch (e) {
      if (e instanceof UnauthorizedError) onUnauthorized()
      else setError((e as Error).message)
      return null
    }
  }

  async function create(event: FormEvent) {
    event.preventDefault()
    if (!percentValid || !codeValid) return
    if (percentNumber === 100 && !window.confirm('En kode på 100 % gir gratis time uten betaling. Lage den likevel?')) return
    setSaving(true)
    setCreated(null)
    const result = await run(() => createDiscountCode(code, percentNumber))
    setSaving(false)
    if (result) {
      setCodes((current) => [...(current ?? []), result])
      setCreated(result.code)
      setCustomName(false)
      setCodeInput('')
    }
  }

  async function toggle(c: DiscountCode) {
    const result = await run(() => setDiscountCodeActive(c.id, !c.active))
    if (result) setCodes((current) => (current ?? []).map((x) => (x.id === c.id ? result : x)))
  }

  async function remove(c: DiscountCode) {
    if (!window.confirm(`Slette koden ${c.code}? Gamle bookinger som brukte den påvirkes ikke.`)) return
    const done = await run(() => deleteDiscountCode(c.id).then(() => true))
    if (done) setCodes((current) => (current ?? []).filter((x) => x.id !== c.id))
  }

  return (
    <section className="admin-card">
      <p className="admin-hint">
        Lag en rabattkode du kan gi til en kunde. Kunden skriver koden inn når hen booker, og prosenten trekkes fra hele
        prisen. Du kan slå en kode av uten å slette den, for eksempel når kampanjen er over.
      </p>

      <form className="discount-form" onSubmit={create}>
        <div className="editor-field">
          <label htmlFor="new-percent">Rabatt i prosent</label>
          <input
            id="new-percent"
            type="number"
            min={1}
            max={100}
            value={percent}
            onChange={(e) => {
              setPercent(e.target.value)
              setCreated(null)
            }}
          />
        </div>
        <div className="editor-field">
          <label htmlFor="new-code">Kode</label>
          <input
            id="new-code"
            type="text"
            maxLength={30}
            value={customName ? codeInput : suggestion}
            onChange={(e) => {
              setCustomName(true)
              setCodeInput(e.target.value)
              setCreated(null)
            }}
          />
        </div>
        <button type="submit" className="admin-button" disabled={saving || !percentValid || !codeValid}>
          {saving ? 'Lager…' : 'Lag kode'}
        </button>
      </form>
      <p className="admin-hint">
        Koden foreslås ut fra prosenten (10 → {DEFAULT_PREFIX}10), men du kan skrive din egen. Bare bokstaver og tall, 3 til
        30 tegn. Store og små bokstaver er det samme.
      </p>
      {created && <p className="admin-success">Koden {created} er laget.</p>}
      {error && <p className="error">{error}</p>}

      <h2>Dine koder</h2>
      {codes === null && !error && <p className="admin-muted">Laster…</p>}
      {codes !== null && codes.length === 0 && <p className="admin-muted">Du har ingen rabattkoder ennå.</p>}
      {codes !== null && codes.length > 0 && (
        <ul className="admin-list">
          {codes.map((c) => (
            <li key={c.id}>
              <span>
                <strong>{c.code}</strong> · {c.percent} %{c.percent === 100 && ' (gratis time)'}
                <br />
                <span className={c.active ? 'admin-success' : 'admin-muted'}>{c.active ? 'På' : 'Av'}</span>
              </span>
              <span className="discount-actions">
                <button type="button" className="link-button" onClick={() => toggle(c)}>
                  {c.active ? 'Slå av' : 'Slå på'}
                </button>
                <button type="button" className="link-button" onClick={() => remove(c)}>
                  Slett
                </button>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
