import { FormEvent, useEffect, useState } from 'react'
import { ArrowDownToLine, ArrowRight, BarChart3, Check, ChevronDown, Download, FileText, FolderOpen, LogOut, Mail, Plus, Send, ShieldCheck, Trash2, UploadCloud, Users } from 'lucide-react'
import { Link } from 'react-router-dom'
import { api, DocumentRecord, Participant, readableError, ResponseRecord } from '../api'
import { audienceLabels, answerLabel, barrierOptions, changeOptions, helpfulTopicOptions, questions, skillImprovementOptions } from '../surveyQuestions'

type Tab = 'participants' | 'contacts' | 'responses' | 'documents'
const categories = [['photographs', 'Activity photographs'], ['attendance', 'Attendance records'], ['survey_results', 'Survey results & analysis'], ['permissions', 'Permission letters'], ['letters', 'Thank-you letters'], ['reports', 'Final project report'], ['other', 'Other documentation']]
const optionLabel = (options: readonly (readonly string[])[], key: string) => options.find(([value]) => value === key)?.[1] ?? key

export function AdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem('hna-admin-token') ?? '')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [tab, setTab] = useState<Tab>('participants')
  const [participants, setParticipants] = useState<Participant[]>([])
  const [responses, setResponses] = useState<ResponseRecord[]>([])
  const [documents, setDocuments] = useState<DocumentRecord[]>([])
  const [selectedContacts, setSelectedContacts] = useState<string[]>([])
  const [gmailConfigured, setGmailConfigured] = useState(false)
  const [gmailConnected, setGmailConnected] = useState(false)
  const [gmailSubject, setGmailSubject] = useState('')
  const [gmailBody, setGmailBody] = useState('')
  const [sendingEmail, setSendingEmail] = useState(false)
  const [expanded, setExpanded] = useState<string>('')

  async function loadData(currentToken = token) {
    setLoading(true)
    setError('')
    try {
      const [people, surveyRows, docs, gmail] = await Promise.all([api.participants(currentToken), api.responses(currentToken), api.documents(currentToken), api.gmailStatus(currentToken)])
      setParticipants(people)
      setResponses(surveyRows)
      setDocuments(docs)
      setGmailConfigured(gmail.configured)
      setGmailConnected(gmail.connected)
    } catch (err) {
      const message = readableError(err)
      setError(message)
      if (message.toLowerCase().includes('session') || message.toLowerCase().includes('sign in')) signOut()
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => {
    if (token) void loadData(token)
    const gmailResult = new URLSearchParams(window.location.search).get('gmail')
    if (gmailResult) {
      const messages: Record<string, string> = {
        connected: 'Gmail is connected. You can now send participant emails from this dashboard.',
        denied: 'Gmail was not connected. You can try again when ready.',
        expired: 'The Google connection timed out. Start the connection again.',
        failed: 'Google could not finish connecting Gmail. Check the OAuth setup and try again.',
      }
      setNotice(messages[gmailResult] ?? 'Gmail connection finished.')
      window.history.replaceState({}, document.title, window.location.pathname)
    }
  }, [])

  async function onLogin(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      const result = await api.login(username, password)
      sessionStorage.setItem('hna-admin-token', result.access_token)
      setToken(result.access_token)
      setPassword('')
      await loadData(result.access_token)
    } catch (err) { setError(readableError(err)) } finally { setLoading(false) }
  }

  function signOut() {
    sessionStorage.removeItem('hna-admin-token')
    setToken('')
    setParticipants([])
    setResponses([])
    setDocuments([])
    setSelectedContacts([])
    setGmailConnected(false)
  }

  function toggleContact(code: string) {
    setSelectedContacts((current) => current.includes(code) ? current.filter((item) => item !== code) : [...current, code])
  }

  function toggleAllContacts() {
    const availableCodes = participants.filter((person) => person.email).map((person) => person.participant_code)
    setSelectedContacts((current) => current.length === availableCodes.length ? [] : availableCodes)
  }

  async function onConnectGmail() {
    setError('')
    setLoading(true)
    try {
      const result = await api.gmailConnect(token)
      window.location.assign(result.authorization_url)
    } catch (err) { setError(readableError(err)) } finally { setLoading(false) }
  }

  async function onDisconnectGmail() {
    setError('')
    try {
      await api.gmailDisconnect(token)
      setGmailConnected(false)
      setNotice('Gmail was disconnected.')
    } catch (err) { setError(readableError(err)) }
  }

  async function onSendEmail(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setNotice('')
    if (!selectedContacts.length) {
      setError('Select at least one participant with an email address.')
      return
    }
    if (selectedContacts.length > 100) {
      setError('Send to no more than 100 participants at a time.')
      return
    }
    setSendingEmail(true)
    try {
      const result = await api.gmailSend(token, {
        participant_codes: selectedContacts,
        subject: gmailSubject,
        body: gmailBody,
      })
      setNotice(`Email sent to ${result.sent_count} recipient${result.sent_count === 1 ? '' : 's'} through Gmail.`)
      setSelectedContacts([])
      setGmailBody('')
    } catch (err) {
      const message = readableError(err)
      setError(message)
      if (message.toLowerCase().includes('connect gmail again') || message.toLowerCase().includes('reconnect gmail')) setGmailConnected(false)
    } finally { setSendingEmail(false) }
  }

  async function onExport() {
    try {
      const response = await fetch(api.exportCsvUrl, { headers: { Authorization: `Bearer ${token}` } })
      if (!response.ok) throw new Error('Could not export survey data. Please sign in again.')
      const url = URL.createObjectURL(await response.blob())
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'health-awareness-surveys.csv'
      anchor.click()
      URL.revokeObjectURL(url)
    } catch (err) { setError(readableError(err)) }
  }

  async function onImpactSummary() {
    setError('')
    try {
      const data = await api.analytics()
      const show = (value: number | null, suffix = '%') => value === null ? 'Not available' : `${value}${suffix}`
      const categoryLines = Object.entries(data.categories).map(([name, values]) => `- ${name}: baseline ${show(values.baseline)}, post-programme ${show(values.post)}`).join('\n')
      const gapLines = data.question_gaps.filter((item) => item.baseline_positive_percent !== null).slice(0, 5).map((item) => `- ${item.question}: ${item.baseline_gap_count} baseline response(s) could use support; ${item.paired_post_positive_percent === null ? 'no paired post result yet' : `post positive rate ${show(item.paired_post_positive_percent)}`}`).join('\n')
      const listLines = (items: typeof data.post_changes) => items.map((item) => `- ${item.label}: ${item.count} (${show(item.percent)})`).join('\n') || 'No responses available.'
      const text = [
        'HEALTH & NUTRITION AWARENESS — PROJECT IMPACT SUMMARY',
        `Generated: ${new Date().toLocaleString()}`,
        '',
        `Participants surveyed: ${data.participant_count}`,
        `Baseline survey completions: ${data.baseline_count}`,
        `Post-programme survey completions: ${data.post_count}`,
        `Participants with paired responses: ${data.paired_count}`,
        '',
        `Average baseline awareness score (all baseline responses): ${show(data.baseline_average)}`,
        `Average post-programme awareness score (all post responses): ${show(data.post_average)}`,
        `Paired baseline average: ${show(data.paired_baseline_average)}`,
        `Paired post-programme average: ${show(data.paired_post_average)}`,
        `Awareness change among paired participants: ${show(data.improvement_percent)}`,
        `Healthy eating practice measure (baseline → post): ${show(data.eating_baseline)} → ${show(data.eating_post)}`,
        `Handwashing practice measure (baseline → post): ${show(data.hygiene_baseline)} → ${show(data.hygiene_post)}`,
        '',
        'CATEGORY COMPARISON (paired participants)',
        categoryLines || 'No paired responses available.',
        '',
        'BASELINE AREAS FOR SUPPORT (lowest positive response rates)',
        gapLines || 'No baseline responses available.',
        '',
        `POST-PROGRAMME REFLECTIONS (${data.post_reflection_count} responses; average confidence ${show(data.post_confidence_average, ' / 5')})`,
        'Topics participants say feel clearer:',
        listLines(data.post_skills_improved),
        'Changes participants report:',
        listLines(data.post_changes),
        'Most helpful activities or topics:',
        listLines(data.post_helpful_topics),
        'Main barriers:',
        listLines(data.post_barriers),
        '',
        'Scores are rubric-based summaries of stored survey answers. Healthy practice answers are self-reported. This report contains aggregate results only.',
      ].join('\n')
      const url = URL.createObjectURL(new Blob([text], { type: 'text/plain;charset=utf-8' }))
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = 'health-awareness-impact-summary.txt'
      anchor.click()
      URL.revokeObjectURL(url)
      setNotice(data.participant_count ? 'Impact summary generated from saved survey responses.' : 'Empty impact summary generated; no survey responses have been submitted yet.')
    } catch (err) { setError(readableError(err)) }
  }

  async function onUpload(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setNotice('')
    setError('')
    const formElement = event.currentTarget
    const form = new FormData(formElement)
    try {
      await api.upload(token, form)
      setNotice('Documentation uploaded successfully.')
      formElement.reset()
      await loadData()
    } catch (err) { setError(readableError(err)) }
  }

  async function removeDocument(document: DocumentRecord) {
    if (!window.confirm(`Delete “${document.title}” and its uploaded file?`)) return
    try {
      await api.deleteDocument(token, document.id)
      setDocuments((current) => current.filter((item) => item.id !== document.id))
      setNotice('Document deleted.')
    } catch (err) { setError(readableError(err)) }
  }

  if (!token) return <main className="admin-page"><div className="admin-login-wrap"><div className="admin-login-card"><span className="admin-login-icon"><ShieldCheck size={24}/></span><span className="eyebrow">PROJECT COORDINATORS</span><h1>Coordinator<br/><em>sign in.</em></h1><p>Access participant responses, project analytics and secured documentation.</p><form onSubmit={onLogin}><label className="field-group"><span>Username</span><input required value={username} onChange={(e) => setUsername(e.target.value)} autoComplete="username"/></label><label className="field-group"><span>Password</span><input required type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="current-password"/></label>{error && <div className="form-error" role="alert">{error}</div>}<button className="button button-primary login-button" disabled={loading}>{loading ? 'Signing in…' : <>Sign in securely <ArrowRight size={16}/></>}</button></form><div className="login-security"><ShieldCheck size={15}/> Admin access is controlled by project environment credentials.</div></div><div className="admin-login-aside"><span className="eyebrow eyebrow-light">CARE FOR THE DATA</span><h2>Good records<br/>make good work<br/><em>visible.</em></h2><p>Survey entries and uploaded files are visible only to authenticated coordinators.</p><div className="admin-aside-foot"><span><Users size={15}/> PEOPLE FIRST</span><span>HNA · PROJECT OFFICE</span></div></div></div></main>

  return <main className="admin-page"><div className="admin-top"><div className="wrap admin-top-inner"><div><span className="eyebrow eyebrow-light">PRIVATE COORDINATOR AREA</span><h1>Project <em>workspace.</em></h1></div><div className="admin-top-actions"><span className="secure-session"><ShieldCheck size={14}/> SECURE SESSION</span><button className="button button-light-outline" onClick={signOut}><LogOut size={15}/> Sign out</button></div></div></div><div className="wrap admin-workspace">
    {error && <div className="notice-error" role="alert">{error}</div>}{notice && <div className="notice-success" role="status"><Check size={15}/>{notice}<button aria-label="Dismiss" onClick={() => setNotice('')}>×</button></div>}
    <div className="admin-summary-bar"><div><span className="eyebrow">PROJECT RECORDS</span><strong>{participants.length} <small>participants</small></strong></div><div><span className="eyebrow">SAVED RESPONSES</span><strong>{responses.length} <small>survey entries</small></strong></div><div><span className="eyebrow">DOCUMENT LIBRARY</span><strong>{documents.length} <small>files</small></strong></div><div className="admin-summary-actions"><Link className="small-action" to="/progress"><BarChart3 size={14}/> View analytics</Link><button className="small-action" onClick={onImpactSummary}><FileText size={14}/> Impact summary</button><button className="button button-primary export-button" onClick={onExport}><Download size={15}/> Export CSV</button></div></div>
     <div className="admin-main-card"><div className="admin-tabs" role="tablist" aria-label="Coordinator sections"><button role="tab" aria-selected={tab === 'participants'} className={tab === 'participants' ? 'active' : ''} onClick={() => setTab('participants')}><Users size={16}/> Participants <span>{participants.length}</span></button><button role="tab" aria-selected={tab === 'contacts'} className={tab === 'contacts' ? 'active' : ''} onClick={() => setTab('contacts')}><Mail size={16}/> Contact participants <span>{participants.filter((person) => person.email).length}</span></button><button role="tab" aria-selected={tab === 'responses'} className={tab === 'responses' ? 'active' : ''} onClick={() => setTab('responses')}><FileText size={16}/> Survey responses <span>{responses.length}</span></button><button role="tab" aria-selected={tab === 'documents'} className={tab === 'documents' ? 'active' : ''} onClick={() => setTab('documents')}><FolderOpen size={16}/> Documentation <span>{documents.length}</span></button><span className="admin-refresh-note">{loading ? 'Refreshing…' : 'Data saved to project database'}</span></div>
      {tab === 'participants' && <div className="admin-table-wrap"><div className="table-heading"><div><span className="eyebrow">PARTICIPANT TRACKING</span><h2>Survey completion</h2></div><button className="small-action" onClick={() => void loadData()}><ArrowDownToLine size={15}/> Refresh</button></div>{participants.length ? <table className="admin-table"><thead><tr><th>Participant ID</th><th>Community group</th><th>Baseline</th><th>Post-programme</th><th>Change</th></tr></thead><tbody>{participants.map((person) => <tr key={person.participant_code}><td><strong className="participant-code">{person.participant_code}</strong></td><td>{audienceLabels[person.audience]}</td><td><span className={`completion-tag ${person.baseline_score === null ? 'pending' : ''}`}>{person.baseline_score === null ? 'Pending' : `${person.baseline_score}%`}</span></td><td><span className={`completion-tag ${person.post_score === null ? 'pending' : ''}`}>{person.post_score === null ? 'Pending' : `${person.post_score}%`}</span></td><td>{person.baseline_score !== null && person.post_score !== null ? <span className="change-value">{person.post_score - person.baseline_score > 0 ? '+' : ''}{person.post_score - person.baseline_score} pts</span> : <span className="muted">Awaiting both stages</span>}</td></tr>)}</tbody></table> : <div className="admin-empty"><Users size={21}/><strong>No participants yet</strong><span>Completed baseline surveys will appear here.</span></div>}</div>}
      {tab === 'contacts' && <div className="admin-table-wrap">
        <div className="table-heading"><div><span className="eyebrow">FUTURE PROGRAMME OUTREACH</span><h2>Participant contacts</h2><p>Contact details are available only in this signed-in coordinator area. Messages are sent through the connected Gmail account.</p></div></div>
        <div className="gmail-connect-card"><div><strong>{gmailConnected ? 'Gmail is connected' : 'Connect the coordinator Gmail account'}</strong><p>{gmailConnected ? 'Selected recipients receive the message as a BCC, so they cannot see one another’s email addresses.' : gmailConfigured ? 'Google will ask you to sign in and allow the app to send email.' : 'Add Google OAuth credentials to the backend settings to enable Gmail sending.'}</p></div>{gmailConnected ? <button type="button" className="small-action" onClick={() => void onDisconnectGmail()}><Mail size={14}/> Disconnect</button> : <button type="button" className="button button-primary" onClick={() => void onConnectGmail()} disabled={!gmailConfigured || loading}><Mail size={15}/> Connect Gmail</button>}</div>
        <form className="contact-compose" onSubmit={onSendEmail}><label className="field-group"><span>Email subject <b>*</b></span><input required maxLength={200} value={gmailSubject} onChange={(event) => setGmailSubject(event.target.value)} placeholder="Future programme invitation"/></label><label className="field-group"><span>Message <b>*</b></span><textarea required maxLength={10000} rows={5} value={gmailBody} onChange={(event) => setGmailBody(event.target.value)} placeholder="Write the message for participants…"/></label><div className="contact-compose-actions"><small>{selectedContacts.length} selected · up to 100 recipients per message</small><button className="button button-primary" type="submit" disabled={!gmailConnected || !selectedContacts.length || selectedContacts.length > 100 || sendingEmail}>{sendingEmail ? 'Sending…' : <><Send size={15}/> Send to selected</>}</button></div></form>
        {participants.length ? <table className="admin-table"><thead><tr><th><input type="checkbox" aria-label="Select all participants with email addresses" checked={participants.some((person) => person.email) && selectedContacts.length === participants.filter((person) => person.email).length} onChange={toggleAllContacts}/></th><th>Participant ID</th><th>Email</th><th>Phone</th><th>Community group</th></tr></thead><tbody>{participants.map((person) => <tr key={person.participant_code}><td><input type="checkbox" aria-label={`Select ${person.participant_code}`} disabled={!person.email} checked={selectedContacts.includes(person.participant_code)} onChange={() => toggleContact(person.participant_code)}/></td><td><strong className="participant-code">{person.participant_code}</strong></td><td>{person.email ?? <span className="muted">Not collected yet</span>}</td><td>{person.phone_number ? <a href={`tel:${person.phone_number}`}>{person.phone_number}</a> : <span className="muted">Not collected yet</span>}</td><td>{audienceLabels[person.audience]}</td></tr>)}</tbody></table> : <div className="admin-empty"><Mail size={21}/><strong>No participant contacts yet</strong><span>Contact details will appear after a survey is submitted.</span></div>}
      </div>}
      {tab === 'responses' && <div className="admin-table-wrap"><div className="table-heading"><div><span className="eyebrow">ANSWER LEVEL DETAIL</span><h2>Survey responses</h2></div><button className="small-action" onClick={onExport}><Download size={15}/> Export CSV</button></div>{responses.length ? <div className="response-rows">{responses.map((response) => { const rowKey = `${response.participant_code}-${response.stage}`; return <article className="response-row" key={rowKey}><button className="response-row-toggle" aria-expanded={expanded === rowKey} onClick={() => setExpanded(expanded === rowKey ? '' : rowKey)}><span className="response-stage-icon">{response.stage === 'baseline' ? <ClipboardIcon/> : <Check size={17}/>}</span><span className="response-primary"><strong>{response.participant_code}</strong><small>{audienceLabels[response.audience]} · {new Date(response.submitted_at).toLocaleString()}</small></span><span className={`stage-pill ${response.stage}`}>{response.stage === 'baseline' ? 'BASELINE' : 'POST-PROGRAMME'}</span><span className="response-score">{response.score}<small>/100</small></span><ChevronDown className={expanded === rowKey ? 'rotate' : ''} size={17}/></button>{expanded === rowKey && <div className="response-answer-list">{questions.map((question, i) => <div key={question.key}><span>{String(i + 1).padStart(2, '0')} · {question.question}</span><strong>{answerLabel(question.key, response.answers[question.key])}</strong></div>)}</div>}{expanded === rowKey && response.reflection && <div className="response-reflection"><h4>Post-programme reflection</h4><dl><div><dt>Changes reported</dt><dd>{response.reflection.changes.map((key) => optionLabel(changeOptions, key)).join('; ')}</dd></div><div><dt>Topics clearer</dt><dd>{(response.reflection.improved_skills ?? []).map((key) => optionLabel(skillImprovementOptions, key)).join('; ')}</dd></div><div><dt>Confidence to continue</dt><dd>{response.reflection.confidence} / 5</dd></div><div><dt>Most helpful activity</dt><dd>{optionLabel(helpfulTopicOptions, response.reflection.helpful_topic)}</dd></div><div><dt>Main barrier</dt><dd>{optionLabel(barrierOptions, response.reflection.main_barrier)}</dd></div></dl></div>}</article>})}</div> : <div className="admin-empty"><FileText size={21}/><strong>No saved survey responses</strong><span>Real submissions will appear here as they are completed.</span></div>}</div>}
      {tab === 'documents' && <div className="docs-admin-layout"><div className="docs-upload-panel"><div className="table-heading"><div><span className="eyebrow">PROJECT DOCUMENTATION</span><h2>Keep the record together</h2></div></div><p>Upload activity photographs, attendance records, survey reports, permission letters and the final project report.</p><form onSubmit={onUpload} className="upload-form"><label className="field-group"><span>Document title</span><input name="title" required minLength={2} maxLength={120} placeholder="e.g. Week 3 cooking demonstration"/></label><label className="field-group"><span>Category</span><select name="category" required defaultValue=""><option value="" disabled>Choose a category</option>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label><label className="file-drop"><UploadCloud size={22}/><strong>Choose a file to upload</strong><small>PDF, JPG, PNG, WebP, CSV, DOCX or XLSX · max 20 MB</small><input name="file" type="file" required accept=".pdf,.png,.jpg,.jpeg,.webp,.csv,.docx,.xlsx"/></label><button className="button button-primary"><Plus size={16}/> Upload documentation</button></form></div><div className="docs-list-panel"><div className="table-heading"><div><span className="eyebrow">SECURE LIBRARY</span><h2>Uploaded files <span className="count-badge">{documents.length}</span></h2></div></div>{documents.length ? <div className="document-list">{documents.map((doc) => <article className="document-item" key={doc.id}><span className="document-icon"><FileText size={18}/></span><span className="document-info"><strong>{doc.title}</strong><small>{categories.find(([value]) => value === doc.category)?.[1]} · {doc.original_name} · {prettyBytes(doc.size_bytes)}</small></span><button className="icon-action" title="Download" aria-label={`Download ${doc.title}`} onClick={() => api.download(token, doc.id, doc.original_name).catch((err) => setError(readableError(err)))}><Download size={16}/></button><button className="icon-action delete" title="Delete" aria-label={`Delete ${doc.title}`} onClick={() => void removeDocument(doc)}><Trash2 size={16}/></button></article>)}</div> : <div className="docs-empty"><FolderOpen size={22}/><strong>No documents uploaded</strong><span>Files stay private to signed-in coordinators.</span></div>}</div></div>}
    </div></div>
  </main>
}

function ClipboardIcon() { return <FileText size={17}/> }
function prettyBytes(bytes: number) { return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB` }
