import type { ApiCareer, ApiUniversity, LearnerProfile, MobileApsView, SchoolGrade } from './core';
import { learnerForAps, subjectLabel } from './core';

export type MainTabId = 'home' | 'explore' | 'saved' | 'plan' | 'guide' | 'profile';
export type MobileAppMode = 'explorer' | 'planner';

export const EXPLORER_TABS: { id: MainTabId; label: string }[] = [
  { id: 'explore', label: 'Explore' },
  { id: 'saved', label: 'Saved ideas' },
  { id: 'guide', label: 'Guide' },
  { id: 'profile', label: 'Profile' },
];

export const PLANNER_TABS: { id: MainTabId; label: string }[] = [
  { id: 'home', label: 'Home' },
  { id: 'explore', label: 'Explore' },
  { id: 'plan', label: 'My Plan' },
  { id: 'guide', label: 'Guide' },
  { id: 'profile', label: 'Profile' },
];

/** Backward-compatible alias for the Planner tab set. */
export const MAIN_TABS = PLANNER_TABS;

export const PROVINCES = [
  'Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo',
  'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape',
];

export const MOBILE_INTERESTS = [
  'Engineering & Technology', 'Medicine & Health', 'Law', 'Business & Finance',
  'IT & Computers', 'Teaching', 'Science', 'Arts & Design',
  'Media & Communication', 'Agriculture & Environment',
];

export interface GradeGuidance {
  stageLabel: string;
  headline: string;
  summary: string;
  focus: string[];
  provisionalMarks: boolean;
  suggestedExplore: 'careers' | 'courses' | 'tvet';
}

/** Grade changes guidance emphasis only — it never locks any section or feature. */
export function getGradeGuidance(grade: SchoolGrade): GradeGuidance {
  if (grade === '8' || grade === '9' || grade === '10') {
    return {
      stageLabel: grade === '8' || grade === '9' ? 'Grades 8–9 · Subject & career foundations' : 'Grade 10 · Subject & route foundations',
      headline: grade === '8' || grade === '9' ? 'Discover subjects, career fields and study routes' : 'Connect your current subjects to future study routes',
      summary: 'At your stage, focus on understanding career fields and how subject choices connect to university and TVET pathways. All marks, APS and planning tools remain open whenever you want to explore them.',
      focus: ['Explore career fields and what they involve', 'Check which school subjects support different qualifications', 'Learn the difference between university and TVET routes'],
      provisionalMarks: grade !== '10',
      suggestedExplore: 'careers',
    };
  }
  if (grade === '11') {
    return {
      stageLabel: 'Grade 11 · Career & subject planning',
      headline: 'Build career options and test provisional marks',
      summary: 'Research careers, compare subject requirements and try provisional APS and national NSC estimates. Grade 11 marks are provisional and are not a final NSC result.',
      focus: ['Research careers and qualification requirements', 'Use provisional marks to identify subject gaps early', 'Start a draft shortlist and check official sources'],
      provisionalMarks: true,
      suggestedExplore: 'courses',
    };
  }
  if (grade === 'matriculated') {
    return {
      stageLabel: 'Matriculant · Post-school planning',
      headline: 'Compare qualifications and plan your next application',
      summary: 'Use your final marks for server-verified institutional APS checks, compare university and TVET qualifications side by side, and track application preparation.',
      focus: ['Run verified institutional APS checks with your NSC marks', 'Compare university and TVET entry routes', 'Track application stages and confirm dates on official portals'],
      provisionalMarks: false,
      suggestedExplore: 'courses',
    };
  }
  return {
    stageLabel: 'Grade 12 · Marks, APS & applications',
    headline: 'Turn your marks into a verified application plan',
    summary: 'Prioritise your marks profile, server-verified institutional APS, course requirements and a realistic shortlist. Meeting a published minimum never guarantees admission.',
    focus: ['Enter your current marks privately on this device', 'Check institutional APS and national NSC patterns separately', 'Save and compare up to four qualifications and track applications'],
    provisionalMarks: false,
    suggestedExplore: 'courses',
  };
}

