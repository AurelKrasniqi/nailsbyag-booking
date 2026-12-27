import { useEffect, useMemo, useState } from 'react'
import { fetchAppointments, refundAppointment, UnauthorizedError, type AdminAppointment } from '../../api/admin'
import { shortTime } from '../../dates'

const DAY_FORMAT = new Intl.DateTimeFormat('nb-NO', { weekday: 'long', day: 'numeric', month: 'long' })
const MONTH_FORMAT = new Intl.DateTimeFormat('nb-NO', { month: 'long', year: 'numeric' })

// Only bookings that were paid online (and not cancelled) have money that can be sent back
function paidOnline(a: AdminAppointment): boolean {
  return (
    a.paymentMethod === 'VIPPS' &&
    (a.status === 'BOOKED' || a.status === 'COMPLETED') &&
    (a.paymentStatus === 'PAID' || a.paymentStatus === 'PARTIALLY_REFUNDED' || a.paymentStatus === 'REFUNDED')
  )
}

// "2026-12" for a booking's start time
const monthOf = (a: AdminAppointment) => a.startTime.slice(0, 7)

function stepMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number)
  const d = new Date(y, m - 1 + delta, 1)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
}

// The amount she has picked for one booking, waiting for her final "Ja, send"
interface Pick {
  id: number
  amount: number
  custom: boolean
}

