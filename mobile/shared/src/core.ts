export interface ApiUniversity { id: string; short: string; name: string; province?: string; method?: string; methodNote?: string; website?: string }
export interface ApiCourse { id: string; uni: string; name: string; faculty: string; minAps: number; programmeCode?: string; sourceYear?: number; programmeSourceUrl?: string; scoreType?: string }
export interface ApiTvet { id: string; college: string; programme: string; system: string; levelLabel: string; campus?: string; sourceUrl: string; listingStatus?: string }
export interface ApiCareer { id: string; title: string; category: string; summary: string; qualificationPathways?: string[]; sources?: { label: string; url: string }[] }
export interface SubjectRow { subject: string; mark: string }
export interface MobileLearner { grade: '11' | '12' | 'matriculated'; subjects: SubjectRow[] }

export interface SecureStoreLike { getItemAsync(key: string): Promise<string | null>; setItemAsync(key: string, value: string): Promise<void>; deleteItemAsync(key: string): Promise<void> }
export interface CacheStorageLike { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> }
export type FetchLike = (url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>

export const UNIVERSITY_FALLBACK: ApiUniversity[] = [{"id": "uct", "short": "UCT", "name": "University of Cape Town"},
  {"id": "wits", "short": "Wits", "name": "University of the Witwatersrand"},
  {"id": "up", "short": "UP", "name": "University of Pretoria"},
  {"id": "uj", "short": "UJ", "name": "University of Johannesburg"},
  {"id": "ukzn", "short": "UKZN", "name": "University of KwaZulu-Natal"},
  {"id": "nwu", "short": "NWU", "name": "North-West University"},
  {"id": "uwc", "short": "UWC", "name": "University of the Western Cape"},
  {"id": "maties", "short": "Stellenbosch", "name": "Stellenbosch University"},
  {"id": "cput", "short": "CPUT", "name": "Cape Peninsula University of Technology"},
  {"id": "cut", "short": "CUT", "name": "Central University of Technology, Free State"},
  {"id": "dut", "short": "DUT", "name": "Durban University of Technology"},
  {"id": "mut", "short": "MUT", "name": "Mangosuthu University of Technology"},
  {"id": "nmu", "short": "NMU", "name": "Nelson Mandela University"},
  {"id": "ru", "short": "Rhodes", "name": "Rhodes University"},
  {"id": "smu", "short": "SMU", "name": "Sefako Makgatho Health Sciences University"},
  {"id": "spu", "short": "SPU", "name": "Sol Plaatje University"},
  {"id": "tut", "short": "TUT", "name": "Tshwane University of Technology"},
  {"id": "unisa", "short": "UNISA", "name": "University of South Africa"},
  {"id": "ufs", "short": "UFS", "name": "University of the Free State"},
  {"id": "ufh", "short": "UFH", "name": "University of Fort Hare"},
  {"id": "ul", "short": "UL", "name": "University of Limpopo"},
  {"id": "ump", "short": "UMP", "name": "University of Mpumalanga"},
  {"id": "univen", "short": "UNIVEN", "name": "University of Venda"},
  {"id": "uzulu", "short": "UNIZULU", "name": "University of Zululand"},
  {"id": "vut", "short": "VUT", "name": "Vaal University of Technology"},
  {"id": "wsu", "short": "WSU", "name": "Walter Sisulu University"}];
export const SUBJECT_OPTIONS = [{"key": "english-hl", "label": "English Home Language"},
  {"key": "english-fal", "label": "English First Additional Language"},
  {"key": "afrikaans-hl", "label": "Afrikaans Home Language"},
  {"key": "afrikaans-fal", "label": "Afrikaans First Additional Language"},
  {"key": "isizulu-hl", "label": "isiZulu Home Language"},
  {"key": "isizulu-fal", "label": "isiZulu First Additional Language"},
  {"key": "isixhosa-hl", "label": "isiXhosa Home Language"},
  {"key": "isixhosa-fal", "label": "isiXhosa First Additional Language"},
  {"key": "sesotho-hl", "label": "Sesotho Home Language"},
  {"key": "sesotho-fal", "label": "Sesotho First Additional Language"},
  {"key": "sepedi-hl", "label": "Sepedi Home Language"},
  {"key": "sepedi-fal", "label": "Sepedi First Additional Language"},
  {"key": "setswana-hl", "label": "Setswana Home Language"},
  {"key": "setswana-fal", "label": "Setswana First Additional Language"},
  {"key": "siswati-hl", "label": "siSwati Home Language"},
  {"key": "siswati-fal", "label": "siSwati First Additional Language"},
  {"key": "tshivenda-hl", "label": "Tshivenda Home Language"},
  {"key": "tshivenda-fal", "label": "Tshivenda First Additional Language"},
  {"key": "isindebele-hl", "label": "isiNdebele Home Language"},
  {"key": "isindebele-fal", "label": "isiNdebele First Additional Language"},
  {"key": "xitsonga-hl", "label": "XiTsonga Home Language"},
  {"key": "xitsonga-fal", "label": "XiTsonga First Additional Language"},
  {"key": "maths", "label": "Mathematics"},
  {"key": "maths-lit", "label": "Mathematical Literacy"},
  {"key": "tech-maths", "label": "Technical Mathematics"},
  {"key": "physical-sciences", "label": "Physical Sciences"},
  {"key": "tech-sciences", "label": "Technical Sciences"},
  {"key": "life-sciences", "label": "Life Sciences"},
  {"key": "agricultural-sciences", "label": "Agricultural Sciences"},
  {"key": "accounting", "label": "Accounting"},
  {"key": "business-studies", "label": "Business Studies"},
  {"key": "hospitality-studies", "label": "Hospitality Studies"},
  {"key": "economics", "label": "Economics"},
  {"key": "geography", "label": "Geography"},
  {"key": "history", "label": "History"},
  {"key": "tourism", "label": "Tourism"},
  {"key": "cat", "label": "Computer Applications Technology"},
  {"key": "it", "label": "Information Technology"},
  {"key": "egd", "label": "Engineering Graphics & Design"},
  {"key": "life-orientation", "label": "Life Orientation"},
  {"key": "dramatic-arts", "label": "Dramatic Arts"},
  {"key": "visual-arts", "label": "Visual Arts"}];

export function validateMarkText(value: string): { valid: boolean; mark?: number; error?: string } {
  if (value.trim() === '') return { valid: true }
  if (!/^\d+(\.\d+)?$/.test(value.trim())) return { valid: false, error: 'Enter a number from 0 to 100, or leave the field blank.' }
  const mark = Number(value)
  if (!Number.isFinite(mark) || mark < 0 || mark > 100) return { valid: false, error: 'Marks must be between 0% and 100% inclusive.' }
  return { valid: true, mark }
}

export function validateMobileLearner(value: unknown): MobileLearner {
  const fallback: MobileLearner = { grade: '12', subjects: [{ subject: 'english-hl', mark: '' }, { subject: 'maths', mark: '' }, { subject: 'life-orientation', mark: '' }] }
  if (!value || typeof value !== 'object') return fallback
  const raw = value as Partial<MobileLearner>
  const grade = raw.grade === '11' || raw.grade === 'matriculated' ? raw.grade : '12'
  const seen = new Set<string>()
  const subjects: SubjectRow[] = []
  if (Array.isArray(raw.subjects)) for (const row of raw.subjects) {
    if (!row || typeof row.subject !== 'string' || seen.has(row.subject)) continue
    if (!SUBJECT_OPTIONS.some((option) => option.key === row.subject)) continue
    const check = validateMarkText(String(row.mark ?? ''))
    if (!check.valid) continue
    seen.add(row.subject); subjects.push({ subject: row.subject, mark: String(row.mark ?? '') })
  }
  return { grade, subjects: subjects.length ? subjects.slice(0, 14) : fallback.subjects }
}

export function learnerForAps(learner: MobileLearner): { subjects: { subject: string; mark: number }[] } | { error: string } {
  const seen = new Set<string>(); const subjects: { subject: string; mark: number }[] = []
  for (const row of learner.subjects) {
    if (seen.has(row.subject)) return { error: 'Duplicate subjects are not allowed.' }
    seen.add(row.subject)
    if (row.mark === '') continue
    const check = validateMarkText(row.mark)
    if (!check.valid || check.mark === undefined) return { error: `${row.subject}: ${check.error || 'Invalid mark'}` }
    subjects.push({ subject: row.subject, mark: check.mark })
  }
  return { subjects }
}

export function profileFingerprint(learner: MobileLearner): string {
  const text = JSON.stringify(learnerForAps(learner))
  let hash = 0
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0
  return String(hash)
}

export async function fetchJsonWithTimeout(fetchImpl: FetchLike, url: string, init?: RequestInit, timeoutMs = 9000): Promise<unknown> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    const response = await fetchImpl(url, { ...init, signal: controller.signal })
    if (!response.ok) throw new Error(`Server returned HTTP ${response.status}`)
    return await response.json()
  } finally { clearTimeout(timer) }
}

export async function cachedPublicGet<T>(options: {
  fetchImpl: FetchLike; cache: CacheStorageLike; key: string; url: string; validate: (value: unknown) => boolean; timeoutMs?: number
}): Promise<{ data: T; fromCache: boolean; warning?: string }> {
  try {
    const data = await fetchJsonWithTimeout(options.fetchImpl, options.url, undefined, options.timeoutMs ?? 9000)
    if (!options.validate(data)) throw new Error('Server response format was not recognised')
    try { await options.cache.setItem(options.key, JSON.stringify(data)) } catch { /* cache full */ }
    return { data: data as T, fromCache: false }
  } catch (error) {
    const raw = await options.cache.getItem(options.key)
    if (raw) {
      try {
        const cached: unknown = JSON.parse(raw)
        if (options.validate(cached)) return { data: cached as T, fromCache: true, warning: 'Offline or slow connection: showing previously cached public information. It may be out of date.' }
      } catch { /* corrupt cache ignored */ }
    }
    throw new Error(error instanceof Error ? `Could not reach Bokamoso server (${error.message}). Connect to the internet to refresh.` : 'Network unavailable. Connect to refresh.')
  }
}
