export interface ApiUniversity { id: string; short: string; name: string; province?: string; method?: string; methodNote?: string; website?: string; max?: number; scaleLabel?: string }
export interface ApiCourse { id: string; uni: string; name: string; faculty?: string; minAps?: number; programmeCode?: string; sourceYear?: number; programmeSourceUrl?: string; scoreType?: string; thresholdDescription?: string; university?: string; institution?: string }
export interface ApiTvet { id: string; college: string; programme: string; system: string; levelLabel: string; campus?: string; sourceUrl: string; listingStatus?: string; intakeStatus?: string }
export interface ApiCareer {
  id: string; title: string; category?: string; summary?: string; qualificationPathways?: string[];
  interests?: string[]; subjects?: string[]; courseKeywords?: string[]; tvetProgrammeNames?: string[];
  alternativeRoutes?: string; sources?: { label: string; url: string }[];
}
export type SchoolGrade = '8' | '9' | '10' | '11' | '12' | 'matriculated';
export const SCHOOL_GRADES: { value: SchoolGrade; label: string }[] = [
  { value: '8', label: 'Grade 8' }, { value: '9', label: 'Grade 9' }, { value: '10', label: 'Grade 10' },
  { value: '11', label: 'Grade 11' }, { value: '12', label: 'Grade 12' }, { value: 'matriculated', label: 'Matriculated (completed NSC)' },
];
export interface SubjectRow { subject: string; mark: string }
export interface MobileLearner { grade: SchoolGrade; subjects: SubjectRow[] }
export interface LearnerProfile extends MobileLearner { targetUniversity: string; interests: string[]; province?: string }

export interface SecureStoreLike { getItemAsync(key: string): Promise<string | null>; setItemAsync(key: string, value: string): Promise<void>; deleteItemAsync(key: string): Promise<void> }
export interface CacheStorageLike { getItem(key: string): Promise<string | null>; setItem(key: string, value: string): Promise<void> }
export type FetchLike = (url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>

export const SUBJECT_OPTIONS: { key: string; label: string }[] = [
  {"key": "english-hl", "label": "English Home Language"},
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
  {"key": "visual-arts", "label": "Visual Arts"},
  {"key": "music", "label": "Music"},
  {"key": "consumer-studies", "label": "Consumer Studies"},
  {"key": "religion-studies", "label": "Religion Studies"},
  {"key": "civil-tech", "label": "Civil Technology"},
  {"key": "mechanical-tech", "label": "Mechanical Technology"},
  {"key": "electrical-tech", "label": "Electrical Technology"}
];
const SUBJECT_KEYS = new Set(SUBJECT_OPTIONS.map((item) => item.key));
const SUBJECT_LABELS = new Map(SUBJECT_OPTIONS.map((item) => [item.key, item.label]));
export const subjectLabel = (key: string) => SUBJECT_LABELS.get(key) ?? key;

export const UNIVERSITY_FALLBACK: ApiUniversity[] = [
  {"id": "uct", "short": "UCT", "name": "University of Cape Town"},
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
  {"id": "wsu", "short": "WSU", "name": "Walter Sisulu University"}
];

export const EMPTY_PROFILE: LearnerProfile = {
  grade: '12',
  subjects: [{ subject: 'english-hl', mark: '' }, { subject: 'maths', mark: '' }, { subject: 'life-orientation', mark: '' }],
  targetUniversity: '',
  interests: [],
};

export function freshEmptyProfile(): LearnerProfile {
  return { ...EMPTY_PROFILE, subjects: EMPTY_PROFILE.subjects.map((row) => ({ ...row })), interests: [] };
}

export function validateMarkText(value: string): { valid: boolean; mark?: number; error?: string } {
  if (value.trim() === '') return { valid: true };
  if (!/^\d+(\.\d+)?$/.test(value.trim())) return { valid: false, error: 'Enter a number from 0 to 100, or leave the field blank.' };
  const mark = Number(value);
  if (!Number.isFinite(mark) || mark < 0 || mark > 100) return { valid: false, error: 'Marks must be between 0% and 100% inclusive.' };
  return { valid: true, mark };
}

export function validateMobileLearner(value: unknown): LearnerProfile {
  const fallback = freshEmptyProfile();
  if (!value || typeof value !== 'object') return fallback;
  const raw = value as Partial<LearnerProfile>;
  const grade: SchoolGrade = SCHOOL_GRADES.some((item) => item.value === raw.grade) ? (raw.grade as SchoolGrade) : '12';
  const seen = new Set<string>();
  const subjects: SubjectRow[] = [];
  if (Array.isArray(raw.subjects)) for (const row of raw.subjects) {
    if (!row || typeof row.subject !== 'string' || seen.has(row.subject) || !SUBJECT_KEYS.has(row.subject)) continue;
    const check = validateMarkText(String(row.mark ?? ''));
    if (!check.valid) continue;
    seen.add(row.subject);
    subjects.push({ subject: row.subject, mark: String(row.mark ?? '').trim() });
  }
  return {
    grade,
    subjects: subjects.length ? subjects.slice(0, 20) : fallback.subjects,
    targetUniversity: typeof raw.targetUniversity === 'string' ? raw.targetUniversity.slice(0, 30) : '',
    interests: Array.isArray(raw.interests) ? [...new Set(raw.interests.filter((item): item is string => typeof item === 'string' && item.length < 60))].slice(0, 10) : [],
    province: typeof raw.province === 'string' ? raw.province.slice(0, 40) : '',
  };
}

export function learnerForAps(learner: MobileLearner): { subjects: { subject: string; mark: number }[] } | { error: string } {
  const seen = new Set<string>();
  const subjects: { subject: string; mark: number }[] = [];
  for (const row of learner.subjects) {
    if (seen.has(row.subject)) return { error: 'Duplicate subjects are not allowed.' };
    seen.add(row.subject);
    if (row.mark === '') continue;
    const check = validateMarkText(row.mark);
    if (!check.valid || check.mark === undefined) return { error: `${subjectLabel(row.subject)}: ${check.error || 'Invalid mark'}` };
    subjects.push({ subject: row.subject, mark: check.mark });
  }
  return { subjects };
}

export function profileFingerprint(learner: MobileLearner): string {
  const text = JSON.stringify(learnerForAps(learner));
  let hash = 0;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) - hash + text.charCodeAt(i)) | 0;
  return String(hash);
}

