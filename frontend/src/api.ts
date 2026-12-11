const API_URL = import.meta.env.VITE_API_URL || '/api'

export type SurveyStage = 'baseline' | 'post'
export type Audience = 'school_child' | 'women_girls' | 'college_student'
export type Answers = Record<string, string>
export interface PostReflection { improved_skills: string[]; changes: string[]; confidence: number; helpful_topic: string; main_barrier: string }
export interface SummaryCount { key: string; label: string; count: number; percent: number | null }
export interface QuestionGap {
  key: string
  category: string
  question: string
  tip: string
  baseline_positive_percent: number | null
  baseline_gap_count: number | null
  paired_post_positive_percent: number | null
  paired_count: number
}

export interface Analytics {
  participant_count: number
  legacy_response_count: number
  baseline_count: number
  post_count: number
  paired_count: number
  baseline_average: number | null
  post_average: number | null
  paired_baseline_average: number | null
  paired_post_average: number | null
  improvement_percent: number | null
  practice_baseline: number | null
  practice_post: number | null
  eating_baseline: number | null
  eating_post: number | null
  hygiene_baseline: number | null
  hygiene_post: number | null
  audiences: Record<string, number>
  categories: Record<string, { baseline: number | null; post: number | null }>
  score_distribution: { range: string; baseline: number; post: number }[]
  question_gaps: QuestionGap[]
  post_reflection_count: number
  post_skills_improved: SummaryCount[]
  post_changes: SummaryCount[]
  post_barriers: SummaryCount[]
  post_helpful_topics: SummaryCount[]
  post_confidence_average: number | null
}

export interface Participant {
  participant_code: string
  audience: Audience
  email: string | null
  phone_number: string | null
  baseline_score: number | null
  post_score: number | null
  baseline_at: string | null
  post_at: string | null
}

export interface ResponseRecord {
  participant_code: string
  audience: Audience
  stage: SurveyStage
  score: number
  answers: Answers
  reflection: PostReflection | null
  submitted_at: string
}

export interface DocumentRecord {
  id: number
  title: string
  category: string
  original_name: string
  content_type: string
  size_bytes: number
  uploaded_at: string
}

export interface GmailStatus {
  configured: boolean
  connected: boolean
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(init.headers)
  if (token) headers.set('Authorization', `Bearer ${token}`)
  if (init.body && !(init.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  const response = await fetch(`${API_URL}${path}`, { ...init, headers })
  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = await response.json()
      message = body.detail || message
    } catch { /* response did not include JSON */ }
    throw new Error(message)
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}

export const api = {
  submitSurvey: (payload: { participant_code: string; audience: Audience; email: string; phone_number: string; stage: SurveyStage; answers: Answers; reflection?: PostReflection }) =>
    request<{ message: string; score: number; stage: string; submitted_at: string }>('/surveys', { method: 'POST', body: JSON.stringify(payload) }),
  analytics: () => request<Analytics>('/analytics'),
  login: (username: string, password: string) => request<{ access_token: string }>('/admin/login', { method: 'POST', body: JSON.stringify({ username, password }) }),
  participants: (token: string) => request<Participant[]>('/admin/participants', {}, token),
  responses: (token: string) => request<ResponseRecord[]>('/admin/responses', {}, token),
  gmailStatus: (token: string) => request<GmailStatus>('/admin/gmail/status', {}, token),
  gmailConnect: (token: string) => request<{ authorization_url: string }>('/admin/gmail/connect', { method: 'POST' }, token),
  gmailDisconnect: (token: string) => request<void>('/admin/gmail/connection', { method: 'DELETE' }, token),
  gmailSend: (token: string, payload: { participant_codes: string[]; subject: string; body: string }) =>
    request<{ sent_count: number }>('/admin/gmail/send', { method: 'POST', body: JSON.stringify(payload) }, token),
  documents: (token: string) => request<DocumentRecord[]>('/admin/documents', {}, token),
  upload: async (token: string, form: FormData) => {
    const headers = new Headers({ Authorization: `Bearer ${token}` })
    const response = await fetch(`${API_URL}/admin/documents`, { method: 'POST', headers, body: form })
    if (!response.ok) {
      const body = await response.json().catch(() => ({}))
      throw new Error(body.detail || `Upload failed (${response.status})`)
    }
    return response.json() as Promise<DocumentRecord>
  },
  download: async (token: string, id: number, filename: string) => {
    const response = await fetch(`${API_URL}/admin/documents/${id}/download`, { headers: { Authorization: `Bearer ${token}` } })
    if (!response.ok) throw new Error('Could not download this file.')
    const url = URL.createObjectURL(await response.blob())
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    anchor.click()
    URL.revokeObjectURL(url)
  },
  deleteDocument: (token: string, id: number) => request<void>(`/admin/documents/${id}`, { method: 'DELETE' }, token),
  exportCsvUrl: `${API_URL}/admin/export.csv`,
}

export function readableError(error: unknown) {
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}
