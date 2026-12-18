import { useEffect, useMemo, useState } from 'react'
import { Activity, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronDown, ClipboardList, Clock3, Eye, EyeOff, FileText, Flower2, History, LayoutDashboard, LogOut, Menu, MessageSquareText, PencilLine, Plus, Search, Sparkles, Star, Users, X } from 'lucide-react'
import { api, apiMessage, type Employee, type Review, type User } from './api'

type Toast = { text: string; kind: 'success' | 'error' }
const monthNow = () => new Date().toISOString().slice(0, 7)
const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const monthLabel = (month: string) => {
  const [year, monthNumber] = month.slice(0, 7).split('-').map(Number)
  return year && monthNumber >= 1 && monthNumber <= 12 ? `${monthNames[monthNumber - 1]} ${year}` : month
}
const initials = (name: string) => name.split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase()
const colors = ['lavender', 'peach', 'mint', 'sky', 'rose']

export default function App() {
  const [user, setUser] = useState<User | null>(null)
  const [booting, setBooting] = useState(true)
  const [toast, setToast] = useState<Toast | null>(null)
  const [mobileNav, setMobileNav] = useState(false)
  const [view, setView] = useState<'overview' | 'reviews' | 'my-feedback'>('overview')
  const [publicPage, setPublicPage] = useState<'login' | 'guide'>(() => window.location.pathname === '/guide' ? 'guide' : 'login')

  useEffect(() => {
    const syncPublicPage = () => setPublicPage(window.location.pathname === '/guide' ? 'guide' : 'login')
    window.addEventListener('popstate', syncPublicPage)
    return () => window.removeEventListener('popstate', syncPublicPage)
  }, [])

  useEffect(() => {
    const token = localStorage.getItem('crystal_access_token')
    if (!token) { setBooting(false); return }
    api.get('/auth/me').then((res) => setUser(res.data.data)).catch(() => localStorage.removeItem('crystal_access_token')).finally(() => setBooting(false))
    const expired = () => setUser(null)
    window.addEventListener('crystal:session-expired', expired)
    return () => window.removeEventListener('crystal:session-expired', expired)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => setToast(null), 4000)
    return () => window.clearTimeout(timer)
  }, [toast])

  if (booting) return <div className="loading-screen"><div className="brand-mark"><Flower2 size={22} /></div><span>Getting your space ready…</span></div>
  if (!user) return publicPage === 'guide'
    ? <UserGuide onBack={() => { window.history.pushState({}, '', '/'); setPublicPage('login') }} />
    : <Login onLogin={setUser} onGuide={() => { window.history.pushState({}, '', '/guide'); setPublicPage('guide') }} />

  const logout = () => { localStorage.removeItem('crystal_access_token'); setUser(null) }
  return <div className="app-shell">
    <aside className={`sidebar ${mobileNav ? 'sidebar-open' : ''}`}>
      <div className="brand"><div className="brand-mark"><Flower2 size={22} strokeWidth={2.2} /></div><span>bloom<span className="brand-light">desk</span></span><button className="mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={18} /></button></div>
      <div className="workspace"><div className="workspace-icon">C</div><div><strong>Bloomdesk Studio</strong><small>People workspace</small></div></div>
      <p className="nav-caption">WORKSPACE</p>
      <nav className="side-nav">
        <button className={view === 'overview' ? 'nav-item active' : 'nav-item'} onClick={() => { setView('overview'); setMobileNav(false) }}><LayoutDashboard size={18} />Overview</button>
        {user.role === 'manager' && <button className={view === 'reviews' ? 'nav-item active' : 'nav-item'} onClick={() => { setView('reviews'); setMobileNav(false) }}><ClipboardList size={18} />Review cycle<span className="nav-pill">Monthly</span></button>}
        {user.role === 'employee' && <button className={view === 'my-feedback' ? 'nav-item active' : 'nav-item'} onClick={() => { setView('my-feedback'); setMobileNav(false) }}><Activity size={18} />My feedback</button>}
      </nav>
      <div className="sidebar-spacer" />
      <div className="sidebar-note"><div className="note-icon"><Sparkles size={16} /></div><strong>A little progress, every month.</strong><p>Small moments of feedback make the biggest difference.</p></div>
      <div className="profile-row"><div className="avatar avatar-purple">{initials(user.fullName)}</div><div className="profile-copy"><strong>{user.fullName}</strong><small>{user.role === 'manager' ? 'People manager' : 'Team member'}</small></div><button className="icon-button profile-menu" onClick={logout} aria-label="Log out"><LogOut size={17} /></button></div>
    </aside>
    {mobileNav && <button className="mobile-backdrop" aria-label="Close menu" onClick={() => setMobileNav(false)} />}
    <main className="main-area">
      <header className="topbar"><button className="mobile-menu icon-button" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><span className="crumb-slash">/</span><strong>{view === 'reviews' ? 'Review cycle' : view === 'my-feedback' ? 'My feedback' : 'Overview'}</strong></div><div className="topbar-right"><span className="date-chip"><CalendarDays size={15} />{new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span><div className="top-avatar">{initials(user.fullName)}</div></div></header>
      {view === 'reviews' && user.role === 'manager' ? <ManagerDashboard notify={setToast} /> : user.role === 'manager' ? <ManagerOverview user={user} notify={setToast} onReviews={() => setView('reviews')} /> : <EmployeeDashboard user={user} view={view === 'my-feedback' ? 'my-feedback' : 'overview'} notify={setToast} onViewFeedback={() => setView('my-feedback')} />}
    </main>
    {toast && <div className={`toast ${toast.kind}`}><span className="toast-icon">{toast.kind === 'success' ? <Check size={16} /> : <X size={16} />}</span>{toast.text}<button onClick={() => setToast(null)} aria-label="Dismiss"><X size={15} /></button></div>}
  </div>
}