const nscBand7 = (mark: number) => mark >= 80 ? 7 : mark >= 70 ? 6 : mark >= 60 ? 5 : mark >= 50 ? 4 : mark >= 40 ? 3 : mark >= 30 ? 2 : 1;

/**
 * Local reference estimate on the standard NSC 1–7 scale (top six non-LO subjects).
 * Explicitly NOT an institutional APS: pending or non-standard university methods
 * must be checked through the verified server endpoint.
 */
export function computeMobileAps(rows: SubjectRow[], _method: 'NSC_STANDARD' = 'NSC_STANDARD') {
  const marked: { subject: string; mark: number }[] = [];
  const seen = new Set<string>();
  const excluded: { subject: string; reason: string }[] = [];
  for (const row of rows) {
    if (seen.has(row.subject) || row.mark.trim() === '') continue;
    seen.add(row.subject);
    const check = validateMarkText(row.mark);
    if (!check.valid || check.mark === undefined) continue;
    if (row.subject === 'life-orientation' || row.subject === 'ap-maths') excluded.push({ subject: row.subject, reason: 'Life Orientation / Advanced Programme is excluded from this local reference total' });
    else marked.push({ subject: row.subject, mark: check.mark });
  }
  marked.sort((a, b) => b.mark - a.mark);
  const counted = marked.slice(0, 6).map((row) => ({ ...row, label: subjectLabel(row.subject), points: nscBand7(row.mark) }));
  for (const row of marked.slice(6)) excluded.push({ subject: row.subject, reason: 'Outside the six highest local reference subjects' });
  return {
    total: counted.reduce((sum, item) => sum + item.points, 0),
    max: 42,
    qualifyingSubjects: marked.length,
    counted,
    excluded,
    label: 'Local 7-point reference (best 6 non-LO subjects)',
    disclaimer: 'Reference estimate only — not a university APS or admission result. Use the server-verified check for your selected institution.',
  };
}

export interface MobileNscCategory { id: string; label: string; status: 'pattern-met' | 'review-required' | 'pattern-not-met'; reason: string }

