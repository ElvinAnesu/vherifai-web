import type { ReactNode } from 'react'
import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { BrowserRouter, Link, NavLink, Outlet, Route, Routes, useSearchParams } from 'react-router-dom'
import {
  lookupIdentifier,
  sendChatMessage,
  submitReport,
  type ChatMessage,
  type LookupResponse,
} from './lib/api'

type SeoProps = {
  title: string
  description: string
}

type InfoBlock = {
  title: string
  body: string
}

type Bubble = ChatMessage & {
  id: string
}

const STARTER_MESSAGES: Bubble[] = [
  {
    id: 'assistant-1',
    role: 'assistant',
    content:
      'Hi, I am Pulse. Send me a paybill, till number, or ask how Vherifai works. I will keep it short and clear.',
  },
]

function useSeo({ title, description }: SeoProps) {
  useEffect(() => {
    document.title = title
    const meta = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (meta) meta.setAttribute('content', description)
  }, [title, description])
}

function businessName(business: LookupResponse['business']) {
  return business?.official_business_name ?? business?.trading_name ?? 'Unknown business'
}

function createId() {
  return typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`
}

function InfoCard({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <section className="glass-card">
      {title ? <h2>{title}</h2> : null}
      {children}
    </section>
  )
}

function Hero({
  eyebrow,
  title,
  description,
  actions,
  aside,
}: {
  eyebrow: string
  title: string
  description: string
  actions?: ReactNode
  aside?: ReactNode
}) {
  return (
    <section className="hero-shell">
      <div className="hero-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="lead">{description}</p>
        {actions ? <div className="action-row">{actions}</div> : null}
      </div>
      {aside ? <div className="hero-aside">{aside}</div> : null}
    </section>
  )
}

function Shell() {
  return (
    <div className="app-shell">
      <div className="bg-orb bg-orb-a" />
      <div className="bg-orb bg-orb-b" />
      <div className="bg-grid" />

      <header className="topbar">
        <div className="container topbar-inner">
          <Link to="/" className="brand" aria-label="Vherifai home">
            <img className="brand-logo" src="/vherifai-logo.svg" alt="" aria-hidden="true" />
            <span>
              <strong>Vherifai</strong>
              <small>Future proof verification</small>
            </span>
          </Link>

          <nav className="nav">
            <NavLink to="/lookup" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Lookup
            </NavLink>
            <NavLink to="/report" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              Report
            </NavLink>
            <NavLink to="/how-it-works" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              How it works
            </NavLink>
            <NavLink to="/faq" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              FAQ
            </NavLink>
          </nav>

          <div className="topbar-actions">
            <Link className="button ghost" to="/lookup">
              Verify now
            </Link>
            <Link className="button primary" to="/report">
              Report a risk
            </Link>
          </div>
        </div>
      </header>

      <main className="container page-content">
        <Outlet />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <p>Vherifai helps people verify payment numbers and report suspicious activity.</p>
          <div className="footer-links">
            <Link to="/privacy">Privacy</Link>
            <Link to="/terms">Terms</Link>
            <Link to="/contact">Contact</Link>
          </div>
        </div>
      </footer>

      <ChatWidget />
    </div>
  )
}

function StatChip({ value, label }: { value: string; label: string }) {
  return (
    <div className="stat-chip">
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  )
}

function HomePage() {
  useSeo({
    title: 'Vherifai | Verify before you pay',
    description: 'A futuristic public site for verifying Kenyan paybills and till numbers, then reporting suspicious activity.',
  })

  const highlights = useMemo(
    () => [
      {
        title: 'Instant verification',
        body: 'Check a paybill or till number before you send money and see the business identity in seconds.',
      },
      {
        title: 'Trust signals',
        body: 'Review the category, status, location, and any notes attached to a registry entry.',
      },
      {
        title: 'Simple reporting',
        body: 'Submit a suspicious number with evidence so the registry stays sharp and useful.',
      },
    ],
    [],
  )

  return (
    <div className="stack">
      <Hero
        eyebrow="Public verification"
        title="A faster way to know who is behind the number."
        description="Vherifai turns payment identifiers into a clean trust layer. Verify a paybill, inspect a till number, and report what does not look right."
        actions={
          <>
            <Link className="button primary" to="/lookup">
              Start a lookup
            </Link>
            <Link className="button ghost" to="/report">
              Submit a report
            </Link>
          </>
        }
        aside={
          <div className="hero-panel">
            <div className="hero-brand-card">
              <img className="hero-brand-logo" src="/vherifai-logo.svg" alt="" aria-hidden="true" />
              <div>
                <strong>Vherifai</strong>
                <p>Verify before you pay.</p>
              </div>
            </div>
            <StatChip value="Live" label="lookup entry point" />
            <StatChip value="Secure" label="server-side chat" />
            <StatChip value="Fast" label="public report flow" />
          </div>
        }
      />

      <div className="feature-grid">
        {highlights.map((item) => (
          <InfoCard key={item.title} title={item.title}>
            <p>{item.body}</p>
          </InfoCard>
        ))}
      </div>

      <div className="split-grid">
        <InfoCard title="How it feels">
          <ul className="list">
            <li>Glassy, dark, and premium.</li>
            <li>Fast actions for lookup and reporting.</li>
            <li>A floating assistant for instant guidance.</li>
          </ul>
        </InfoCard>

        <InfoCard title="What stays behind the scenes">
          <ul className="list">
            <li>The public site stays read-only for lookups.</li>
            <li>Reports and chat go through the backend only.</li>
            <li>The admin console remains separate and private.</li>
          </ul>
        </InfoCard>
      </div>
    </div>
  )
}

function LookupPage() {
  useSeo({
    title: 'Lookup | Vherifai',
    description: 'Search a paybill or till number to see which business it belongs to and any known details.',
  })

  const [searchParams] = useSearchParams()
  const [value, setValue] = useState(searchParams.get('value') ?? '')
  const [result, setResult] = useState<LookupResponse | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const query = value.trim()

    if (!query) {
      setError('Enter a paybill or till number to continue.')
      setResult(null)
      return
    }

    setLoading(true)
    setError('')

    try {
      const response = await lookupIdentifier(query)
      setResult(response)
    } catch (err) {
      setResult(null)
      setError(err instanceof Error ? err.message : 'Lookup failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="stack">
      <Hero
        eyebrow="Lookup"
        title="Search the registry."
        description="Enter a paybill or till number and Vherifai will show the linked business in a clean verification card."
      />

      <div className="split-grid">
        <InfoCard title="Find a number">
          <form className="form" onSubmit={onSubmit}>
            <label className="field">
              <span>Paybill or till number</span>
              <input
                value={value}
                onChange={(event) => setValue(event.target.value)}
                placeholder="e.g. 303030 or 548800"
              />
            </label>

            <div className="action-row">
              <button className="button primary" type="submit" disabled={loading}>
                {loading ? 'Looking up...' : 'Lookup'}
              </button>
              <Link className="button ghost" to="/report">
                Report a concern
              </Link>
            </div>
          </form>
        </InfoCard>

        <InfoCard title="What you get">
          <ul className="list">
            <li>The business name and category.</li>
            <li>The verification status attached to the number.</li>
            <li>Extra paybill or till details when available.</li>
          </ul>
        </InfoCard>
      </div>

      {error ? (
        <InfoCard>
          <p className="error-text">{error}</p>
        </InfoCard>
      ) : null}

      {result ? <LookupResultCard result={result} /> : null}
    </div>
  )
}

function LookupResultCard({ result }: { result: LookupResponse }) {
  const business = result.business
  const category = business?.vf_business_categories?.name ?? 'Uncategorised'
  const status = business?.verification_status ?? 'pending'

  return (
    <section className="result-wrap">
      <div className="result-glow" />
      <InfoCard title="Lookup result">
        <div className="result-header">
          <div>
            <p className="eyebrow">{result.type === 'paybill' ? 'Paybill' : 'Till number'}</p>
            <h2>{businessName(business)}</h2>
            <p className="muted">Identifier: {result.identifier}</p>
          </div>

          <div className={`pill ${status === 'verified' ? 'pill-good' : 'pill-warn'}`}>{status}</div>
        </div>

        <div className="detail-grid">
          <div>
            <strong>Category</strong>
            <p>{category}</p>
          </div>
          <div>
            <strong>Source</strong>
            <p>{business?.source ?? 'Not listed'}</p>
          </div>
          <div>
            <strong>Location</strong>
            <p>{business?.location ?? 'Not listed'}</p>
          </div>
          <div>
            <strong>Contact</strong>
            <p>{business?.contact_number ?? 'Not listed'}</p>
          </div>
        </div>

        {result.type === 'paybill' ? (
          <div className="stack-tight">
            <div className="subcard">
              <strong>Paybill details</strong>
              <p>Account number: {result.paybill.account_number ?? 'Not listed'}</p>
              <p>Payment type: {result.paybill.payment_type ?? 'Not listed'}</p>
              <p>Send money: {result.paybill.send_money ?? 'Not listed'}</p>
            </div>

            {result.branch ? (
              <div className="subcard">
                <strong>Branch</strong>
                <p>{result.branch.name}</p>
                <p>{result.branch.location ?? 'No branch location listed'}</p>
                <p>{result.branch.contact_number ?? 'No branch phone listed'}</p>
              </div>
            ) : null}
          </div>
        ) : (
          <div className="subcard">
            <strong>Till details</strong>
            <p>Account number: {result.tillNumber.account_number ?? 'Not listed'}</p>
            <p>Fraud complaints: {result.tillNumber.fraud_complaints}</p>
          </div>
        )}
      </InfoCard>
    </section>
  )
}

function ReportPage() {
  useSeo({
    title: 'Report | Vherifai',
    description: 'Submit an incidence or suspicious payment number report through Vherifai.',
  })

  const [referenceType, setReferenceType] = useState<'paybill' | 'till_number' | 'phone'>('paybill')
  const [referenceValue, setReferenceValue] = useState('')
  const [review, setReview] = useState('')
  const [userp, setUserp] = useState('')
  const [name, setName] = useState('')
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    if (!referenceValue.trim() || !review.trim()) {
      setError('Reference value and report details are required.')
      setSuccess('')
      return
    }

    setLoading(true)
    setError('')
    setSuccess('')

    try {
      await submitReport({
        reference_type: referenceType,
        reference_value: referenceValue.trim(),
        review: review.trim(),
        userp: userp.trim() || undefined,
        name: name.trim() || undefined,
        evidence: files,
      })

      setSuccess('Your report has been submitted.')
      setReferenceValue('')
      setReview('')
      setUserp('')
      setName('')
      setFiles([])
      event.currentTarget.reset()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Report submission failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="stack">
      <Hero
        eyebrow="Report"
        title="Send in a suspicious number."
        description="Use this form to report a paybill, till number, or phone number when something looks wrong."
      />

      <div className="split-grid">
        <InfoCard title="Submit a report">
          <form className="form" onSubmit={onSubmit}>
            <label className="field">
              <span>Reference type</span>
              <select value={referenceType} onChange={(event) => setReferenceType(event.target.value as typeof referenceType)}>
                <option value="paybill">Paybill</option>
                <option value="till_number">Till number</option>
                <option value="phone">Phone</option>
              </select>
            </label>

            <label className="field">
              <span>Reference value</span>
              <input value={referenceValue} onChange={(event) => setReferenceValue(event.target.value)} placeholder="Number or phone" />
            </label>

            <label className="field">
              <span>Your name</span>
              <input value={name} onChange={(event) => setName(event.target.value)} placeholder="Optional" />
            </label>

            <label className="field">
              <span>Your phone or handle</span>
              <input value={userp} onChange={(event) => setUserp(event.target.value)} placeholder="Optional" />
            </label>

            <label className="field">
              <span>What happened?</span>
              <textarea
                rows={6}
                value={review}
                onChange={(event) => setReview(event.target.value)}
                placeholder="Describe the issue and include any useful context."
              />
            </label>

            <label className="field">
              <span>Evidence</span>
              <input
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif,application/pdf"
                onChange={(event) => setFiles(Array.from(event.target.files ?? []))}
              />
            </label>

            <div className="action-row">
              <button className="button primary" type="submit" disabled={loading}>
                {loading ? 'Submitting...' : 'Submit report'}
              </button>
            </div>
          </form>
        </InfoCard>

        <div className="stack-tight">
          <InfoCard title="What to include">
            <ul className="list">
              <li>The exact number or phone you are reporting.</li>
              <li>A short description of what happened.</li>
              <li>Evidence files if you have screenshots or receipts.</li>
            </ul>
          </InfoCard>

          {success ? (
            <InfoCard>
              <p className="success-text">{success}</p>
            </InfoCard>
          ) : null}

          {error ? (
            <InfoCard>
              <p className="error-text">{error}</p>
            </InfoCard>
          ) : null}
        </div>
      </div>
    </div>
  )
}

function HowItWorksPage() {
  return (
    <InfoPage
      eyebrow="How it works"
      title="How Vherifai works"
      description="A simple trust flow: search the number, read the result, and report anything suspicious."
      blocks={[
        {
          title: '1. Search a number',
          body: 'Enter a paybill or till number in the lookup page. The backend checks the registry and returns the known business details.',
        },
        {
          title: '2. Read the result',
          body: 'You can see the business name, category, location, verification status, and any available paybill or till metadata.',
        },
        {
          title: '3. Report a problem',
          body: 'If a number looks suspicious, submit a report with the number, description, and evidence.',
        },
      ]}
    />
  )
}

function FaqPage() {
  return (
    <InfoPage
      eyebrow="FAQ"
      title="Frequently asked questions"
      description="Common questions about verification, reports, and how the public site works."
      blocks={[
        {
          title: 'What does a verification result mean?',
          body: 'A result shows the registry data Vherifai knows about that number, including the linked business and available metadata.',
        },
        {
          title: 'Can I trust the result completely?',
          body: 'Use Vherifai as a strong signal, but still verify with the business directly before sending money.',
        },
        {
          title: 'What happens when I submit a report?',
          body: 'The backend stores the report and any evidence so the registry can be reviewed later.',
        },
        {
          title: 'Is the public site the same as the admin console?',
          body: 'No. The public site is for lookups and reports. The admin console is for maintaining the registry.',
        },
      ]}
    />
  )
}

function ContactPage() {
  return (
    <InfoPage
      eyebrow="Contact"
      title="Get in touch"
      description="The report flow is the best way to reach the Vherifai team right now."
      blocks={[
        {
          title: 'For corrections',
          body: 'Use the report form and include the identifier plus the correction you want to make.',
        },
        {
          title: 'For suspicious activity',
          body: 'Submit the number, a short explanation, and any screenshots or receipts that help explain the issue.',
        },
        {
          title: 'For product use',
          body: 'If you are using Vherifai as a visitor, the lookup page is the quickest entry point.',
        },
      ]}
    />
  )
}

function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="Privacy policy"
      description="A short privacy statement for the public Vherifai site."
      blocks={[
        {
          title: 'What we collect',
          body: 'The public site only collects what you type into the lookup or report forms, plus any files you choose to upload.',
        },
        {
          title: 'How it is used',
          body: 'Lookup inputs help the backend find the matching registry entry. Reports are stored so the team can review them later.',
        },
        {
          title: 'What to avoid',
          body: 'Do not share personal data you do not want stored. Keep report details focused on the payment identifier or incident.',
        },
      ]}
    />
  )
}

function TermsPage() {
  return (
    <InfoPage
      eyebrow="Terms"
      title="Terms of use"
      description="Basic terms for using the public Vherifai website."
      blocks={[
        {
          title: 'Use the site carefully',
          body: 'Vherifai provides registry data and public reports, but it does not replace your own judgment or direct confirmation with a business.',
        },
        {
          title: 'Data freshness',
          body: 'The registry is only as accurate as the data that has been entered and maintained. Always double-check before sending money.',
        },
        {
          title: 'Reports and evidence',
          body: 'Reports should be truthful and focused on the payment identifier or incident you are describing.',
        },
      ]}
    />
  )
}

function InfoPage({
  eyebrow,
  title,
  description,
  blocks,
}: {
  eyebrow: string
  title: string
  description: string
  blocks: InfoBlock[]
}) {
  useSeo({ title, description })

  return (
    <div className="stack">
      <Hero eyebrow={eyebrow} title={title} description={description} />
      <div className="info-grid">
        {blocks.map((block) => (
          <InfoCard key={block.title} title={block.title}>
            <p>{block.body}</p>
          </InfoCard>
        ))}
      </div>
    </div>
  )
}

function NotFoundPage() {
  useSeo({
    title: 'Page not found | Vherifai',
    description: 'The requested Vherifai page could not be found.',
  })

  return (
    <InfoCard title="Page not found">
      <p>The page you are looking for does not exist.</p>
      <div className="action-row">
        <Link className="button primary" to="/">
          Go home
        </Link>
      </div>
    </InfoCard>
  )
}

function ChatWidget() {
  const [open, setOpen] = useState(true)
  const [messages, setMessages] = useState<Bubble[]>(STARTER_MESSAGES)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [lookup, setLookup] = useState<LookupResponse | null>(null)
  const endRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })
  }, [messages, open, lookup])

  async function submitMessage(text: string) {
    const cleanText = text.trim()
    if (!cleanText || loading) return

    const userMessage: Bubble = { id: createId(), role: 'user', content: cleanText }
    const nextMessages = [...messages, userMessage]

    setMessages(nextMessages)
    setInput('')
    setLoading(true)

    try {
      const response = await sendChatMessage(
        cleanText,
        nextMessages.map(({ role, content }) => ({ role, content })),
      )

      setMessages((current) => [
        ...current,
        { id: createId(), role: 'assistant', content: response.reply },
      ])
      setLookup(response.lookup ?? null)
    } catch (err) {
      setMessages((current) => [
        ...current,
        {
          id: createId(),
          role: 'assistant',
          content: err instanceof Error ? err.message : 'Chat failed',
        },
      ])
      setLookup(null)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className={`chat-shell ${open ? 'open' : ''}`}>
      <button className="chat-fab" type="button" onClick={() => setOpen((value) => !value)}>
        <img className="chat-fab-logo" src="/vherifai-logo.svg" alt="" aria-hidden="true" />
        <span className="chat-fab-dot" />
        Pulse
      </button>

      {open ? (
        <aside className="chat-panel" aria-label="Vherifai assistant">
          <div className="chat-header">
            <div>
              <p className="eyebrow">Assistant</p>
              <strong>Pulse</strong>
            </div>
            <button className="chat-close" type="button" onClick={() => setOpen(false)}>
              Close
            </button>
          </div>

          <div className="chat-body">
            {messages.map((message) => (
              <div key={message.id} className={`chat-bubble ${message.role}`}>
                {message.content}
              </div>
            ))}

            {lookup ? <LookupMiniCard lookup={lookup} /> : null}
            <div ref={endRef} />
          </div>

          <div className="chat-prompts">
            {['How does Vherifai work?', 'Check 303030', 'How do I report a problem?'].map((prompt) => (
              <button key={prompt} type="button" className="prompt-chip" onClick={() => submitMessage(prompt)} disabled={loading}>
                {prompt}
              </button>
            ))}
          </div>

          <form
            className="chat-form"
            onSubmit={(event) => {
              event.preventDefault()
              void submitMessage(input)
            }}
          >
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask about a number or report flow"
            />
            <button className="button primary" type="submit" disabled={loading}>
              {loading ? '...' : 'Send'}
            </button>
          </form>
        </aside>
      ) : null}
    </div>
  )
}

function LookupMiniCard({ lookup }: { lookup: LookupResponse }) {
  const business = lookup.business
  const status = business?.verification_status ?? 'pending'

  return (
    <div className="chat-lookup">
      <strong>{businessName(business)}</strong>
      <p>{lookup.identifier}</p>
      <div className="chat-lookup-meta">
        <span>{lookup.type === 'paybill' ? 'Paybill' : 'Till number'}</span>
        <span>{status}</span>
      </div>
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Shell />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/lookup" element={<LookupPage />} />
          <Route path="/report" element={<ReportPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/privacy" element={<PrivacyPage />} />
          <Route path="/terms" element={<TermsPage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  )
}