function Login({ onLogin, onGuide }: { onLogin: (user: User) => void; onGuide: () => void }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setBusy(true); setError('')
    try {
      const { data } = await api.post('/auth/login', { email, password })
      localStorage.setItem('crystal_access_token', data.data.accessToken)
      onLogin(data.data.user)
    } catch (err) { setError(apiMessage(err, 'Please check your email and password.')) } finally { setBusy(false) }
  }
  return <div className="login-page"><div className="login-art"><div className="art-orb orb-one"/><div className="art-orb orb-two"/><div className="art-content"><div className="brand brand-white"><div className="brand-mark"><Flower2 size={22} /></div><span>bloom<span className="brand-light">desk</span></span></div><div className="art-quote"><div className="quote-stars"><Star size={15} fill="currentColor"/><Star size={15} fill="currentColor"/><Star size={15} fill="currentColor"/><Star size={15} fill="currentColor"/><Star size={15} fill="currentColor"/></div><h1>Great teams grow through great conversations.</h1><p>Make space for the feedback that helps everyone do their best work.</p><div className="art-team"><div className="avatar-stack"><span className="stack-a">AM</span><span className="stack-b">JL</span><span className="stack-c">SK</span><span className="stack-d">+</span></div><span>Made for teams that care</span></div></div><div className="art-footer">A more human way to check in.</div></div></div><div className="login-panel"><div className="login-form-wrap"><div className="mobile-brand brand"><div className="brand-mark"><Flower2 size={22} /></div><span>bloom<span className="brand-light">desk</span></span></div><div className="eyebrow"><span className="eyebrow-dot"/> YOUR TEAM, IN SYNC</div><h2>Welcome back</h2><p className="login-subtitle">Sign in to pick up where your team left off.</p><form onSubmit={submit} className="login-form"><label>Email address<div className="input-wrap"><input type="email" autoComplete="username" placeholder="you@company.com" required value={email} onChange={(e) => setEmail(e.target.value)} /></div></label><label>Password<div className="input-wrap"><input type={showPassword ? "text" : "password"} autoComplete="current-password" placeholder="Enter your password" required value={password} onChange={(e) => setPassword(e.target.value)} /><button type="button" className="password-toggle" aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div></label>{error && <div className="form-error">{error}</div>}<button className="primary-button login-submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<ArrowRight size={17}/></button></form><div className="login-foot"><span>🔒</span> Your team space is private and secure</div><button className="guide-link" type="button" onClick={onGuide}>Recruiter? View the demo guide <ArrowRight size={14}/></button></div><div className="login-copyright">© 2026 Bloomdesk <span>·</span> People first, always</div></div></div>
}