// The "Refusjon" page: browse paid bookings month by month (old ones too), tap Refunder on the right customer,
// choose half, all, or another amount, and confirm. Used for no-shows, last-minute cancellations and complaints.
export function RefundsPage({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [appointments, setAppointments] = useState<AdminAppointment[] | null>(null)
  const [month, setMonth] = useState<string | null>(null)
  const [pick, setPick] = useState<Pick | null>(null)
  const [customText, setCustomText] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState<string | null>(null)

  function handleError(e: unknown) {
    if (e instanceof UnauthorizedError) onUnauthorized()
    else setError((e as Error).message)
  }

  useEffect(() => {
    fetchAppointments()
      .then((all) => {
        const paid = all.filter(paidOnline)
        setAppointments(paid)
        // Start on the current month; if nothing was paid then, on the most recent month that has bookings
        const now = new Date()
        const current = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
        const latestWithBookings = paid.map(monthOf).sort().at(-1)
        setMonth(paid.some((a) => monthOf(a) === current) ? current : (latestWithBookings ?? current))
      })
      .catch((e: unknown) => {
        if (e instanceof UnauthorizedError) onUnauthorized()
        else setError((e as Error).message)
      })
  }, [onUnauthorized])

  const months = useMemo(() => (appointments ?? []).map(monthOf).sort(), [appointments])
  const canGoBack = month !== null && months.length > 0 && months[0] < month
  const canGoForward = month !== null && months.length > 0 && months[months.length - 1] > month

  // The month's bookings, newest first, grouped by day
  const days = useMemo(() => {
    const inMonth = (appointments ?? []).filter((a) => monthOf(a) === month).sort((a, b) => b.startTime.localeCompare(a.startTime))
    const groups: { date: string; items: AdminAppointment[] }[] = []
    for (const a of inMonth) {
      const date = a.startTime.slice(0, 10)
      const last = groups[groups.length - 1]
      if (last?.date === date) last.items.push(a)
      else groups.push({ date, items: [a] })
    }
    return groups
  }, [appointments, month])

  function choose(a: AdminAppointment, amount: number, custom = false) {
    setError(null)
    setPick({ id: a.id, amount, custom })
  }

  function close() {
    setPick(null)
    setCustomText('')
    setError(null)
  }

  function change(delta: number) {
    if (month) {
      close()
      setDone(null)
      setMonth(stepMonth(month, delta))
    }
  }

  async function send(a: AdminAppointment) {
    if (!pick) return
    setSaving(true)
    setError(null)
    try {
      const updated = await refundAppointment(a.id, pick.amount)
      setAppointments((current) => (current ?? []).map((x) => (x.id === a.id ? updated : x)))
      setDone(`${pick.amount} kr er sendt tilbake til ${a.customerName}.`)
      close()
    } catch (e) {
      handleError(e)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="admin-card">
      <h2>Send penger tilbake</h2>
      <p className="admin-hint">
        Finn kunden, trykk Refunder og velg hvor mye hun skal få tilbake. Timen avbestilles ikke. Bare timer betalt med
        Vipps vises.
      </p>

      {month && (
        <div className="period-nav refund-month">
          <button type="button" className="link-button" aria-label="Forrige måned" disabled={!canGoBack} onClick={() => change(-1)}>
            ←
          </button>
          <strong className="period-label">{MONTH_FORMAT.format(new Date(`${month}-01T00:00:00`))}</strong>
          <button type="button" className="link-button" aria-label="Neste måned" disabled={!canGoForward} onClick={() => change(1)}>
            →
          </button>
        </div>
      )}

      {done && <p className="admin-success refund-done">✓ {done}</p>}
      {!appointments && !error && <p className="status">Laster…</p>}
      {appointments && days.length === 0 && <p className="admin-muted">Ingen betalte timer denne måneden.</p>}

      {days.map((day) => (
        <div key={day.date} className="refund-day">
          <h3>{DAY_FORMAT.format(new Date(`${day.date}T00:00:00`))}</h3>
          {day.items.map((a) => {
            const left = a.totalPriceNok - a.refundedNok
            const half = Math.floor(left / 2)
            const active = pick?.id === a.id ? pick : null
            return (
              <div key={a.id} className={`refund-card${active ? ' open' : ''}`}>
                <div className="refund-row">
                  <div>
                    <strong>
                      kl. {shortTime(a.startTime.slice(11))} · {a.customerName}
                    </strong>
                    <br />
                    <span className="admin-muted">
                      {a.customerPhone} · {a.serviceNames.join(' + ')}
                    </span>
                  </div>
                  <div className="refund-money">
                    <strong>{a.totalPriceNok} kr</strong>
                    {a.refundedNok > 0 && (
                      <span className="refund-badge">{left === 0 ? 'Fullt refundert' : `Refundert ${a.refundedNok} kr`}</span>
                    )}
                  </div>
                </div>

                {left > 0 && !active && (
                  <button type="button" className="admin-button refund-open" onClick={() => choose(a, 0)}>
                    Refunder
                  </button>
                )}

                {active && (
                  <div className="refund-panel">
                    <p className="refund-question">Hvor mye skal {a.customerName} få tilbake?</p>
                    <div className="refund-choices">
                      {half > 0 && (
                        <button type="button" className={active.amount === half && !active.custom ? 'selected' : ''} onClick={() => choose(a, half)}>
                          Halvparten<span>{half} kr</span>
                        </button>
                      )}
                      <button type="button" className={active.amount === left && !active.custom ? 'selected' : ''} onClick={() => choose(a, left)}>
                        {a.refundedNok > 0 ? 'Resten' : 'Hele beløpet'}
                        <span>{left} kr</span>
                      </button>
                      <button type="button" className={active.custom ? 'selected' : ''} onClick={() => choose(a, Number(customText) || 0, true)}>
                        Annet beløp<span>velg selv</span>
                      </button>
                    </div>

                    {active.custom && (
                      <label className="refund-custom">
                        Beløp i kroner (1–{left})
                        <input
                          type="number"
                          min={1}
                          max={left}
                          step={1}
                          inputMode="numeric"
                          value={customText}
                          autoFocus
                          onChange={(e) => {
                            setCustomText(e.target.value)
                            choose(a, Number(e.target.value) || 0, true)
                          }}
                        />
                      </label>
                    )}

                    {error && <p className="error">{error}</p>}

                    <div className="refund-confirm">
                      <button
                        type="button"
                        className="admin-button"
                        disabled={saving || active.amount < 1 || active.amount > left}
                        onClick={() => send(a)}
                      >
                        {saving ? 'Sender…' : active.amount >= 1 ? `Send ${active.amount} kr tilbake` : 'Velg et beløp'}
                      </button>
                      <button type="button" className="link-button" onClick={close}>
                        Avbryt
                      </button>
                    </div>
                    <p className="admin-muted refund-warning">Pengene går tilbake til kundens Vipps. Dette kan ikke angres.</p>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      ))}
    </section>
  )
}