/** Pure mobile national NSC pattern projection; requires explicit LOIT subject key and exact 7-subject package. */
export function buildNscProjection(rows: SubjectRow[], loitSubject: string, packageSubjects?: string[]) {
  const learner = validateMobileLearner({ grade: '12', subjects: rows });
  const marked = new Map<string, number>();
  for (const row of rows) {
    const check = validateMarkText(row.mark);
    if (check.valid && check.mark !== undefined) marked.set(row.subject, check.mark);
  }
  const chosenKeys = packageSubjects ? [...new Set(packageSubjects)] : [...marked.keys()].slice(0, 7);
  const isLang = (key: string) => key.endsWith('-hl') || key.endsWith('-fal');
  const designated = new Set(['accounting','agricultural-sciences','business-studies','dramatic-arts','economics','egd','geography','history','consumer-studies','it','life-sciences','maths','maths-lit','music','physical-sciences','religion-studies','visual-arts']);
  const notices: string[] = ['National NSC patterns are separate from university APS and never guarantee admission. Final SBA and Umalusi certification are confirmed by DBE.'];
  if (chosenKeys.length !== 7 || chosenKeys.some((key) => !marked.has(key))) {
    notices.unshift(`Select exactly 7 marked subjects for the package (${chosenKeys.length} currently selected).`);
    return { validation: 'incomplete' as const, loitSubject, packageUsed: chosenKeys, highestPattern: 'Select 7 marked subjects', categories: [] as MobileNscCategory[], notices };
  }
  if (!loitSubject || !marked.has(loitSubject) || !isLang(loitSubject) || !chosenKeys.includes(loitSubject)) {
    notices.unshift('Choose a language of learning and teaching (LOIT) inside your seven-subject package — English is never assumed.');
    return { validation: 'review-required' as const, loitSubject, packageUsed: chosenKeys, highestPattern: 'Choose LOIT explicitly', categories: [] as MobileNscCategory[], notices };
  }
  const entries = chosenKeys.map((key) => [key, marked.get(key)!] as const);
  const hl = entries.filter(([s, m]) => s.endsWith('-hl') && m >= 40).sort((a, b) => b[1] - a[1])[0];
  const other40 = hl ? entries.filter(([s, m]) => s !== hl[0] && m >= 40).length : 0;
  const at30 = entries.filter(([, m]) => m >= 30).length;
  const oneBelow30 = at30 === 6 && entries.some(([, m]) => m < 30);
  const nscStatus: MobileNscCategory['status'] = !hl || other40 < 2 || at30 < 6 ? 'pattern-not-met' : oneBelow30 ? 'review-required' : 'pattern-met';
  const loitMark = marked.get(loitSubject)!;
  const distinctCredit = (min: number, designatedOnly: boolean) => {
    const keys = new Set<string>();
    for (const [subject, mark] of entries) {
      if (subject === 'life-orientation' || mark < min) continue;
      if (designatedOnly && !(isLang(subject) || designated.has(subject))) continue;
      keys.add(isLang(subject) ? subject.replace(/-(hl|fal)$/, '') : subject);
    }
    return keys.size;
  };
  const nscReason = nscStatus === 'pattern-met'
    ? 'Fits 40% in 3 subjects including a Home Language and 30% in the other three (SBA completion still required).'
    : nscStatus === 'review-required'
      ? 'One subject is below 30%; DBE requires SBA submission for that failed subject, which cannot be verified from marks.'
      : !hl ? 'No Home Language subject reaches 40%.' : 'Fewer than six subjects reach 30% or fewer than three reach 40%.';
  const makeCat = (id: string, label: string, ok: boolean, failReason: string): MobileNscCategory => ({
    id, label,
    status: !ok || nscStatus === 'pattern-not-met' ? 'pattern-not-met' : nscStatus === 'review-required' ? 'review-required' : 'pattern-met',
    reason: !ok ? failReason : nscStatus === 'review-required' ? nscReason : `Meets the national ${label} mark pattern (institutional rules still apply).`,
  });
  const categories: MobileNscCategory[] = [
    { id: 'nsc', label: 'National Senior Certificate', status: nscStatus, reason: nscReason },
    makeCat('higher-certificate', 'Higher Certificate', loitMark >= 30, `LOIT is ${loitMark}%; Higher Certificate entry needs at least 30% in the institution's LOIT.`),
    makeCat('diploma', 'Diploma', loitMark >= 30 && distinctCredit(40, false) >= 4, distinctCredit(40, false) < 4 ? 'Fewer than four non-LO 20-credit subjects reach 40%.' : `LOIT is ${loitMark}%; Diploma entry needs at least 30% in LOIT.`),
    makeCat('bachelor', 'Bachelor’s Degree', loitMark >= 30 && distinctCredit(50, true) >= 4, distinctCredit(50, true) < 4 ? 'Fewer than four designated 20-credit subjects reach 50% (LO excluded).' : `LOIT is ${loitMark}%; Bachelor's entry needs at least 30% in LOIT.`),
  ];
  const highest = categories.slice(1).filter((item) => item.status === 'pattern-met').pop()?.label ?? (nscStatus !== 'pattern-not-met' ? 'NSC (review required)' : 'Review / not yet met');
  return { validation: 'valid' as const, loitSubject, packageUsed: chosenKeys, highestPattern: highest, categories, notices };
}