function UserGuide({ onBack }: { onBack: () => void }) {
  const employeeAccounts = ['john@example.test', 'jordan@example.test', 'morgan@example.test', 'avery.chen@example.test', 'samira.patel@example.test', 'mateo.rivera@example.test', 'priya.nair@example.test', 'noah.williams@example.test', 'leila.hassan@example.test']
  return <main className="guide-page"><header className="guide-header"><a className="brand" href="/" onClick={(event) => { event.preventDefault(); onBack() }}><span className="brand-mark"><Flower2 size={22}/></span><span>bloom<span className="brand-light">desk</span></span></a><button className="secondary-button" onClick={onBack}>Back to sign in <ArrowRight size={15}/></button></header><div className="guide-content"><div className="eyebrow"><span className="eyebrow-dot"/> RECRUITER DEMO</div><h1>Bloomdesk quick guide</h1><p className="guide-intro">A monthly check-in workspace where managers write thoughtful feedback and employees can follow their progress over time.</p><section className="guide-section"><h2>Try the manager view</h2><p>Sign in with the manager demo account. Use the password supplied privately by the person sharing this demo.</p><div className="guide-account"><span>Manager account</span><strong>manager@example.test</strong><small>Password is shared separately; it is not stored on this guide page.</small></div><ol className="guide-steps"><li>On Overview, scan the team and this month’s review progress.</li><li>Open <strong>Review cycle</strong> and choose a month to see check-ins for that cycle.</li><li>Write a review using Output quality, Reliability, and Teamwork scores.</li><li>Try the AI writing helper to get an editable comment suggestion based on those scores, then edit or reject it before saving.</li><li>Open an employee’s history to review prior months or edit an existing review.</li></ol></section><section className="guide-section employee-guide"><h2>Try the employee view</h2><p>Sign out and use one of the demo employee accounts below. Employee accounts share the demo employee password, also provided privately.</p><div className="guide-email-list">{employeeAccounts.map((email) => <span key={email}>{email}</span>)}</div><p className="guide-small">Open <strong>My feedback</strong> to review the timeline, filter by month, and read the manager’s comments and scores.</p></section><div className="guide-note"><Sparkles size={17}/><p>This project uses fictional demo employees and scores. AI wording is only a suggestion: a manager reviews and submits the final feedback.</p></div><footer className="guide-footer">Need access? Ask the person who shared this demo for the current demo password.</footer></div></main>
}

function ManagerOverview({ user, notify, onReviews }: { user: User; notify: (toast: Toast) => void; onReviews: () => void }) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [openForm, setOpenForm] = useState(false)
  const [filter, setFilter] = useState('')
  const [memberFilter, setMemberFilter] = useState<'all' | 'reviewed' | 'pending'>('all')
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [historyEmployee, setHistoryEmployee] = useState<Employee | null>(null)
  const month = monthNow()
  async function load() {
    setLoading(true)
    try {
      const [employeeResponse, reviewResponse] = await Promise.all([api.get('/employees?active=true'), api.get(`/reviews?month=${month}`)])
      setEmployees(employeeResponse.data.data); setReviews(reviewResponse.data.data)
    } catch (error) { notify({ text: apiMessage(error), kind: 'error' }) } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [])
  const reviewedIds = new Set(reviews.map((r) => r.employee_id))
  const done = employees.filter((employee) => reviewedIds.has(employee.id)).length
  const filtered = employees.filter((employee) => {
    const matchesSearch = employee.full_name.toLowerCase().includes(filter.toLowerCase())
    const hasReview = reviewedIds.has(employee.id)
    const matchesStatus = memberFilter === 'all' || (memberFilter === 'reviewed' ? hasReview : !hasReview)
    return matchesSearch && matchesStatus
  })
  return <div className="page-content"><div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> TEAM PULSE <span className="eyebrow-date">· {monthLabel(month)}</span></div><h1>Good morning, {user.fullName.split(' ')[0]} <span className="wave">✦</span></h1><p className="page-subtitle">A little check-in goes a long way. Here’s how your team is doing.</p></div><button className="primary-button" onClick={() => { setEditingReview(null); setSelectedEmployeeId(''); setOpenForm(true) }}><Plus size={17}/> Write a review</button></div>
    <section className="metric-grid"><MetricCard icon={<Users size={19}/>} iconTone="violet" label="Team members" value={loading ? '—' : String(employees.length)} note="Active in your workspace"/><MetricCard icon={<MessageSquareText size={19}/>} iconTone="mint" label="Reviews completed" value={loading ? '—' : `${done} / ${employees.length}`} note={`${done} completed this month`} progress={employees.length ? done / employees.length * 100 : 0}/></section>
    <section className="panel team-panel"><div className="panel-heading"><div><h2>Your people</h2><p>Monthly check-ins at a glance</p></div><button className="text-button" onClick={onReviews}>View all <ArrowRight size={15}/></button></div><div className="team-controls"><div className="search-box"><Search size={16}/><input placeholder="Find a teammate..." value={filter} onChange={(e) => setFilter(e.target.value)}/></div><label className="filter-button"><select aria-label="Filter team members" value={memberFilter} onChange={(event) => setMemberFilter(event.target.value as 'all' | 'reviewed' | 'pending')}><option value="all">All members</option><option value="reviewed">Reviewed</option><option value="pending">Awaiting review</option></select><ChevronDown size={14}/></label></div>{loading ? <div className="inline-loading">Loading your team…</div> : filtered.length === 0 ? <div className="empty-inline">No team members found.</div> : <div className="team-list">{filtered.slice(0, 6).map((employee, index) => { const review = reviews.find((r) => r.employee_id === employee.id); return <div className="team-row" key={employee.id}><div className={`avatar avatar-${colors[index % colors.length]}`}>{initials(employee.full_name)}</div><div className="team-person"><strong>{employee.full_name}</strong><small>{employee.email}</small></div><div className="team-review-state">{review ? <><span className="state-check"><Check size={12}/></span><span className="state-done">Reviewed</span></> : <><span className="state-dot"/><span className="state-pending">Awaiting review</span></>}</div><div className="team-score">{review ? <><span className="score-star"><Star size={13} fill="currentColor"/></span>{((review.output_quality + review.reliability + review.teamwork) / 3).toFixed(1)}</> : <span className="score-dash">—</span>}</div><div className="row-actions"><button className="row-history" aria-label={`View review history for ${employee.full_name}`} onClick={() => setHistoryEmployee(employee)}><History size={15}/></button><button className="row-arrow" aria-label={review ? `Edit review for ${employee.full_name}` : `Write review for ${employee.full_name}`} onClick={() => { setSelectedEmployeeId(employee.id); setEditingReview(review || null); setOpenForm(true) }}><ArrowRight size={16}/></button></div></div> })}</div>}<button className="panel-bottom-link" onClick={onReviews}>Go to review cycle <ArrowRight size={15}/></button></section>
    <div className="bottom-note"><div><div className="note-spark"><Sparkles size={16}/></div><span><strong>Feedback that feels good.</strong> Keep it specific, kind, and focused on what’s next.</span></div><button onClick={() => notify({ text: 'Try focusing on one win and one opportunity in each check-in.', kind: 'success' })}>A tip for you <ArrowRight size={14}/></button></div>
    {openForm && <ReviewModal employees={employees} initialEmployeeId={selectedEmployeeId} initialReviewMonth={month} existingReview={editingReview || undefined} notify={notify} onClose={() => setOpenForm(false)} onSaved={() => { setOpenForm(false); setEditingReview(null); void load() }}/>} {historyEmployee && <EmployeeHistoryModal employee={historyEmployee} onClose={() => setHistoryEmployee(null)} onEdit={(review) => { setHistoryEmployee(null); setEditingReview(review); setSelectedEmployeeId(review.employee_id); setOpenForm(true) }}/>}</div>
}

