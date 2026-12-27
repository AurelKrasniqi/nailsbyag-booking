import { useCallback, useEffect, useState } from 'react'
import { isLoggedIn, logout } from './api/admin'
import { fetchEmployees } from './api/availability'
import { AboutSettings } from './components/admin/AboutSettings'
import { AccountingPage } from './components/admin/AccountingPage'
import { BlockTimePage } from './components/admin/BlockTimePage'
import { DiscountCodesPage } from './components/admin/DiscountCodesPage'
import { ExceptionsEditor } from './components/admin/ExceptionsEditor'
import { IncomePage } from './components/admin/IncomePage'
import { LoginForm } from './components/admin/LoginForm'
import { MessagesPage } from './components/admin/MessagesPage'
import { OpeningHoursEditor } from './components/admin/OpeningHoursEditor'
import { OverviewPage } from './components/admin/OverviewPage'
import { RefundsPage } from './components/admin/RefundsPage'
import { PriceListEditor } from './components/admin/PriceListEditor'
import { TermsEditor } from './components/admin/TermsEditor'
import { UpcomingAppointments } from './components/admin/UpcomingAppointments'
import './AdminPage.css'

// The dashboard has one page per topic. The page is the part of the address after #/admin
// (/#/admin = overview, /#/admin/timer, /#/admin/kalender, /#/admin/apningstider, /#/admin/priser, /#/admin/rabattkoder, /#/admin/meldinger, /#/admin/om-oss, /#/admin/vilkar, /#/admin/inntekt, /#/admin/regnskap, /#/admin/refusjon).
type PageKey = 'oversikt' | 'timer' | 'kalender' | 'apningstider' | 'priser' | 'rabattkoder' | 'meldinger' | 'om-oss' | 'vilkar' | 'inntekt' | 'regnskap' | 'refusjon'

const PAGES: { key: PageKey; label: string; href: string; title: string }[] = [
  { key: 'oversikt', label: 'Oversikt', href: '#/admin', title: 'Oversikt' },
  { key: 'timer', label: 'Timer', href: '#/admin/timer', title: 'Kommende timer' },
  { key: 'refusjon', label: 'Refusjon', href: '#/admin/refusjon', title: 'Refusjon' },
  { key: 'kalender', label: 'Kalender', href: '#/admin/kalender', title: 'Kalender' },
  { key: 'apningstider', label: 'Åpningstider', href: '#/admin/apningstider', title: 'Åpningstider' },
  { key: 'priser', label: 'Priser', href: '#/admin/priser', title: 'Priser og behandlinger' },
  { key: 'rabattkoder', label: 'Rabattkoder', href: '#/admin/rabattkoder', title: 'Rabattkoder' },
  { key: 'meldinger', label: 'Meldinger', href: '#/admin/meldinger', title: 'Meldinger til kunder' },
  { key: 'om-oss', label: 'Om oss', href: '#/admin/om-oss', title: 'Om oss' },
  { key: 'vilkar', label: 'Vilkår', href: '#/admin/vilkar', title: 'Salgsvilkår' },
  { key: 'inntekt', label: 'Inntekt', href: '#/admin/inntekt', title: 'Inntekt' },
  { key: 'regnskap', label: 'Regnskap', href: '#/admin/regnskap', title: 'Regnskap' },
]

function pageFromHash(hash: string): PageKey {
  const part = hash.slice('#/admin'.length).replace(/^\//, '')
  return PAGES.find((p) => p.key === part)?.key ?? 'oversikt'
}

// Reached at /#/admin. Not linked from the public site.
export function AdminPage({ hash }: { hash: string }) {
  const [loggedIn, setLoggedIn] = useState(isLoggedIn)
  const [employeeId, setEmployeeId] = useState<number | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Stable identity: the pages list it as an effect dependency
  const handleUnauthorized = useCallback(() => setLoggedIn(false), [])

  useEffect(() => {
    if (!loggedIn) return
    fetchEmployees()
      .then((employees) => setEmployeeId(employees[0]?.id ?? null))
      .catch((e: Error) => setError(e.message))
  }, [loggedIn])

  const page = pageFromHash(hash)
  const current = PAGES.find((p) => p.key === page)!

  return (
    <div className="admin-page">
      <header className="admin-header">
        <strong>The Beauty Room · Admin</strong>
        <span>
          <a href="#/">Til nettsiden</a>
          {loggedIn && (
            <>
              {' · '}
              <button
                type="button"
                className="link-button"
                onClick={() => {
                  logout()
                  setLoggedIn(false)
                }}
              >
                Logg ut
              </button>
            </>
          )}
        </span>
      </header>

      {!loggedIn ? (
        <main className="admin-main">
          <LoginForm onLoggedIn={() => setLoggedIn(true)} />
        </main>
      ) : (
        <div className="admin-shell">
          <nav className="admin-nav" aria-label="Admin">
            {PAGES.map((p) => (
              <a
                key={p.key}
                href={p.href}
                className={p.key === page ? 'active' : ''}
                aria-current={p.key === page ? 'page' : undefined}
              >
                {p.label}
              </a>
            ))}
          </nav>

          <main className="admin-main">
            <h1 className="admin-page-title">{current.title}</h1>
            {error && <p className="error">{error}</p>}

            {page === 'oversikt' && employeeId !== null && (
              <OverviewPage employeeId={employeeId} onUnauthorized={handleUnauthorized} />
            )}
            {page === 'timer' && <UpcomingAppointments onUnauthorized={handleUnauthorized} />}
            {page === 'refusjon' && <RefundsPage onUnauthorized={handleUnauthorized} />}
            {page === 'priser' && <PriceListEditor onUnauthorized={handleUnauthorized} />}
            {page === 'rabattkoder' && <DiscountCodesPage onUnauthorized={handleUnauthorized} />}
            {page === 'meldinger' && <MessagesPage onUnauthorized={handleUnauthorized} />}
            {page === 'om-oss' && <AboutSettings onUnauthorized={handleUnauthorized} />}
            {page === 'vilkar' && <TermsEditor onUnauthorized={handleUnauthorized} />}
            {page === 'regnskap' && <AccountingPage onUnauthorized={handleUnauthorized} />}
            {page === 'inntekt' && <IncomePage onUnauthorized={handleUnauthorized} />}
            {page === 'kalender' && employeeId !== null && (
              <BlockTimePage employeeId={employeeId} onUnauthorized={handleUnauthorized} />
            )}
            {page === 'apningstider' && employeeId !== null && (
              <div className="admin-two-columns">
                <OpeningHoursEditor employeeId={employeeId} onUnauthorized={handleUnauthorized} />
                <ExceptionsEditor employeeId={employeeId} onUnauthorized={handleUnauthorized} />
              </div>
            )}
          </main>
        </div>
      )}
    </div>
  )
}