export function assessReadiness(rows: SubjectRow[], targetAps = 0, minimumSubjects = 6): { ready: boolean; label: string; distinctMarked: number; reasons: string[] } {
  const learner = learnerForAps({ grade: '12', subjects: rows });
  if ('error' in learner) return { ready: false, label: 'Correct invalid marks', distinctMarked: 0, reasons: [learner.error] };
  const nonLo = learner.subjects.filter((row) => row.subject !== 'life-orientation' && row.subject !== 'ap-maths');
  const score = computeMobileAps(rows).total;
  const reasons: string[] = [];
  if (nonLo.length < minimumSubjects) reasons.push(`${nonLo.length} of ${minimumSubjects} non-LO academic subjects entered`);
  if (targetAps > 0 && score < targetAps) reasons.push(`Local reference total ${score} is below reference threshold ${targetAps} (university scales differ)`);
  return { ready: reasons.length === 0, label: reasons.length === 0 ? 'Basic subject inputs present' : 'More inputs or review needed', distinctMarked: nonLo.length, reasons };
}

export interface ComparableOffer {
  id?: string; name?: string; title?: string; programme?: string; uni?: string; institution?: string; college?: string;
  minAps?: number; minimumAps?: number; thresholdDescription?: string; scoreType?: string; sourceYear?: number; listingStatus?: string; programmeSourceUrl?: string; sourceUrl?: string; website?: string
}

export function compareOffers(items: ComparableOffer[]) {
  return items.map((item, index) => {
    const id = String(item.id ?? `offer-${index}`);
    const rawMin = item.minAps ?? item.minimumAps;
    const hasNumericFloor = typeof rawMin === 'number' && Number.isFinite(rawMin) && rawMin > 0 && item.scoreType !== 'not-calculated';
    const thresholdLabel = item.thresholdDescription
      ? item.thresholdDescription
      : hasNumericFloor
        ? `Published minimum APS reference ${rawMin}`
        : 'No numeric APS floor shown — check selection rules';
    return {
      id,
      title: String(item.name ?? item.title ?? item.programme ?? 'Unnamed option'),
      institution: String(item.institution ?? item.uni ?? item.college ?? 'Institution not labelled'),
      thresholdLabel,
      sourceLabel: item.sourceYear ? `Source year ${item.sourceYear}` : item.listingStatus ? `Listing: ${item.listingStatus}` : 'Source year not stated',
      url: item.programmeSourceUrl ?? item.sourceUrl ?? item.website ?? '',
      cautionLabel: 'Comparison of published information only — not a guaranteed offer.',
    };
  });
}

export interface MobileApsView {
  uniId: string;
  status: string;
  statusLabel: string;
  university: string;
  methodName: string;
  totalDisplay: string;
  numericScore: number | null;
  max: number;
  counted: { subject: string; mark: number; points: number }[];
  warnings: string[];
  snapshotVersion?: string;
}