function ManagerDashboard({ notify }: { notify: (toast: Toast) => void }) {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedMonth, setSelectedMonth] = useState(monthNow())
  const [openForm, setOpenForm] = useState(false)
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('')
  const [editingReview, setEditingReview] = useState<Review | null>(null)
  const [historyEmployee, setHistoryEmployee] = useState<Employee | null>(null)
  async function load() {
    setLoading(true)
    try { const [a, b] = await Promise.all([api.get('/employees?active=true'), api.get(`/reviews?month=${selectedMonth}`)]); setEmployees(a.data.data); setReviews(b.data.data) }
    catch (error) { notify({ text: apiMessage(error), kind: 'error' }) } finally { setLoading(false) }
  }
  useEffect(() => { void load() }, [selectedMonth])
  const items = employees.filter((e) => e.full_name.toLowerCase().includes(search.toLowerCase()))
  const completedCount = employees.filter((employee) => reviews.some((review) => review.employee_id === employee.id)).length
  return <div className="page-content"><div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> REVIEW CYCLE <span className="eyebrow-date">· {monthLabel(selectedMonth)}</span></div><h1>Monthly check-ins</h1><p className="page-subtitle">Create thoughtful feedback and keep your team moving forward.</p></div><button className="primary-button" onClick={() => { setEditingReview(null); setSelectedEmployeeId(""); setOpenForm(true) }}><Plus size={17}/> New review</button></div><section className="review-cycle-banner"><div className="banner-icon"><ClipboardList size={22}/></div><div className="banner-copy"><strong>{completedCount} of {employees.length} reviews completed</strong><span>Every check-in is a chance to recognize progress and make space for growth.</span></div><div className="banner-progress"><span>{employees.length ? Math.round(completedCount / employees.length * 100) : 0}%</span><div className="progress-track"><i style={{ width: `${employees.length ? completedCount / employees.length * 100 : 0}%` }}/></div></div></section><section className="panel cycle-table-panel"><div className="panel-heading"><div><h2>Team check-ins</h2><p>Review status for {monthLabel(selectedMonth)}</p></div><div className="cycle-table-controls"><label className="review-month-filter"><CalendarDays size={15}/><span className="sr-only">Filter reviews by month</span><input type="month" aria-label="Filter reviews by month" required value={selectedMonth} onChange={(event) => { if (event.target.value) setSelectedMonth(event.target.value) }}/></label><div className="search-box compact"><Search size={16}/><input placeholder="Search people" value={search} onChange={(e) => setSearch(e.target.value)}/></div></div></div>{loading ? <div className="inline-loading">Loading review cycle…</div> : <div className="cycle-table"><div className="table-head"><span>TEAM MEMBER</span><span>STATUS</span><span>OVERALL</span><span/></div>{items.map((employee, index) => { const review = reviews.find((r) => r.employee_id === employee.id); return <div className="table-row" key={employee.id}><div className="table-person"><div className={`avatar avatar-${colors[index % colors.length]}`}>{initials(employee.full_name)}</div><span><strong>{employee.full_name}</strong><small>{employee.email}</small></span></div><div>{review ? <span className="status-chip complete"><Check size={12}/> Completed</span> : <span className="status-chip pending"><Clock3 size={12}/> Needs review</span>}</div><div className="table-score">{review ? <><Star size={14} fill="currentColor"/>{((review.output_quality + review.reliability + review.teamwork) / 3).toFixed(1)}</> : '—'}</div><div className="row-actions"><button className="row-history" aria-label={`View review history for ${employee.full_name}`} onClick={() => setHistoryEmployee(employee)}><History size={15}/></button><button className="row-arrow" aria-label={review ? `Edit review for ${employee.full_name}` : `Write review for ${employee.full_name}`} onClick={() => { setSelectedEmployeeId(employee.id); setEditingReview(review || null); setOpenForm(true) }}><ArrowRight size={16}/></button></div></div> })}</div>}{!loading && items.length === 0 && <div className="empty-inline">No team members match that search.</div>}</section>{openForm && <ReviewModal employees={employees} initialEmployeeId={selectedEmployeeId} initialReviewMonth={selectedMonth} existingReview={editingReview || undefined} notify={notify} onClose={() => setOpenForm(false)} onSaved={() => { setOpenForm(false); setEditingReview(null); void load() }}/>} {historyEmployee && <EmployeeHistoryModal employee={historyEmployee} onClose={() => setHistoryEmployee(null)} onEdit={(review) => { setHistoryEmployee(null); setEditingReview(review); setSelectedEmployeeId(review.employee_id); setOpenForm(true) }}/>}</div>
}

