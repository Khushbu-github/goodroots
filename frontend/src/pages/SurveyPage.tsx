import { FormEvent, useEffect, useState } from 'react'
import { ArrowLeft, ArrowRight, Check, CheckCircle2, ClipboardList, HeartPulse, LockKeyhole, ShieldCheck, Sparkles } from 'lucide-react'
import { Link, useSearchParams } from 'react-router-dom'
import { api, Audience, PostReflection, readableError, SurveyStage } from '../api'
import { audienceLabels, barrierOptions, changeOptions, confidenceOptions, helpfulTopicOptions, questions, skillImprovementOptions } from '../surveyQuestions'

type ReflectionForm = { improved_skills: string[]; changes: string[]; confidence: string; helpful_topic: string; main_barrier: string }
const emptyReflection: ReflectionForm = { improved_skills: [], changes: [], confidence: '', helpful_topic: '', main_barrier: '' }

export function SurveyPage() {
  const [params, setParams] = useSearchParams()
  const [stage, setStage] = useState<SurveyStage>(params.get('stage') === 'post' ? 'post' : 'baseline')
  const [participantCode, setParticipantCode] = useState(() => sessionStorage.getItem('hna-participant-code') ?? '')
  const [audience, setAudience] = useState<Audience | ''>('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [reflection, setReflection] = useState<ReflectionForm>(emptyReflection)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ score: number; stage: string } | null>(null)

  useEffect(() => { setParams(stage === 'post' ? { stage: 'post' } : {}, { replace: true }) }, [stage, setParams])
  const completeCount = questions.filter((q) => answers[q.key]).length
  const reflectionCompleteCount = stage === 'post' ? Number(reflection.improved_skills.length > 0) + Number(reflection.changes.length > 0) + Number(Boolean(reflection.confidence)) + Number(Boolean(reflection.helpful_topic)) + Number(Boolean(reflection.main_barrier)) : 0
  const requiredCount = questions.length + (stage === 'post' ? 5 : 0)
  const totalCompleteCount = completeCount + reflectionCompleteCount

  function createParticipantId() {
    const bytes = new Uint8Array(6)
    window.crypto.getRandomValues(bytes)
    setParticipantCode(`HNA-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('').toUpperCase()}`)
  }

  function selectStage(next: SurveyStage) {
    setStage(next)
    setError('')
    setResult(null)
    setAnswers({})
    setReflection(emptyReflection)
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      const response = await api.submitSurvey({
        participant_code: participantCode.trim().toUpperCase(), audience: audience as Audience,
        email, phone_number: phoneNumber,
        stage, answers,
        ...(stage === 'post' ? { reflection: { ...reflection, confidence: Number(reflection.confidence) } as PostReflection } : {}),
      })
      sessionStorage.setItem('hna-participant-code', participantCode.trim().toUpperCase())
      setResult({ score: response.score, stage: response.stage })
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(readableError(err))
    } finally {
      setLoading(false)
    }
  }

  return <main className="survey-page">
    <div className="survey-hero"><div className="wrap survey-hero-inner"><div><Link to="/" className="back-link"><ArrowLeft size={15} /> Back to the project</Link><span className="eyebrow eyebrow-light">YOUR VOICE HELPS US LEARN</span><h1>A few questions.<br /><em>A clearer picture.</em></h1><p>We don’t ask your name or medical details. Email and phone are required so coordinators can share future programme updates.</p></div><div className="survey-hero-art"><div className="survey-art-ring"><ClipboardList size={64} strokeWidth={1.25} /></div><span className="survey-art-dot one"/><span className="survey-art-dot two"/><span className="survey-art-note">About {stage === 'post' ? '7' : '5'} minutes</span></div></div></div>
    <div className="wrap survey-layout">
      <aside className="survey-sidebar"><div className="stage-card"><span className="eyebrow">CHOOSE YOUR CHECK-IN</span><h2>Same questions.<br />Two moments.</h2><p>Use your participant ID again after the awareness activities so we can compare your answers fairly.</p>
          <button className={`stage-option ${stage === 'baseline' ? 'selected' : ''}`} type="button" onClick={() => selectStage('baseline')}><span className="stage-radio">{stage === 'baseline' && <i />}</span><span><strong>Baseline</strong><small>Before the programme</small></span><span className="stage-count">01</span></button>
          <button className={`stage-option ${stage === 'post' ? 'selected' : ''}`} type="button" onClick={() => selectStage('post')}><span className="stage-radio">{stage === 'post' && <i />}</span><span><strong>Post-programme</strong><small>After the activities</small></span><span className="stage-count">02</span></button>
          {stage === 'post' && <div className="stage-hint"><LockKeyhole size={15} /><span>Complete your baseline first, using the same ID.</span></div>}
        </div><div className="privacy-card"><span className="privacy-icon"><ShieldCheck size={19} /></span><div><strong>Your contact details</strong><p>Your email and phone are saved with your participant ID and visible to signed-in coordinators for future programme updates.</p></div></div><div className="survey-side-foot"><HeartPulse size={15} /><span>Honest answers help us understand what’s useful.</span></div></aside>

      <section className="survey-form-panel" aria-label="Awareness survey">
        {result ? <div className="survey-success"><span className="success-check"><CheckCircle2 size={32} /></span><span className="eyebrow">RESPONSE SAVED</span><h2>Thank you for sharing.</h2><p>Your {result.stage === 'baseline' ? 'baseline' : 'post-programme'} response has been securely recorded. Your answers will be included in the project’s aggregate progress report.</p><div className="success-id"><span>YOUR PARTICIPANT ID</span><strong>{participantCode.trim().toUpperCase()}</strong><small>Keep this ID to complete the other survey stage.</small></div><div className="success-actions">{result.stage === 'baseline' ? <button className="button button-primary" onClick={() => selectStage('post')}>I’ll return after the programme <ArrowRight size={16} /></button> : <Link className="button button-primary" to="/progress">See project progress <ArrowRight size={16} /></Link>}<Link to="/" className="text-link">Return to home <ArrowLeft size={15} /></Link></div></div> : <form onSubmit={onSubmit}>
          <div className="form-heading"><div><span className="eyebrow">{stage === 'baseline' ? 'BEFORE THE PROGRAMME' : 'AFTER THE PROGRAMME'}</span><h2>{stage === 'baseline' ? 'Let’s start with today.' : 'Let’s see what’s changed.'}</h2><p>Choose the answers that feel right for you. There are no right or wrong personal habits to report.</p></div><div className="completion-ring" style={{ '--progress': `${totalCompleteCount / requiredCount * 100}%` } as React.CSSProperties}><span>{totalCompleteCount}<small>/{requiredCount}</small></span></div></div>
          <div className="participant-fields"><label className="field-group"><span>Participant ID <b>*</b></span><input required minLength={4} maxLength={24} pattern="(?:[A-Za-z0-9_]|-)+" value={participantCode} onChange={(e) => setParticipantCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, ''))} placeholder="Create a code, e.g. GREEN24" autoComplete="off"/><div className="code-help"><small>Don’t use your name or phone number. Keep this ID to reuse it later.</small><button type="button" onClick={createParticipantId}><Sparkles size={12}/> Generate an ID</button></div></label><label className="field-group"><span>Which group are you part of? <b>*</b></span><select required value={audience} onChange={(e) => setAudience(e.target.value as Audience)}><option value="" disabled>Select your group</option>{Object.entries(audienceLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select><small>This helps us understand who the programme reaches.</small></label><label className="field-group"><span>Email address <b>*</b></span><input required type="email" maxLength={254} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email"/><small>Coordinators may email you about future programmes.</small></label><label className="field-group"><span>Phone number <b>*</b></span><input required type="tel" minLength={7} maxLength={24} value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} placeholder="Include country code if outside India" autoComplete="tel"/><small>Enter 7 to 15 digits; spaces, +, brackets and hyphens are okay.</small></label></div>
          <div className="questions-heading"><div><span className="eyebrow">YOUR CHECK-IN</span><h3>Knowledge and everyday habits</h3></div><span>{questions.length} questions · about 5 minutes</span></div>
          <div className="question-list">{questions.map((question, index) => <fieldset className={`question-card ${answers[question.key] ? 'answered' : ''}`} key={question.key}><legend><span className="question-number">{String(index + 1).padStart(2, '0')}</span><span className="question-prompt"><small>{question.category}</small>{question.question}</span>{answers[question.key] && <Check className="question-check" size={17} />}</legend><div className="answer-options">{question.options.map(([value, label]) => <label className={`answer-option ${answers[question.key] === value ? 'chosen' : ''}`} key={value}><input required type="radio" name={question.key} value={value} checked={answers[question.key] === value} onChange={() => setAnswers((previous) => ({ ...previous, [question.key]: value }))}/><span className="answer-radio"/><span>{label}</span></label>)}</div></fieldset>)}</div>
          {stage === 'post' && <section className="reflection-section" aria-labelledby="reflection-title"><div className="questions-heading reflection-heading"><div><span className="eyebrow">POST-PROGRAMME REFLECTION</span><h3 id="reflection-title">What changed for you?</h3></div><span>5 quick check-ins</span></div><p className="reflection-intro">Think about what feels clearer and any changes since the activities. It’s okay if nothing has changed yet; honest feedback helps improve the programme.</p>
            <fieldset className="reflection-question"><legend>Which topics feel clearer to you after the programme? Select all that apply. <b>*</b></legend><div className="reflection-options">{skillImprovementOptions.map(([value, label]) => { const checked = reflection.improved_skills.includes(value); return <label className={`reflection-option ${checked ? 'chosen' : ''}`} key={value}><input type="checkbox" checked={checked} onChange={() => setReflection((current) => ({ ...current, improved_skills: value === 'none_yet' ? checked ? [] : ['none_yet'] : checked ? current.improved_skills.filter((item) => item !== value) : [...current.improved_skills.filter((item) => item !== 'none_yet'), value] }))}/><span>{label}</span></label> })}</div></fieldset>
            <fieldset className="reflection-question"><legend>Which changes have you made since the programme? Select all that apply. <b>*</b></legend><div className="reflection-options">{changeOptions.map(([value, label]) => { const checked = reflection.changes.includes(value); return <label className={`reflection-option ${checked ? 'chosen' : ''}`} key={value}><input type="checkbox" checked={checked} onChange={() => setReflection((current) => ({ ...current, changes: value === 'none_yet' ? checked ? [] : ['none_yet'] : checked ? current.changes.filter((item) => item !== value) : [...current.changes.filter((item) => item !== 'none_yet'), value] }))}/><span>{label}</span></label> })}</div></fieldset>
            <fieldset className="reflection-question"><legend>How confident do you feel about continuing these changes? <b>*</b></legend><div className="reflection-options reflection-options-inline">{confidenceOptions.map(([value, label]) => <label className={`reflection-option ${reflection.confidence === value ? 'chosen' : ''}`} key={value}><input required type="radio" name="confidence" value={value} checked={reflection.confidence === value} onChange={() => setReflection((current) => ({ ...current, confidence: value }))}/><span>{value} · {label}</span></label>)}</div></fieldset>
            <fieldset className="reflection-question"><legend>Which programme activity or topic helped you most? <b>*</b></legend><div className="reflection-options">{helpfulTopicOptions.map(([value, label]) => <label className={`reflection-option ${reflection.helpful_topic === value ? 'chosen' : ''}`} key={value}><input required type="radio" name="helpful_topic" value={value} checked={reflection.helpful_topic === value} onChange={() => setReflection((current) => ({ ...current, helpful_topic: value }))}/><span>{label}</span></label>)}</div></fieldset>
            <fieldset className="reflection-question"><legend>What is the main thing that makes these changes difficult? <b>*</b></legend><div className="reflection-options">{barrierOptions.map(([value, label]) => <label className={`reflection-option ${reflection.main_barrier === value ? 'chosen' : ''}`} key={value}><input required type="radio" name="main_barrier" value={value} checked={reflection.main_barrier === value} onChange={() => setReflection((current) => ({ ...current, main_barrier: value }))}/><span>{label}</span></label>)}</div></fieldset>
          </section>}
          {error && <div className="form-error" role="alert">{error}</div>}
          <div className="form-submit-row"><span><LockKeyhole size={14} /> Your answers are stored securely for project analysis.</span><button className="button button-primary" type="submit" disabled={loading || totalCompleteCount < requiredCount || !audience || participantCode.length < 4}>{loading ? <><span className="button-spinner"/> Saving…</> : <>Submit {stage === 'baseline' ? 'baseline' : 'post-programme'} <ArrowRight size={16}/></>}</button></div>
        </form>}
      </section>
    </div>
  </main>
}