/** The seven personal application-tracking stages. Personal tracking only — never auto-submits. */
export const APPLICATION_STAGES = [
  { id: 'interested', label: 'Interested' },
  { id: 'researching', label: 'Researching requirements' },
  { id: 'preparing-documents', label: 'Preparing documents' },
  { id: 'ready-to-apply', label: 'Ready to apply' },
  { id: 'submitted', label: 'Application submitted' },
  { id: 'waiting', label: 'Waiting for a response' },
  { id: 'outcome-received', label: 'Outcome received' },
] as const;

export type ApplicationStageId = (typeof APPLICATION_STAGES)[number]['id'];

export function isApplicationStage(value: unknown): value is ApplicationStageId {
  return typeof value === 'string' && APPLICATION_STAGES.some((stage) => stage.id === value);
}

export function applicationStageLabel(id: unknown): string {
  return APPLICATION_STAGES.find((stage) => stage.id === id)?.label ?? 'Interested';
}

export type SavedOptionKind = 'university' | 'course' | 'tvet' | 'career' | 'tvet-college';

export interface SavedOption {
  id: string;
  kind: SavedOptionKind;
  title: string;
  subtitle: string;
  institution?: string;
  uniId?: string;
  url: string;
  minAps?: number;
  scoreType?: string;
  thresholdDescription?: string;
  listingStatus?: string;
  intakeStatus?: string;
  sourceYear?: number;
  campus?: string;
  durationLabel?: string;
  faculty?: string;
  qualificationType?: string;
  entryRequirements?: string;
  requirementsSummary?: string;
  admissionReview?: string;
  alternatives?: string;
  pathwayLabel?: string;
  statusNote?: string;
  deadline?: string;
  stage: ApplicationStageId;
  personalDeadline?: string;
}

export interface PersonalEvent {
  id: string;
  title: string;
  date: string;
  note?: string;
}

export function toggleSavedOption(list: SavedOption[], item: SavedOption): SavedOption[] {
  if (list.some((row) => row.id === item.id)) return list.filter((row) => row.id !== item.id);
  if (list.length >= 100) return list;
  return [...list, { ...item, stage: isApplicationStage(item.stage) ? item.stage : 'interested' }];
}

export function setSavedOptionStage(list: SavedOption[], id: string, stage: ApplicationStageId): SavedOption[] {
  const safeStage: ApplicationStageId = isApplicationStage(stage) ? stage : 'interested';
  return list.map((item) => (item.id === id ? { ...item, stage: safeStage } : item));
}

export function toggleCompareSelection(ids: string[], targetId: string, max = 4): { ids: string[]; notice?: string } {
  if (ids.includes(targetId)) return { ids: ids.filter((id) => id !== targetId) };
  if (ids.length >= max) return { ids, notice: `You can compare up to ${max} qualifications at a time. Remove one from comparison first.` };
  return { ids: [...ids, targetId] };
}

export interface DeadlineInfo {
  kind: 'personal' | 'published-date' | 'historical-unconfirmed' | 'past' | 'invalid';
  statusLabel: string;
}