function EmployeeHistoryModal({ employee, onClose, onEdit }: { employee: Employee; onClose: () => void; onEdit: (review: Review) => void }) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    api.get(`/employees/${employee.id}/reviews`)
      .then((response) => { if (active) setReviews(response.data.data) })
      .catch((requestError) => { if (active) setError(apiMessage(requestError, 'Could not load review history.')) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [employee.id])

  return <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}><section className="history-modal"><header className="modal-header"><div><div className="eyebrow"><span className="eyebrow-dot"/> EMPLOYEE HISTORY</div><h2>{employee.full_name}</h2><p>{employee.email} · {reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p></div><button className="icon-button" aria-label="Close history" onClick={onClose}><X size={19}/></button></header><div className="history-modal-content">{loading ? <div className="inline-loading">Loading review history…</div> : error ? <div className="form-error">{error}</div> : reviews.length === 0 ? <div className="empty-state"><div className="empty-illustration"><MessageSquareText size={24}/></div><h3>No reviews yet</h3><p>Reviews for this employee will appear here by month.</p></div> : <div className="history-list">{reviews.map((review) => <article className="history-item" key={review.id}><div className="history-item-heading"><div><h3>{monthLabel(review.review_month.slice(0, 7))}</h3><span className="history-average"><Star size={14} fill="currentColor"/>{((review.output_quality + review.reliability + review.teamwork) / 3).toFixed(1)} average</span></div><button className="secondary-button history-edit" onClick={() => onEdit(review)}><PencilLine size={14}/> Edit review</button></div><p className="history-comment">{review.comment}</p><div className="timeline-scores"><span>Output quality <strong>{review.output_quality}/5</strong></span><span>Reliability <strong>{review.reliability}/5</strong></span><span>Teamwork <strong>{review.teamwork}/5</strong></span></div><div className="history-author">Added {new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}{review.manager?.full_name ? ` · ${review.manager.full_name}` : ''}</div></article>)}</div>}</div></section></div>
}