/** Fail-closed mapping of POST /api/v1/aps responses: no numeric score unless status === 'estimated'. */
export function mapServerApsResponse(uniId: string, payload: unknown): MobileApsView {
  const body = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  const status = typeof body.status === 'string' ? body.status : 'unknown';
  const result = (body.result && typeof body.result === 'object' ? body.result : null) as Record<string, unknown> | null;
  const fallbackUni = UNIVERSITY_FALLBACK.find((u) => u.id === uniId)?.short ?? (uniId || 'Selected institution');
  const university = String(body.uni ?? result?.university ?? fallbackUni);
  const rawTotal = result && typeof result.total === 'number' ? result.total : NaN;
  const rawMax = result && typeof result.max === 'number' ? result.max : 0;
  const canShowScore = status === 'estimated' && Number.isFinite(rawTotal) && rawMax > 0;
  const counted = result && Array.isArray(result.counted)
    ? result.counted.filter((r): r is { subject: string; mark: number; points: number } => Boolean(r && typeof r.subject === 'string' && typeof r.mark === 'number' && typeof r.points === 'number')).map((r) => ({ subject: r.subject, mark: r.mark, points: r.points }))
    : [];
  const notes: string[] = [];
  if (Array.isArray(result?.notes)) for (const n of result.notes) if (typeof n === 'string') notes.push(n);
  if (Array.isArray(result?.reviewNotes)) for (const n of result.reviewNotes) if (typeof n === 'string') notes.push(n);
  if (typeof body.methodNote === 'string') notes.unshift(String(body.methodNote));
  if (typeof body.error === 'string') notes.unshift(body.error);
  if (!canShowScore && status === 'pending-unverified') notes.unshift('This university’s APS method is unverified in Bokamoso. No learner APS or eligibility decision is generated.');
  return {
    uniId,
    status,
    statusLabel: canShowScore
      ? 'Estimated score — confirm programme subject rules'
      : status === 'pending-unverified'
        ? 'Not verified — no score calculated'
        : status === 'incomplete'
          ? 'Incomplete profile — partial inputs do not give an institutional APS'
          : status === 'review-required'
            ? 'Review required — manual confirmation needed before relying on a score'
            : status === 'invalid'
              ? 'Marks need correction'
              : 'Method unavailable — review required',
    university,
    methodName: String(body.scaleLabel ?? result?.method ?? 'Institutional method'),
    totalDisplay: canShowScore ? String(rawTotal) : '—',
    numericScore: canShowScore ? rawTotal : null,
    max: canShowScore ? rawMax : 0,
    counted: canShowScore ? counted : [],
    warnings: notes.slice(0, 8),
    snapshotVersion: typeof body.dataRevision === 'string' ? body.dataRevision : undefined,
  };
}

export function mapServerGuideResponse(payload: unknown): { text: string; mode: 'ai-model' | 'retrieval-fallback'; sources: { label: string; url: string }[] } {
  const body = (payload && typeof payload === 'object' ? payload : {}) as Record<string, unknown>;
  const text = typeof body.text === 'string' && body.text.trim() ? body.text.trim() : 'The Guide returned no text. Please check official sources below or try again.';
  const mode = body.mode === 'ai-model' ? 'ai-model' : 'retrieval-fallback';
  const sources = Array.isArray(body.sources)
    ? body.sources.filter((s): s is { label: string; url: string } => Boolean(s && typeof s.url === 'string' && s.url.startsWith('https://') && typeof s.label === 'string')).slice(0, 8)
    : [];
  return { text, mode, sources };
}

export async function fetchJsonWithTimeout(fetchImpl: FetchLike, url: string, init?: RequestInit, timeoutMs = 9000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetchImpl(url, { ...init, signal: controller.signal });
    if (!response.ok) throw new Error(`Server returned HTTP ${response.status}`);
    return await response.json();
  } finally { clearTimeout(timer); }
}

export async function cachedPublicGet<T>(options: {
  fetchImpl: FetchLike; cache: CacheStorageLike; key: string; url: string; validate: (value: unknown) => boolean; timeoutMs?: number
}): Promise<{ data: T; fromCache: boolean; warning?: string }> {
  try {
    const data = await fetchJsonWithTimeout(options.fetchImpl, options.url, undefined, options.timeoutMs ?? 9000);
    if (!options.validate(data)) throw new Error('Server response format was not recognised');
    try { await options.cache.setItem(options.key, JSON.stringify(data)); } catch { /* cache full */ }
    return { data: data as T, fromCache: false };
  } catch (error) {
    const raw = await options.cache.getItem(options.key);
    if (raw) {
      try {
        const cached: unknown = JSON.parse(raw);
        if (options.validate(cached)) return { data: cached as T, fromCache: true, warning: 'Offline or slow connection: showing previously cached public information. It may be out of date.' };
      } catch { /* corrupt cache ignored */ }
    }
    throw new Error(error instanceof Error ? `Could not reach Bokamoso server (${error.message}). Connect to the internet to refresh.` : 'Network unavailable. Connect to refresh.');
  }
}

export * from './plannerCore';
