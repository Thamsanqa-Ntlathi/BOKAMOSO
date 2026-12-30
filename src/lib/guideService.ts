import type { ChatMessage, CourseMatch, LearnerProfile, University } from '@/types'
import { getReply } from './chat'
import { UNIVERSITY_MAP } from '@/data/universities'
import { allMatches } from './matching'

export interface GuideRequestContext {
  profile: LearnerProfile
  selectedUnis: University[]
}

export interface GuideApiResponse {
  text: string
  mode: 'ai-model' | 'retrieval-fallback'
  sources?: { label: string; url: string }[]
  contextRevision?: string
}

const endpoint = () => {
  // Relative browser routes cannot be fetched by Node-based tests or server-side callers.
  // In the browser, an unset URL intentionally means the same-origin Vercel API.
  if (typeof window === 'undefined') return ''
  const runtimeApiUrl = (window as Window & { BOKAMOSO_CONFIG?: { guideApiUrl?: string } }).BOKAMOSO_CONFIG?.guideApiUrl || ''
  const raw = String(import.meta.env.VITE_GUIDE_API_URL || runtimeApiUrl || '').trim().replace(/\/+$/, '')
  // On Vercel the Guide API is same-origin, so it needs no separate public API URL.
  // Static hosts without this route still fall back safely when the request returns 404.
  if (!raw) return '/api/guide'
  if (raw.startsWith('/')) return raw.endsWith('/api/guide') ? raw : `${raw}/api/guide`
  try {
    const parsed = new URL(raw)
    if (parsed.protocol !== 'https:' && !['localhost', '127.0.0.1'].includes(parsed.hostname)) return ''
  } catch {
    return ''
  }
  return raw.endsWith('/api/guide') ? raw : `${raw}/api/guide`
}

function localFallback(question: string, ctx: GuideRequestContext, reason: string): ChatMessage {
  const base = getReply(question, { profile: ctx.profile, selectedUnis: ctx.selectedUnis })
  const terms = question.toLowerCase().split(/[^a-z0-9]+/).filter((word) => word.length >= 4)
  const relatedCourses = ctx.selectedUnis.flatMap((uni) => allMatches(ctx.profile, [uni]))
    .filter((match: CourseMatch) => {
      const haystack = `${match.course.name} ${match.course.faculty}`.toLowerCase()
      return terms.some((term) => haystack.includes(term))
    })
    .slice(0, 4)
  const pending = ctx.selectedUnis.find((uni) => uni.method === 'pending' && question.toLowerCase().includes(uni.short.toLowerCase()))
  const notices: string[] = []
  if (pending) notices.push(`${pending.short}’s APS method is still unverified, so its programme results remain reference-only and no university APS or eligibility claim is calculated.`)
  if (relatedCourses.length) notices.push(`Related programme records to check: ${relatedCourses.map((match) => `${match.course.name} (${UNIVERSITY_MAP[match.course.uni]?.short ?? match.course.uni})`).join('; ')}.`)
  const sources = [
    ...(base.sources ?? []),
    ...relatedCourses.map((match) => ({ label: match.course.name, url: match.course.programmeSourceUrl || UNIVERSITY_MAP[match.course.uni]?.website || 'https://www.cao.ac.za/' })),
    ...ctx.selectedUnis.slice(0, 3).map((uni) => ({ label: `${uni.short} official website`, url: uni.website })),
  ].filter((source, index, list) => /^https:\/\//.test(source.url) && list.findIndex((other) => other.url === source.url) === index).slice(0, 6)

  return {
    role: 'assistant',
    text: `${reason}\n\n${base.text}${notices.length ? `\n\n${notices.join(' ')}` : ''}`,
    chips: base.chips,
    sources,
    modeLabel: 'Verified-data fallback',
  }
}

export async function requestGuideReply(
  question: string,
  ctx: GuideRequestContext,
  history: ChatMessage[],
  consentToUseMarks: boolean,
): Promise<ChatMessage> {
  const url = endpoint()
  if (!url) return localFallback(question, ctx, 'Live AI mode is not connected to this static website yet (no Guide API URL is configured). The response below uses the built-in, rule-checked Guide and verified project data.')

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: question,
        history: consentToUseMarks ? history.filter((row) => row.role === 'user' || row.role === 'assistant').slice(-12).map((row) => ({ role: row.role, text: row.text })) : [],
        consentToUseMarks,
        profile: {
          grade: consentToUseMarks ? ctx.profile.grade : undefined,
          interests: consentToUseMarks ? ctx.profile.interests : [],
          subjects: consentToUseMarks ? ctx.profile.subjects : [],
        },
        selectedUniversityIds: consentToUseMarks ? ctx.selectedUnis.map((uni) => uni.id) : [],
      }),
      signal: AbortSignal.timeout(35_000),
    })
    if (!response.ok) throw new Error(`Guide API returned HTTP ${response.status}`)
    const data = (await response.json()) as GuideApiResponse
    if (!data.text || typeof data.text !== 'string') throw new Error('Guide API returned empty text')
    return {
      role: 'assistant',
      text: data.text,
      sources: (data.sources || []).filter((source) => source && typeof source.url === 'string' && source.url.startsWith('https://')),
      chips: ['Compare TVET alternatives', 'How do I apply?', 'What should I do next?'],
      modeLabel: data.mode === 'ai-model' ? 'AI model · verified data' : 'Verified-data fallback',
    }
  } catch {
    return localFallback(question, ctx, 'The live Guide service could not be reached (network, CORS or server availability issue). To keep you moving safely, here is a grounded response from the built-in verified Guide rather than a guessed answer.')
  }
}