function ReviewModal({ employees, initialEmployeeId, initialReviewMonth, existingReview, notify, onClose, onSaved }: { employees: Employee[]; initialEmployeeId?: string; initialReviewMonth?: string; existingReview?: Review; notify: (toast: Toast) => void; onClose: () => void; onSaved: () => void }) {
  const [employeeId, setEmployeeId] = useState(existingReview?.employee_id || initialEmployeeId || '')
  const [reviewMonth, setReviewMonth] = useState(existingReview?.review_month.slice(0, 7) || initialReviewMonth || monthNow())
  const [scores, setScores] = useState({ outputQuality: existingReview?.output_quality || 3, reliability: existingReview?.reliability || 3, teamwork: existingReview?.teamwork || 3 })
  const [comment, setComment] = useState(existingReview?.comment || '')
  const [suggestion, setSuggestion] = useState('')
  const [saving, setSaving] = useState(false)
  const [aiBusy, setAiBusy] = useState(false)
  const [error, setError] = useState('')
  const average = useMemo(() => ((scores.outputQuality + scores.reliability + scores.teamwork) / 3).toFixed(1), [scores])
  async function suggest() {
    setAiBusy(true); setError('')
    try { const { data } = await api.post('/ai/feedback-suggestion', { draft: comment, scores }); setSuggestion(data.data.suggestion) }
    catch (err) { setError(apiMessage(err, 'The writing helper is unavailable right now. You can still submit your review.')) }
    finally { setAiBusy(false) }
  }
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setSaving(true); setError('')
    try {
      if (existingReview) {
        await api.put(`/reviews/${existingReview.id}`, { reviewMonth, ...scores, comment })
        notify({ text: 'Review updated successfully.', kind: 'success' })
      } else {
        await api.post('/reviews', { employeeId, reviewMonth, ...scores, comment })
        notify({ text: 'Review saved. Thanks for making time to check in.', kind: 'success' })
      }
      onSaved()
    }
    catch (err) {
      const message = apiMessage(err, 'Could not save the review. Please try again.')
      if (message.toLowerCase().includes('already exists')) {
        const employeeName = employees.find((employee) => employee.id === employeeId)?.full_name || existingReview?.employee?.full_name || 'this employee'
        setError(`A ${monthLabel(reviewMonth)} review already exists for ${employeeName}. Choose another month or open their history to edit it.`)
      } else {
        setError(message)
      }
    } finally { setSaving(false) }
  }
  const employeeOptionMissing = Boolean(existingReview && !employees.some((employee) => employee.id === existingReview.employee_id))
  return <div className="modal-backdrop" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}><section className="review-modal"><header className="modal-header"><div><div className="eyebrow"><span className="eyebrow-dot"/> MONTHLY CHECK-IN</div><h2>{existingReview ? 'Edit review' : 'Write a review'}</h2><p>{existingReview ? 'Update the scores or feedback, then save your changes.' : 'A thoughtful check-in makes a difference.'}</p></div><button className="icon-button" aria-label="Close" onClick={onClose}><X size={19}/></button></header><form onSubmit={submit} className="review-form"><div className="form-grid"><label>Team member<select required value={employeeId} disabled={Boolean(existingReview)} onChange={(e) => setEmployeeId(e.target.value)}><option value="" disabled>Select a teammate</option>{employeeOptionMissing && <option value={existingReview?.employee_id}>{existingReview?.employee?.full_name || 'Selected employee'}</option>}{employees.map((e) => <option key={e.id} value={e.id}>{e.full_name}</option>)}</select></label><label>Review month<input type="month" required value={reviewMonth} onChange={(e) => setReviewMonth(e.target.value)}/></label></div>{employees.length === 0 && !existingReview && <div className="empty-prompt">No active team members are available for a review.</div>}<div className="scores-heading"><div><strong>How are things going?</strong><span>Rate each area from 1 to 5</span></div><div className="overall-badge"><Star size={14} fill="currentColor"/><strong>{average}</strong><small>AVERAGE</small></div></div><div className="score-list">{([['outputQuality', 'Output quality', 'Work that’s thoughtful and well-crafted'], ['reliability', 'Reliability', 'Showing up and following through'], ['teamwork', 'Teamwork', 'How we support one another']] as const).map(([key, title, hint]) => <div className="score-row" key={key}><div className="score-copy"><strong>{title}</strong><small>{hint}</small></div><div className="score-options" role="radiogroup" aria-label={title}>{[1, 2, 3, 4, 5].map((score) => <button key={score} type="button" aria-label={`${score} out of 5`} aria-pressed={scores[key] === score} className={scores[key] === score ? 'score-choice selected' : 'score-choice'} onClick={() => setScores((value) => ({ ...value, [key]: score }))}>{score}</button>)}</div></div>)}</div><label className="comment-label">Your feedback <span>{comment.length}/2000</span><textarea required minLength={1} maxLength={2000} rows={4} placeholder="Share a specific win, a moment you appreciated, or something to focus on next month..." value={comment} onChange={(e) => { setComment(e.target.value); setSuggestion('') }}/></label><div className="ai-row"><button type="button" className="ai-button" disabled={aiBusy} onClick={() => void suggest()}><Sparkles size={15}/>{aiBusy ? 'Finding the right words…' : comment.trim() ? 'Improve draft with ratings' : 'Suggest from ratings'}</button><span>Uses quality, reliability, and teamwork scores as context</span></div>{suggestion && <div className="suggestion-box"><div className="suggestion-title"><Sparkles size={14}/> A clearer version <button type="button" onClick={() => { setComment(suggestion); setSuggestion('') }}>Use this</button></div><p>{suggestion}</p></div>}{error && <div className="form-error">{error}</div>}<footer className="modal-footer"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button type="submit" className="primary-button" disabled={saving || !employeeId || (employees.length === 0 && !existingReview)}>{saving ? 'Saving…' : existingReview ? 'Save changes' : 'Save review'}<ArrowRight size={16}/></button></footer></form></section></div>
}