const isIsoDate = (value: string) => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`));

/**
 * Never turns an old prospectus date or a past date into a current application deadline.
 * Even a future published date is labelled "published date — confirm on official site", never "open".
 */
export function classifyDeadline(dateStr: string | undefined, sourceYear: number | undefined, now = new Date()): DeadlineInfo {
  if (!dateStr || !isIsoDate(dateStr)) return { kind: 'invalid', statusLabel: 'No valid ISO date published' };
  const today = now.toISOString().slice(0, 10);
  const currentYear = now.getUTCFullYear();
  if (dateStr < today) return { kind: 'past', statusLabel: `Date ${dateStr} has passed — do not treat it as an open intake; confirm the next intake officially.` };
  if (typeof sourceYear === 'number' && sourceYear < currentYear) {
    return { kind: 'historical-unconfirmed', statusLabel: `Future calendar date from an older (${sourceYear}) source — unconfirmed for the current intake.` };
  }
  return { kind: 'published-date', statusLabel: `Published date${sourceYear ? ` (${sourceYear} source)` : ''} — confirm on the official application portal; this does not prove applications are open.` };
}

export interface MilestoneItem {
  id: string;
  title: string;
  date: string;
  origin: 'institutional' | 'personal';
  info: DeadlineInfo;
  sourceUrl?: string;
}

export function collectMilestones(saved: SavedOption[], events: PersonalEvent[], now = new Date()): { upcoming: MilestoneItem[]; review: MilestoneItem[] } {
  const upcoming: MilestoneItem[] = [];
  const review: MilestoneItem[] = [];
  for (const event of events) {
    const info = classifyDeadline(event.date, undefined, now);
    if (info.kind === 'invalid') continue;
    const item: MilestoneItem = {
      id: `event-${event.id}`, title: event.title, date: event.date, origin: 'personal',
      info: info.kind === 'past' ? { kind: 'past', statusLabel: 'Personal reminder date has passed.' } : { kind: 'personal', statusLabel: `Personal reminder${event.note ? ` — ${event.note}` : ''} (your own note, not an official institutional date).` },
    };
    (item.info.kind === 'past' ? review : upcoming).push(item);
  }
  for (const option of saved) {
    const dates: { date?: string; personal?: boolean }[] = [{ date: option.deadline }, { date: option.personalDeadline, personal: true }];
    for (const entry of dates) {
      if (!entry.date) continue;
      const info = entry.personal
        ? (classifyDeadline(entry.date, undefined, now).kind === 'past'
          ? { kind: 'past' as const, statusLabel: 'Your personal target date has passed.' }
          : { kind: 'personal' as const, statusLabel: 'Your personal application target date (not an official closing date).' })
        : classifyDeadline(entry.date, option.sourceYear, now);
      if (info.kind === 'invalid') continue;
      const item: MilestoneItem = {
        id: `${option.id}-${entry.personal ? 'personal' : 'pub'}`, title: option.title, date: entry.date,
        origin: entry.personal ? 'personal' : 'institutional', info, sourceUrl: option.url || undefined,
      };
      (info.kind === 'past' || info.kind === 'historical-unconfirmed' ? review : upcoming).push(item);
    }
  }
  const byDate = (a: MilestoneItem, b: MilestoneItem) => a.date.localeCompare(b.date);
  return { upcoming: upcoming.sort(byDate), review: review.sort(byDate) };
}

export interface ComparisonFieldRow {
  field: string;
  values: string[];
}

const MISSING = 'Not stated in BOKAMOSO — check official source';

/** Side-by-side comparison of up to four saved options across the eight published fields. */
export function buildComparisonMatrix(options: SavedOption[]): ComparisonFieldRow[] {
  const rows = options.slice(0, 4);
  const minOf = (item: SavedOption) =>
    item.thresholdDescription
      ? item.thresholdDescription
      : typeof item.minAps === 'number' && Number.isFinite(item.minAps) && item.minAps > 0 && item.scoreType !== 'not-calculated'
        ? `Published minimum APS reference ${item.minAps}`
        : item.kind === 'tvet' && item.entryRequirements
          ? item.entryRequirements
          : item.kind === 'career'
            ? 'Career profile — check linked qualification requirements'
            : 'No verified numeric APS floor stated — check selection rules';
  return [
    { field: 'Institution', values: rows.map((item) => item.institution || item.subtitle || MISSING) },
    { field: 'Qualification', values: rows.map((item) => `${item.title}${item.qualificationType || item.faculty ? ` (${item.qualificationType ?? item.faculty})` : ''}`) },
    { field: 'Admission score', values: rows.map(minOf) },
    { field: 'Subjects', values: rows.map((item) => item.requirementsSummary || item.entryRequirements || MISSING) },
    { field: 'Campus', values: rows.map((item) => item.campus || (item.kind === 'career' ? 'N/A — career profile' : MISSING)) },
    { field: 'Duration', values: rows.map((item) => item.durationLabel || (item.kind === 'career' ? 'N/A — career profile' : MISSING)) },
    {
      field: 'Application dates',
      values: rows.map((item) => {
        if (!item.deadline) return 'No verified current closing date loaded — check official portal';
        const info = classifyDeadline(item.deadline, item.sourceYear);
        return `${item.deadline} — ${info.statusLabel}`;
      }),
    },
    {
      field: 'Alternative route',
      values: rows.map((item) => item.alternatives || item.admissionReview || (item.pathwayLabel ? item.pathwayLabel : MISSING)),
    },
  ];
}

export interface CareerMatch {
  career: ApiCareer;
  score: number;
  reasons: string[];
}

/** Suggests careers from selected interests and school subjects and always explains why. */
export function matchCareersWithReasons(careers: ApiCareer[], profile: Pick<LearnerProfile, 'interests' | 'subjects'>, limit = 6): CareerMatch[] {
  const learnerSubjects = new Set(profile.subjects.map((row) => row.subject));
  const hasPreferences = profile.interests.length > 0 || profile.subjects.some((row) => row.mark !== '');
  const matches: CareerMatch[] = [];
  for (const career of careers) {
    const matchedInterests = (career.interests ?? []).filter((interest) => profile.interests.includes(interest));
    const matchedSubjects = (career.subjects ?? []).filter((key) => learnerSubjects.has(key));
    const score = matchedInterests.length * 3 + matchedSubjects.length * 2;
    const reasons: string[] = [];
    if (matchedInterests.length) reasons.push(`Matches your selected interest${matchedInterests.length > 1 ? 's' : ''}: ${matchedInterests.join(', ')}.`);
    if (matchedSubjects.length) reasons.push(`Connects to school subjects in your profile: ${matchedSubjects.map(subjectLabel).join(', ')}.`);
    if (score > 0) matches.push({ career, score, reasons });
  }
  matches.sort((a, b) => b.score - a.score || a.career.title.localeCompare(b.career.title));
  if (matches.length) return matches.slice(0, limit);
  return careers.slice(0, Math.min(limit, 4)).map((career) => ({
    career,
    score: 0,
    reasons: [hasPreferences
      ? 'A broad starter suggestion for exploration — connect to the server catalogue for fuller interest matching, and treat this as a research lead rather than a qualification outcome.'
      : 'Starter suggestion to explore — add your interests and subjects in Profile to personalise career matches.'],
  }));
}

export function requirementsToText(requirements: unknown): string {
  if (!Array.isArray(requirements) || !requirements.length) return '';
  return requirements.map((req) => {
    if (!req || typeof req !== 'object') return '';
    const row = req as Record<string, unknown>;
    if (typeof row.publishedThresholdText === 'string' && row.publishedThresholdText) return row.publishedThresholdText;
    const min = typeof row.min === 'number' ? row.min : undefined;
    const label = typeof row.label === 'string' ? row.label : '';
    const anyOf = Array.isArray(row.anyOf) ? row.anyOf.filter((x): x is string => typeof x === 'string').map(subjectLabel).join(' or ') : '';
    return `${label || anyOf || 'Subject'}${min !== undefined ? ` at least ${min}%` : ''}`.trim();
  }).filter(Boolean).join('; ');
}

/** Clearly labelled offline/Guide-unavailable fallback grounded in platform records, never invented formulas. */
export function buildOfflineGuideReply(
  message: string,
  context: { universities: ApiUniversity[]; profile: LearnerProfile; lastAps?: MobileApsView | null },
): { text: string; sources: { label: string; url: string }[] } {
  const q = message.toLowerCase();
  const sources: { label: string; url: string }[] = [];
  const pushSource = (label: string, url: string) => { if (!sources.some((s) => s.url === url)) sources.push({ label, url }); };
  const cao = { label: 'Central Applications Office (CAO) official portal', url: 'https://www.cao.ac.za/' };
  const dhet = { label: 'Department of Higher Education and Training (DHET)', url: 'https://www.dhet.gov.za/' };
  const dbe = { label: 'Department of Basic Education — National Senior Certificate', url: 'https://www.dbe.gov.za/' };
  const nsfas = { label: 'NSFAS official website', url: 'https://www.nsfas.org.za/' };

  const mentionedUni = context.universities.find((uni) =>
    new RegExp(`\\b${uni.short.toLowerCase().replace(/[^a-z0-9]/g, '')}\\b`).test(q) || q.includes(uni.name.toLowerCase()),
  );

  if (mentionedUni) {
    pushSource(`${mentionedUni.name} official website`, mentionedUni.website?.startsWith('https://') ? mentionedUni.website : 'https://www.dhet.gov.za/');
    pushSource(cao.label, cao.url);
    const methodLine = mentionedUni.method === 'pending'
      ? 'Its APS method is currently marked Not verified in BOKAMOSO, so the platform deliberately refuses to calculate a numeric APS.'
      : mentionedUni.scaleLabel
        ? `Its published scoring scale label in BOKAMOSO is "${mentionedUni.scaleLabel}"${typeof mentionedUni.max === 'number' && mentionedUni.max > 0 ? ` (maximum ${mentionedUni.max} on the stated scale)` : ''}.`
        : 'Open its official admissions page to confirm the exact current scale and faculty rules.';
    const matchingAps = context.lastAps && context.lastAps.uniId === mentionedUni.id ? context.lastAps : null;
    const apsLine = matchingAps
      ? matchingAps.numericScore !== null
        ? `Your last server-checked result for this university was ${matchingAps.numericScore} / ${matchingAps.max} (${matchingAps.statusLabel}).`
        : `Your last server check for this university did not produce a numeric score: ${matchingAps.statusLabel}.`
      : 'Run a fresh server-verified check in My Plan to get your exact subject points.';
    return {
      text: `${mentionedUni.name}: ${methodLine} ${apsLine} Institutional APS is separate from your national NSC qualification pattern, and programme-specific subject minimums, faculty formulas, tests or portfolios can still apply. BOKAMOSO never guarantees admission.`,
      sources,
    };
  }

  if (/nsc|bachelor|diploma|higher certificate|endorsement|loit|pass/.test(q)) {
    pushSource(dbe.label, dbe.url);
    pushSource(dhet.label, dhet.url);
    return {
      text: 'National NSC qualification patterns (NSC pass, Higher Certificate, Diploma and Bachelor’s access) are national DBE/DHET patterns and are NOT the same as a university APS. The national estimator needs your explicit seven-subject package and an explicit language of learning and teaching (LOIT) — English is never assumed. University APS scores, by contrast, are institution-specific and can count different subjects or scales. Check My Plan for both calculators side by side, and remember that meeting a pattern never guarantees admission.',
      sources,
    };
  }

  if (/tvet|college|nc\(v\)|nated|report 191|artisan|trade/.test(q)) {
    pushSource(dhet.label, dhet.url);
    pushSource('DHET TVET colleges portal', 'https://www.dhet.gov.za/Programmes/Pages/TVETColleges.aspx');
    return {
      text: 'TVET colleges offer NC(V), NATED / Report 191 (some subjects and programmes are being phased in or out — always check current DHET status), occupational qualifications and artisan routes. In BOKAMOSO Explore → TVET, you can filter by province and source-listing status. A programme appearing in a catalogue never proves that its intake is open or offered at every campus: check the listing status, intake status and the college’s official page or campus office directly.',
      sources,
    };
  }

  const converted = learnerForAps(context.profile);
  const marksNote = 'error' in converted
    ? `Your marks form currently has an issue: ${converted.error}`
    : context.lastAps
      ? `Your latest institutional check (${context.lastAps.university}) status is: ${context.lastAps.statusLabel}${context.lastAps.numericScore !== null ? ` — ${context.lastAps.numericScore}/${context.lastAps.max}` : ''}.`
      : 'No institutional APS has been checked in this session yet. Choose a target university and enter your marks in My Plan, then run the server-verified check.';

  pushSource(cao.label, cao.url);
  pushSource(nsfas.label, nsfas.url);
  pushSource(dhet.label, dhet.url);
  return {
    text: `Here is guidance from BOKAMOSO’s verified platform records (live AI is not required for this explanation). ${marksNote} A useful next step is: 1) Explore Careers or Courses/TVET in the Explore tab, 2) save options to your shortlist, 3) check the exact programme page and subject minimums on the institution’s official website, and 4) track your application stages in My Plan. For university applications in KwaZulu-Natal or participating institutions check CAO rules on the official portal; for funding, use only the official NSFAS site. Meeting minimums never guarantees admission.`,
    sources,
  };
}