function EmployeeDashboard({ user, view, notify, onViewFeedback }: { user: User; view: 'overview' | 'my-feedback'; notify: (toast: Toast) => void; onViewFeedback: () => void }) {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedMonth, setSelectedMonth] = useState('all')
  useEffect(() => { api.get('/employees/me/reviews').then((res) => setReviews(res.data.data)).catch((error) => notify({ text: apiMessage(error), kind: 'error' })).finally(() => setLoading(false)) }, [])
  const latest = reviews[0]
  const avg = latest ? ((latest.output_quality + latest.reliability + latest.teamwork) / 3).toFixed(1) : '—'
  const months = [...new Set(reviews.map((review) => review.review_month.slice(0, 7)))].sort((a, b) => b.localeCompare(a))
  const visibleReviews = selectedMonth === 'all' ? reviews : reviews.filter((review) => review.review_month.startsWith(selectedMonth))
  const isOverview = view === 'overview'

  return <div className="page-content">
    <div className="welcome-row"><div><div className="eyebrow"><span className="eyebrow-dot"/> {isOverview ? 'YOUR GROWTH, IN FOCUS' : 'YOUR FEEDBACK HISTORY'}</div><h1>{isOverview ? <>Hi, {user.fullName.split(' ')[0]} <span className="wave">✦</span></> : 'My feedback'}</h1><p className="page-subtitle">{isOverview ? 'Your progress is a journey. Here’s a little of how it’s going.' : 'Look back at your check-ins and choose a month to review.'}</p></div><div className="employee-spark"><Sparkles size={17}/><span>Your feedback, all in one place</span></div></div>
    {isOverview && <>
      <section className="employee-hero"><div className="employee-hero-copy"><span className="hero-kicker"><span/> YOUR LATEST CHECK-IN</span><h2>{latest ? monthLabel(latest.review_month.slice(0, 7)) : 'Your story starts here'}</h2><p>{latest ? 'A moment to recognize how far you’ve come.' : 'Your manager’s monthly feedback will show up here.'}</p></div><div className="hero-score"><div className="hero-score-ring"><Star size={18} fill="currentColor"/><strong>{avg}</strong><span>OUT OF 5</span></div></div><div className="hero-decoration">✳</div></section>
      <div className="employee-stats"><ScoreCard label="Output quality" score={latest?.output_quality} detail="Thoughtful & well-crafted" icon={<FileText size={18}/>}/><ScoreCard label="Reliability" score={latest?.reliability} detail="Showing up & following through" icon={<Clock3 size={18}/>}/><ScoreCard label="Teamwork" score={latest?.teamwork} detail="How we support one another" icon={<Users size={18}/>}/></div>
      <section className="panel overview-feedback"><div className="panel-heading"><div><h2>Recent feedback</h2><p>{latest ? monthLabel(latest.review_month.slice(0, 7)) : 'Your check-ins will appear here'}</p></div><button className="text-button" onClick={onViewFeedback}>View all <ArrowRight size={15}/></button></div>{loading ? <div className="inline-loading">Loading your feedback…</div> : latest ? <><p className="timeline-comment">“{latest.comment}”</p><div className="timeline-scores"><span>Quality <strong>{latest.output_quality}/5</strong></span><span>Reliability <strong>{latest.reliability}/5</strong></span><span>Teamwork <strong>{latest.teamwork}/5</strong></span></div></> : <div className="empty-inline">No feedback has been shared yet.</div>}</section>
    </>}
    {!isOverview && <section className="panel timeline-panel"><div className="panel-heading"><div><h2>Your feedback timeline</h2><p>Every check-in, all in one place</p></div><div className="timeline-actions"><label className="month-select"><CalendarDays size={14}/><span className="sr-only">Filter feedback by month</span><select aria-label="Filter feedback by month" value={selectedMonth} onChange={(event) => setSelectedMonth(event.target.value)}><option value="all">All months</option>{months.map((month) => <option key={month} value={month}>{monthLabel(month)}</option>)}</select><ChevronDown size={13}/></label><span className="timeline-count">{visibleReviews.length} {visibleReviews.length === 1 ? 'check-in' : 'check-ins'}</span></div></div>{loading ? <div className="inline-loading">Loading your feedback…</div> : reviews.length === 0 ? <div className="empty-state"><div className="empty-illustration"><MessageSquareText size={24}/><span>✦</span></div><h3>Your first check-in is on its way</h3><p>When your manager shares feedback, it’ll appear here. Think of this as a space to notice your growth over time.</p><div className="empty-decoration"><span>✳</span><ArrowUpRight size={18}/></div></div> : visibleReviews.length === 0 ? <div className="empty-inline">There are no reviews for {monthLabel(selectedMonth)}.</div> : <div className="timeline-list">{visibleReviews.map((review, index) => <article className="timeline-entry" key={review.id}><div className="timeline-rail"><div className={`timeline-dot ${index === 0 ? 'latest' : ''}`}>{index === 0 ? <Star size={12} fill="currentColor"/> : <span/>}</div>{index < visibleReviews.length - 1 && <div className="timeline-line"/>}</div><div className="timeline-content"><div className="timeline-meta"><div><span className="timeline-month">{monthLabel(review.review_month.slice(0, 7))}</span>{index === 0 && selectedMonth === 'all' && <span className="latest-chip">LATEST</span>}</div><span className="timeline-average"><Star size={13} fill="currentColor"/>{((review.output_quality + review.reliability + review.teamwork) / 3).toFixed(1)}</span></div><p className="timeline-comment">“{review.comment}”</p><div className="timeline-scores"><span>Quality <strong>{review.output_quality}/5</strong></span><span>Reliability <strong>{review.reliability}/5</strong></span><span>Teamwork <strong>{review.teamwork}/5</strong></span></div><div className="review-author"><div className="avatar avatar-peach">{initials(review.manager?.full_name || 'Manager')}</div><span>Shared by <strong>{review.manager?.full_name || 'your manager'}</strong></span><span className="review-time">{new Date(review.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span></div></div></article>)}</div>}</section>}
    <div className="bottom-note"><div><div className="note-spark"><Sparkles size={16}/></div><span><strong>Growth is a team effort.</strong> Keep showing up as you are.</span></div><span className="note-thanks">You’ve got this <span>✦</span></span></div>
  </div>
}

function MetricCard({ icon, iconTone, label, value, note, progress }: { icon: React.ReactNode; iconTone: string; label: string; value: string; note: string; progress?: number }) {
  return <div className="metric-card"><div className="metric-top"><div className={`metric-icon ${iconTone}`}>{icon}</div><span className="metric-period">THIS MONTH</span></div><span className="metric-label">{label}</span><strong className="metric-value">{value}</strong>{progress !== undefined ? <><div className="mini-progress"><span style={{ width: `${progress}%` }}/></div><small className="metric-note">{note}</small></> : <small className="metric-note">{note}</small>}</div>
}

function ScoreCard({ label, score, detail, icon }: { label: string; score?: number; detail: string; icon: React.ReactNode }) {
  return <div className="score-card"><div className="score-card-top"><div className="score-card-icon">{icon}</div><div className="score-card-number">{score ?? '—'}<small>{score ? '/ 5' : ''}</small></div></div><strong>{label}</strong><p>{detail}</p><div className="score-meter">{[1, 2, 3, 4, 5].map((n) => <i key={n} className={score && n <= score ? 'filled' : ''}/>)}</div></div>
}
