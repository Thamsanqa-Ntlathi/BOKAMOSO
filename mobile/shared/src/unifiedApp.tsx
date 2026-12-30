import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BackHandler, KeyboardAvoidingView, Linking, Platform, Pressable, SafeAreaView,
  ScrollView, StyleSheet, Text, TextInput, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import type { ApiCareer, ApiUniversity, LearnerProfile, MobileApsView, SchoolGrade } from './core';
import {
  EMPTY_PROFILE, EXPLORER_TABS, PLANNER_TABS, MOBILE_INTERESTS, PROVINCES, SCHOOL_GRADES, SUBJECT_OPTIONS,
  UNIVERSITY_FALLBACK, APPLICATION_STAGES,
  applicationStageLabel, buildComparisonMatrix, buildNscProjection, buildOfflineGuideReply,
  cachedPublicGet, classifyDeadline, collectMilestones, computeMobileAps,
  fetchJsonWithTimeout, getGradeGuidance, isApplicationStage, learnerForAps,
  mapServerApsResponse, mapServerGuideResponse, matchCareersWithReasons, profileFingerprint,
  requirementsToText, setSavedOptionStage, subjectLabel, toggleCompareSelection,
  toggleSavedOption, validateMarkText, validateMobileLearner,
} from './core';
import type { ApplicationStageId, MainTabId, PersonalEvent, SavedOption, SavedOptionKind } from './core';

const PROFILE_KEY = 'bokamoso.private.learner-profile.v1';
const SAVED_OPTIONS_KEY = 'bokamoso.private.saved-options.v2';
const LEGACY_SAVED_KEY = 'bokamoso.private.saved-items.v1';
const EVENTS_KEY = 'bokamoso.private.events.v1';
const ACTIVITY_KEY = 'bokamoso.private.activity.v1';
const PUBLIC_CACHE_PREFIX = 'bokamoso.public-cache.v1.';
const LAST_APS_RAW_KEY = 'bokamoso.public-cache.last-aps-raw.v1';
const CAO_LINK = 'https://www.cao.ac.za/';
const NSFAS_LINK = 'https://www.nsfas.org.za/';

type ExploreSection = 'universities' | 'courses' | 'tvet-colleges' | 'tvet' | 'careers' | 'subjects';
type PlanSection = 'marks' | 'shortlist' | 'compare' | 'tracker' | 'dates';
type CatalogueItem = Record<string, unknown>;
interface ActivityEntry { id: string; label: string; at: string }
interface NavSnapshot { tab: MainTabId; exploreSection?: ExploreSection; planSection?: PlanSection }

const asString = (value: unknown): string | undefined => (typeof value === 'string' && value.trim() ? value : undefined);
const asNumber = (value: unknown): number | undefined => (typeof value === 'number' && Number.isFinite(value) ? value : undefined);
const httpsUrl = (value: unknown): string => (typeof value === 'string' && value.startsWith('https://') ? value : '');
const isEnvelope = (value: unknown): boolean => Boolean(value && typeof value === 'object' && Array.isArray((value as { data?: unknown }).data));
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value && typeof value === 'object');

const escapeHtml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

async function openExternal(url: string) {
  if (!url.startsWith('https://')) return;
  try { await Linking.openURL(url); } catch { /* device may not have a browser handler */ }
}

const itemTitle = (item: CatalogueItem) => String(item.name ?? item.title ?? item.programme ?? 'Unnamed record');

function savedFromRecord(kind: SavedOptionKind, item: CatalogueItem, index: number, universities: ApiUniversity[]): SavedOption {
  if (kind === 'university') {
    const id = String(item.id ?? `uni-${index}`);
    return {
      id: `uni:${id}`, kind: 'university', title: String(item.name ?? 'University'), institution: String(item.name ?? 'University'),
      subtitle: `University${item.province ? ` · ${String(item.province)}` : ''}`, url: httpsUrl(item.website),
      admissionReview: asString(item.methodNote), sourceYear: 2027, stage: 'interested',
    };
  }
  if (kind === 'tvet-college') {
    const name = String(item.name ?? 'TVET college');
    return {
      id: `tvet-college:${name}`, kind: 'tvet-college', title: name, institution: name,
      subtitle: `Public TVET college${item.province ? ` · ${String(item.province)}` : ''}`, url: httpsUrl(item.website),
      qualificationType: 'TVET college', stage: 'interested',
    };
  }
  if (kind === 'tvet') {
    const id = String(item.id ?? `tvet-${index}`);
    return {
      id: `tvet:${id}`, kind: 'tvet', title: String(item.programme ?? 'TVET programme'),
      institution: String(item.college ?? 'TVET college'), subtitle: [item.college, item.system, item.levelLabel].filter(Boolean).map(String).join(' · '),
      url: httpsUrl(item.sourceUrl), campus: asString(item.campus), durationLabel: asString(item.durationLabel),
      entryRequirements: asString(item.entryRequirements), listingStatus: asString(item.listingStatus),
      intakeStatus: asString(item.intakeStatus), sourceYear: asNumber(item.sourceYear), statusNote: asString(item.statusNote),
      stage: 'interested',
    };
  }
  if (kind === 'career') {
    const id = String(item.id ?? `career-${index}`);
    const sources = Array.isArray(item.sources) ? item.sources.filter(isRecord) : [];
    return {
      id: `career:${id}`, kind: 'career', title: String(item.title ?? 'Career'),
      institution: asString(item.category) ?? 'Career profile', subtitle: asString(item.category) ?? 'Career exploration profile',
      url: httpsUrl(sources[0]?.url), alternatives: asString(item.alternativeRoutes), stage: 'interested',
    };
  }
  const id = String(item.id ?? `course-${index}`);
  const uniId = String(item.uni ?? '');
  const uniName = universities.find((u) => u.id === uniId)?.name ?? asString(item.university) ?? uniId;
  const campuses = Array.isArray(item.campuses) ? item.campuses.map(String).join(', ') : undefined;
  const alternatives = Array.isArray(item.admissionAlternatives)
    ? item.admissionAlternatives.filter(isRecord).map((alt) => [asString(alt.label), asString(alt.description)].filter(Boolean).join(': ')).join(' | ')
    : '';
  return {
    id: `course:${id}`, kind: 'course', title: String(item.name ?? 'Programme'), institution: uniName || undefined, uniId,
    subtitle: [uniName, item.faculty].filter(Boolean).map(String).join(' · '),
    url: httpsUrl(item.programmeSourceUrl), minAps: asNumber(item.minAps), scoreType: asString(item.scoreType),
    thresholdDescription: asString(item.thresholdDescription), sourceYear: asNumber(item.sourceYear),
    campus: campuses, faculty: asString(item.faculty), requirementsSummary: requirementsToText(item.requirements),
    admissionReview: [asString(item.admissionReview), asString(item.note)].filter(Boolean).join(' '),
    alternatives: alternatives || (item.pathway === true ? 'Published pathway / alternative entry route — open the official source to confirm separate rules and APS range.' : undefined),
    deadline: asString(item.applicationDeadline), qualificationType: item.pathway === true ? 'Pathway / alternative route' : undefined,
    stage: 'interested',
  };
}

function sanitizeSavedList(value: unknown): SavedOption[] {
  if (!Array.isArray(value)) return [];
  return value.filter((row): row is SavedOption => isRecord(row) && typeof row.id === 'string' && typeof row.title === 'string')
    .slice(0, 100)
    .map((row) => ({ ...row, stage: isApplicationStage(row.stage) ? row.stage : 'interested' }));
}

export interface BokamosoMobileProps { apiUrl?: string; mode: 'explorer' | 'planner' }

export function BokamosoMobileApp({ apiUrl = '', mode }: BokamosoMobileProps) {
  const baseUrl = apiUrl.trim().replace(/\/$/, '');
  const isExplorer = mode === 'explorer';
  const visibleTabs = isExplorer ? EXPLORER_TABS : PLANNER_TABS;
  const startTab: MainTabId = isExplorer ? 'explore' : 'home';
  const [tab, setTab] = useState<MainTabId>(startTab);
  const [exploreSection, setExploreSection] = useState<ExploreSection>('careers');
  const [planSection, setPlanSection] = useState<PlanSection>('marks');
  const [navHistory, setNavHistory] = useState<NavSnapshot[]>([]);

  const [profile, setProfile] = useState<LearnerProfile>(() => validateMobileLearner(EMPTY_PROFILE));
  const [hydrated, setHydrated] = useState(false);
  const [savedOptions, setSavedOptions] = useState<SavedOption[]>([]);
  const [events, setEvents] = useState<PersonalEvent[]>([]);
  const [activity, setActivity] = useState<ActivityEntry[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [storageWarning, setStorageWarning] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<'none' | 'profile'>('none');

  const [subjectFilter, setSubjectFilter] = useState('');
  const [pickedSubject, setPickedSubject] = useState('english-fal');
  const [markInput, setMarkInput] = useState('');
  const [uniFilter, setUniFilter] = useState('');

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [province, setProvince] = useState('');
  const [courseUniFilter, setCourseUniFilter] = useState('');
  const [tvetStatus, setTvetStatus] = useState<'non-discovery' | 'officially-listed' | 'historical-listing' | 'discovery-lead'>('non-discovery');
  const [records, setRecords] = useState<CatalogueItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [listStatus, setListStatus] = useState('');
  const [listLoading, setListLoading] = useState(false);
  const [remoteUnis, setRemoteUnis] = useState<ApiUniversity[]>([]);
  const [serverReachable, setServerReachable] = useState<boolean | null>(null);

  const [loit, setLoit] = useState('');
  const [nscPackage, setNscPackage] = useState<string[]>([]);
  const [apsView, setApsView] = useState<MobileApsView | null>(null);
  const [apsNote, setApsNote] = useState('');
  const [apsBusy, setApsBusy] = useState(false);
  const [targetCourseContext, setTargetCourseContext] = useState<SavedOption | null>(null);
  const [includeMarksInPdf, setIncludeMarksInPdf] = useState(false);
  const [eventTitle, setEventTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const lastMarkedFingerprint = useRef('');

  const logActivity = useCallback((label: string) => {
    setActivity((prev) => [{ id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, label, at: new Date().toISOString() }, ...prev].slice(0, 20));
  }, []);

  // Hydrate private profile, planner items, reminders and non-sensitive recent activity from device storage.
  useEffect(() => {
    (async () => {
      try {
        const rawProfile = await SecureStore.getItemAsync(PROFILE_KEY);
        if (rawProfile) setProfile(validateMobileLearner(JSON.parse(rawProfile)));
        const rawSaved = await SecureStore.getItemAsync(SAVED_OPTIONS_KEY);
        if (rawSaved) {
          setSavedOptions(sanitizeSavedList(JSON.parse(rawSaved)));
        } else {
          const legacy = await SecureStore.getItemAsync(LEGACY_SAVED_KEY);
          if (legacy) {
            const parsed = JSON.parse(legacy) as unknown;
            if (Array.isArray(parsed)) {
              setSavedOptions(sanitizeSavedList(parsed.map((row, idx) => ({
                ...savedFromRecord('course', isRecord(row) ? row : {}, idx, []),
                id: isRecord(row) && typeof row.id === 'string' ? `legacy:${row.id}` : `legacy:${idx}`,
                title: isRecord(row) && typeof row.title === 'string' ? row.title : 'Saved option',
                subtitle: isRecord(row) && typeof row.subtitle === 'string' ? row.subtitle : '',
                url: isRecord(row) && typeof row.url === 'string' ? row.url : '',
                kind: 'course' as const,
              }))));
            }
          }
        }
        const rawEvents = await SecureStore.getItemAsync(EVENTS_KEY);
        if (rawEvents) {
          const parsed = JSON.parse(rawEvents) as unknown;
          if (Array.isArray(parsed)) setEvents(parsed.filter((e): e is PersonalEvent => isRecord(e) && typeof e.id === 'string' && typeof e.title === 'string' && typeof e.date === 'string'));
        }
        const rawActivity = await SecureStore.getItemAsync(ACTIVITY_KEY);
        if (rawActivity) {
          const parsed = JSON.parse(rawActivity) as unknown;
          if (Array.isArray(parsed)) setActivity(parsed.filter((e): e is ActivityEntry => isRecord(e) && typeof e.label === 'string' && typeof e.at === 'string').slice(0, 20));
        }
      } catch {
        setStorageWarning(true);
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (hydrated) SecureStore.setItemAsync(PROFILE_KEY, JSON.stringify(profile)).catch(() => setStorageWarning(true));
  }, [profile, hydrated]);
  useEffect(() => {
    if (hydrated) SecureStore.setItemAsync(SAVED_OPTIONS_KEY, JSON.stringify(savedOptions)).catch(() => setStorageWarning(true));
  }, [savedOptions, hydrated]);
  useEffect(() => {
    if (hydrated) SecureStore.setItemAsync(EVENTS_KEY, JSON.stringify(events)).catch(() => setStorageWarning(true));
  }, [events, hydrated]);
  useEffect(() => {
    if (hydrated) SecureStore.setItemAsync(ACTIVITY_KEY, JSON.stringify(activity)).catch(() => setStorageWarning(true));
  }, [activity, hydrated]);

  // Server health check (never blocks offline use).
  useEffect(() => {
    if (!baseUrl) { setServerReachable(null); return; }
    let active = true;
    fetchJsonWithTimeout(fetch as unknown as Parameters<typeof fetchJsonWithTimeout>[0], `${baseUrl}/api/health`, { headers: { Accept: 'application/json' } }, 7000)
      .then(() => { if (active) setServerReachable(true); })
      .catch(() => { if (active) setServerReachable(false); });
    return () => { active = false; };
  }, [baseUrl, listStatus]);

  // Clear debounced search on navigation only through explicit user filters.
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  const loadUniversities = useCallback(() => {
    if (!baseUrl) return Promise.resolve();
    return cachedPublicGet<{ data: ApiUniversity[] }>({
      fetchImpl: fetch as unknown as Parameters<typeof cachedPublicGet>[0]['fetchImpl'],
      cache: AsyncStorage, key: `${PUBLIC_CACHE_PREFIX}universities`, url: `${baseUrl}/api/v1/universities?limit=50`, validate: isEnvelope,
    }).then(({ data }) => { if (Array.isArray(data.data)) setRemoteUnis(data.data); }).catch(() => undefined);
  }, [baseUrl]);

  useEffect(() => { void loadUniversities(); }, [loadUniversities]);

  const activeResource: string | null = tab === 'explore'
    ? exploreSection === 'universities' ? 'universities'
      : exploreSection === 'courses' ? 'programmes'
        : exploreSection === 'tvet-colleges' ? 'tvet-colleges'
          : exploreSection === 'tvet' ? 'tvet'
            : exploreSection === 'careers' ? 'careers' : null
    : null;

  useEffect(() => {
    if (tab !== 'explore' || !activeResource) return;
    if (activeResource === 'universities' && !baseUrl) {
      setRecords(UNIVERSITY_FALLBACK.map((u) => ({ ...u })));
      setTotalRecords(UNIVERSITY_FALLBACK.length);
      setListStatus('Offline bundled directory: 26 public university names. Connect to the BOKAMOSO server to refresh provinces, scoring scales and official links.');
      return;
    }
    if (!baseUrl) {
      setRecords([]);
      setTotalRecords(0);
      setListStatus('Server URL is not configured in this build. Set EXPO_PUBLIC_API_URL to your deployed BOKAMOSO API. Bundled university names and local planning remain available.');
      return;
    }
    let active = true;
    const params = new URLSearchParams({ limit: activeResource === 'universities' || activeResource === 'tvet-colleges' ? '100' : '60', page: '1' });
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (activeResource === 'programmes') {
      if (courseUniFilter) params.set('uni', courseUniFilter);
      if (province) params.set('province', province);
    }
    if (activeResource === 'tvet') {
      params.set('status', tvetStatus);
      if (province) params.set('province', province);
    }
    if (activeResource === 'tvet-colleges' && province) params.set('province', province);
    setListLoading(true);
    setListStatus('Loading verified public snapshot…');
    cachedPublicGet<{ data: CatalogueItem[]; total?: number }>({
      fetchImpl: fetch as unknown as Parameters<typeof cachedPublicGet>[0]['fetchImpl'],
      cache: AsyncStorage, key: `${PUBLIC_CACHE_PREFIX}${activeResource}?${params.toString()}`,
      url: `${baseUrl}/api/v1/${activeResource}?${params.toString()}`, validate: isEnvelope, timeoutMs: 9000,
    }).then(({ data, fromCache, warning }) => {
      if (!active) return;
      const rows = Array.isArray(data.data) ? data.data : [];
      setRecords(rows);
      setTotalRecords(typeof data.total === 'number' ? data.total : rows.length);
      setListStatus(warning ?? `${fromCache ? 'Cached' : 'Live'} verified snapshot · ${typeof data.total === 'number' ? data.total : rows.length} matching record(s). Showing up to ${params.get('limit')} — narrow your search for specific options.`);
    }).catch((error: unknown) => {
      if (!active) return;
      setRecords([]);
      setTotalRecords(0);
      setListStatus(`${error instanceof Error ? error.message : 'List unavailable'} Nothing has been invented to fill the list.`);
    }).finally(() => { if (active) setListLoading(false); });
    return () => { active = false; };
  }, [tab, exploreSection, activeResource, baseUrl, debouncedQuery, province, tvetStatus, courseUniFilter]);

  const universities = useMemo<ApiUniversity[]>(() => {
    const merged = new Map<string, ApiUniversity>();
    for (const uni of UNIVERSITY_FALLBACK) merged.set(uni.id, uni);
    for (const uni of remoteUnis) if (uni && uni.id) merged.set(uni.id, { ...merged.get(uni.id), ...uni });
    return [...merged.values()];
  }, [remoteUnis]);

  // Hardware back unwinds in-app links, then returns to this app's first tab.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (navHistory.length) {
        const previous = navHistory[navHistory.length - 1];
        setNavHistory((h) => h.slice(0, -1));
        setTab(visibleTabs.some((item) => item.id === previous.tab) ? previous.tab : startTab);
        if (previous.exploreSection) setExploreSection(previous.exploreSection);
        if (previous.planSection) setPlanSection(previous.planSection);
        return true;
      }
      if (tab !== startTab) { setTab(startTab); return true; }
      return false;
    });
    return () => sub.remove();
  }, [navHistory, tab, startTab, visibleTabs]);

  const navigate = (nextTab: MainTabId, options?: { explore?: ExploreSection; plan?: PlanSection; query?: string; remember?: boolean }) => {
    const targetTab = visibleTabs.some((item) => item.id === nextTab) ? nextTab : startTab;
    if (options?.remember !== false && (targetTab !== tab || options?.explore || options?.plan)) {
      setNavHistory((h) => [...h.slice(-9), { tab, exploreSection, planSection }]);
    }
    setTab(targetTab);
    if (options?.explore) setExploreSection(options.explore);
    if (options?.plan && !isExplorer) setPlanSection(options.plan);
    if (options && 'query' in options) setQuery(options.query ?? '');
  };

  const gradeGuidance = getGradeGuidance(profile.grade);
  const targetUni = universities.find((uni) => uni.id === profile.targetUniversity);
  const localProjection = useMemo(() => computeMobileAps(profile.subjects), [profile.subjects]);
  const markedSubjects = useMemo(() => profile.subjects.filter((row) => row.mark !== '' && validateMarkText(row.mark).valid), [profile.subjects]);
  const languageChoices = useMemo(() => markedSubjects.filter((row) => row.subject.endsWith('-hl') || row.subject.endsWith('-fal')).map((row) => row.subject), [markedSubjects]);
  const nscProjection = useMemo(() => buildNscProjection(profile.subjects, loit, nscPackage), [profile.subjects, loit, nscPackage]);
  const candidateSubjects = useMemo(() => {
    const needle = subjectFilter.trim().toLowerCase();
    return SUBJECT_OPTIONS.filter((item) => !needle || item.label.toLowerCase().includes(needle) || item.key.includes(needle)).slice(0, 12);
  }, [subjectFilter]);

  const upsertSubject = () => {
    if (!markInput.trim()) { setStatusMessage('Enter a mark from 0 to 100 before adding the subject. Do not enter guesses for unwritten subjects.'); return; }
    const check = validateMarkText(markInput);
    if (!check.valid || check.mark === undefined) { setStatusMessage(`${subjectLabel(pickedSubject)}: ${check.error ?? 'Invalid mark'}`); return; }
    if (!pickedSubject) { setStatusMessage('Choose a CAPS subject first.'); return; }
    setProfile((prev) => ({ ...prev, subjects: [...prev.subjects.filter((row) => row.subject !== pickedSubject), { subject: pickedSubject, mark: markInput.trim() }] }));
    setMarkInput('');
    setStatusMessage(`${subjectLabel(pickedSubject)} (${markInput.trim()}%) saved privately on this device.`);
    logActivity('Updated private marks profile');
  };

  const clearMarksOnly = () => {
    setProfile((prev) => ({ ...prev, subjects: EMPTY_PROFILE.subjects.map((row) => ({ ...row })) }));
    setApsView(null);
    setNscPackage([]);
    setLoit('');
    setStatusMessage('Subject marks cleared. Your interests, grade, shortlist and reminders were kept.');
    logActivity('Cleared private subject marks');
  };

  const requestServerAps = async () => {
    if (!profile.targetUniversity) { setApsNote('Choose a target university below before requesting an institutional APS.'); return; }
    const converted = learnerForAps(profile);
    if ('error' in converted) { setApsNote(converted.error); setApsView(null); return; }
    if (!converted.subjects.length) { setApsNote('Enter at least one subject mark before requesting an APS. Nothing has been guessed.'); setApsView(null); return; }
    setApsBusy(true);
    setApsNote('');
    try {
      if (!baseUrl) throw new Error('No BOKAMOSO server URL is configured in this app build.');
      const raw = await fetchJsonWithTimeout(fetch as unknown as Parameters<typeof fetchJsonWithTimeout>[0], `${baseUrl}/api/v1/aps`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ uniId: profile.targetUniversity, profile: { grade: profile.grade, subjects: converted.subjects } }),
      }, 12000) as Record<string, unknown>;
      const mapped = mapServerApsResponse(profile.targetUniversity, raw);
      setApsView(mapped);
      lastMarkedFingerprint.current = profileFingerprint(profile);
      try { await AsyncStorage.setItem(LAST_APS_RAW_KEY, JSON.stringify({ fingerprint: profileFingerprint(profile), uniId: profile.targetUniversity, payload: raw })); } catch { /* cache optional */ }
      logActivity(`Checked institutional APS for ${targetUni?.short ?? profile.targetUniversity}`);
    } catch (error) {
      setApsView(null);
      try {
        const cachedRaw = await AsyncStorage.getItem(LAST_APS_RAW_KEY);
        const cached = cachedRaw ? JSON.parse(cachedRaw) as { fingerprint: string; uniId: string; payload: unknown } : null;
        if (cached && cached.uniId === profile.targetUniversity && cached.fingerprint === profileFingerprint(profile)) {
          const view = mapServerApsResponse(profile.targetUniversity, cached.payload);
          setApsView(view);
          setApsNote(`Offline cached result: last server-verified outcome for this exact subject set and institution (${error instanceof Error ? error.message : 'network error'}). Confirm currency online.`);
          return;
        }
      } catch { /* fall through */ }
      setApsNote(`${error instanceof Error ? error.message : 'Network unavailable'} No fresh institutional APS was invented offline or for changed marks.`);
    } finally {
      setApsBusy(false);
    }
  };

  const toggleSave = (item: SavedOption) => {
    const exists = savedOptions.some((row) => row.id === item.id);
    setSavedOptions((prev) => toggleSavedOption(prev, item));
    if (!exists) { setStatusMessage(`Saved "${item.title}" to My Plan on this device.`); logActivity(`Saved ${item.kind} option to shortlist`); }
    else { setCompareIds((prev) => prev.filter((id) => id !== item.id)); setStatusMessage(`Removed "${item.title}" from your shortlist.`); }
  };

  const toggleCompare = (id: string) => {
    const result = toggleCompareSelection(compareIds, id, 4);
    setCompareIds(result.ids);
    if (result.notice) setStatusMessage(result.notice);
  };

  const changeStage = (id: string, stage: ApplicationStageId) => {
    setSavedOptions((prev) => setSavedOptionStage(prev, id, stage));
    logActivity('Updated personal application tracker');
  };

  const addPersonalEvent = () => {
    const title = eventTitle.trim();
    const date = eventDate.trim();
    if (title.length < 2) { setStatusMessage('Give your reminder a short title (for example, "Prepare certified ID copy").'); return; }
    if (classifyDeadline(date, undefined).kind === 'invalid') { setStatusMessage('Enter a real calendar date in YYYY-MM-DD format (for example 2027-05-15).'); return; }
    setEvents((prev) => [...prev, { id: `${Date.now()}`, title, date }]);
    setEventTitle(''); setEventDate('');
    setStatusMessage('Personal reminder added. It is labelled as your own note, not an official institutional deadline.');
    logActivity('Added a personal deadline reminder');
  };

  const openCourseForAps = (item: SavedOption) => {
    if (item.uniId) setProfile((prev) => ({ ...prev, targetUniversity: item.uniId ?? prev.targetUniversity }));
    setTargetCourseContext(item);
    navigate('plan', { plan: 'marks' });
    setStatusMessage('Course selected for APS review. Run the server-verified check and compare against the published threshold shown below.');
  };

  const deleteAllPrivateData = async () => {
    if (confirmDelete !== 'profile') { setConfirmDelete('profile'); return; }
    try {
      for (const key of [PROFILE_KEY, SAVED_OPTIONS_KEY, LEGACY_SAVED_KEY, EVENTS_KEY, ACTIVITY_KEY]) await SecureStore.deleteItemAsync(key);
      setProfile(validateMobileLearner(EMPTY_PROFILE));
      setSavedOptions([]); setEvents([]); setActivity([]); setCompareIds([]); setApsView(null);
      setNscPackage([]); setLoit(''); setTargetCourseContext(null); setConfirmDelete('none');
      setStatusMessage('All private profile marks, shortlists, reminders and local activity were deleted from this device.');
    } catch {
      setStatusMessage('Some private data could not be deleted. Clear the app storage from Android/iOS settings if needed.');
    }
  };

  const exportPdf = async () => {
    try {
      const compared = buildComparisonMatrix(savedOptions.filter((item) => compareIds.includes(item.id)));
      const milestones = collectMilestones(savedOptions, events);
      const apsSummary = apsView
        ? `<h2>Latest institutional APS result</h2><p><strong>${escapeHtml(apsView.university)}</strong> — ${escapeHtml(apsView.statusLabel)}: ${escapeHtml(apsView.totalDisplay)}${apsView.numericScore !== null ? ` / ${escapeHtml(apsView.max)}` : ''} (${escapeHtml(apsView.methodName)}${apsView.snapshotVersion ? `, snapshot ${escapeHtml(apsView.snapshotVersion)}` : ''}).</p>`
        : '<p>No complete institutional APS result is attached to this report.</p>';
      const html = `<html><body style="font-family:sans-serif;padding:24px">
        <h1>BOKAMOSO personal planning summary</h1>
        <p>Generated ${escapeHtml(new Date().toLocaleString())}. Personal planning report only — never an admission offer or an official APS statement.</p>
        ${includeMarksInPdf ? `<h2>Entered subjects (included at learner request)</h2><ul>${profile.subjects.filter((r) => r.mark !== '').map((row) => `<li>${escapeHtml(subjectLabel(row.subject))}: ${escapeHtml(row.mark)}%</li>`).join('')}</ul>` : '<p>Individual school marks omitted by default for privacy.</p>'}
        ${apsSummary}
        <h2>Saved qualifications, institutions and careers (${savedOptions.length})</h2>
        <ul>${savedOptions.map((item) => `<li><strong>${escapeHtml(item.title)}</strong> — ${escapeHtml(item.subtitle)}<br/>Progress: ${escapeHtml(applicationStageLabel(item.stage))}${item.url ? ` · Source: ${escapeHtml(item.url)}` : ''}</li>`).join('')}</ul>
        ${compared.length ? `<h2>Selected comparison</h2>${compared.map((row) => `<p><strong>${escapeHtml(row.field)}:</strong> ${row.values.map(escapeHtml).join(' | ')}</p>`).join('')}` : ''}
        <h2>Important dates</h2>
        <ul>${[...milestones.upcoming, ...milestones.review].map((m) => `<li>${escapeHtml(m.date)} — ${escapeHtml(m.title)} (${escapeHtml(m.origin === 'personal' ? 'personal reminder' : 'published source')}: ${escapeHtml(m.info.statusLabel)})</li>`).join('')}</ul>
      </body></html>`;
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Export BOKAMOSO summary' });
      else setStatusMessage(`PDF saved on this device: ${uri}`);
    } catch {
      setStatusMessage('PDF export is unavailable on this device right now.');
    }
  };

  const toggleInterest = (interest: string) => {
    setProfile((prev) => ({ ...prev, interests: prev.interests.includes(interest) ? prev.interests.filter((i) => i !== interest) : [...prev.interests, interest] }));
  };

  const intakeLabel = (status?: string) => status === 'open' ? 'Source states open — confirm closing date' : status === 'closed' ? 'Source states closed' : 'Intake not confirmed';

  const renderMarksAndAps = () => (
    <View>
      <View style={styles.card}>
        <Text style={styles.h2}>1. Private subject & mark profile</Text>
        <Text style={styles.muted}>Stored in device SecureStore. Genuine 0% and 100% marks are accepted; values below 0 or above 100 are rejected. Marks never go to the Guide unless you consent per request.</Text>
        {profile.subjects.map((row) => (
          <View key={row.subject} style={styles.subjectRow}>
            <Text style={[styles.body, { flex: 1 }]}>{subjectLabel(row.subject)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.badge}>{row.mark === '' ? 'No mark' : `${row.mark}%`}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove ${subjectLabel(row.subject)}`} onPress={() => setProfile((prev) => ({ ...prev, subjects: prev.subjects.filter((item) => item.subject !== row.subject) }))} style={styles.smallButton}>
                <Text style={styles.link}>Remove</Text>
              </Pressable>
            </View>
          </View>
        ))}
        <Text style={[styles.label, { marginTop: 12 }]}>Find a CAPS subject to add or update</Text>
        <TextInput accessibilityLabel="Filter CAPS subjects" style={styles.input} placeholder="e.g. Physical Sciences" value={subjectFilter} onChangeText={setSubjectFilter} />
        <View style={styles.chipRow}>
          {candidateSubjects.map((item) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: pickedSubject === item.key }} key={item.key} onPress={() => setPickedSubject(item.key)} style={[styles.chip, pickedSubject === item.key && styles.chipActive]}>
              <Text style={pickedSubject === item.key ? styles.chipTextActive : styles.chipText}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.inlineInputs}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Selected: {subjectLabel(pickedSubject)}</Text>
            <TextInput accessibilityLabel={`Mark for ${subjectLabel(pickedSubject)}`} style={styles.input} placeholder="Mark 0–100" keyboardType="decimal-pad" value={markInput} onChangeText={setMarkInput} />
          </View>
          <Pressable accessibilityRole="button" style={[styles.primaryButton, { minWidth: 118 }]} onPress={upsertSubject}>
            <Text style={styles.primaryButtonText}>Add / update</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h2}>2. University APS calculator (server-verified)</Text>
        {targetCourseContext ? (
          <View style={styles.resultBox}>
            <Text style={styles.label}>Checking against qualification:</Text>
            <Text style={styles.body}>{targetCourseContext.title} · {targetCourseContext.institution}</Text>
            <Text style={styles.muted}>Published threshold: {targetCourseContext.thresholdDescription || (targetCourseContext.minAps ? `APS reference ${targetCourseContext.minAps}` : 'No single numeric APS floor stated')}.</Text>
            {targetCourseContext.requirementsSummary ? <Text style={styles.muted}>Subject minimums: {targetCourseContext.requirementsSummary}</Text> : null}
            <Pressable onPress={() => setTargetCourseContext(null)} style={styles.smallButton}><Text style={styles.link}>Clear selected qualification</Text></Pressable>
          </View>
        ) : null}
        <TextInput accessibilityLabel="Filter target universities" style={styles.input} placeholder="Filter the 26 public universities…" value={uniFilter} onChangeText={setUniFilter} />
        <View style={styles.chipRow}>
          {universities.filter((uni) => `${uni.short} ${uni.name}`.toLowerCase().includes(uniFilter.toLowerCase())).map((uni) => (
            <Pressable accessibilityRole="button" accessibilityState={{ selected: profile.targetUniversity === uni.id }} key={uni.id} onPress={() => setProfile((prev) => ({ ...prev, targetUniversity: uni.id }))} style={[styles.chip, profile.targetUniversity === uni.id && styles.chipActive]}>
              <Text style={profile.targetUniversity === uni.id ? styles.chipTextActive : styles.chipText}>{uni.short}{uni.method === 'pending' ? ' · not verified' : ''}</Text>
            </Pressable>
          ))}
        </View>
        {targetUni ? (
          <Text style={styles.body}>
            Selected: {targetUni.name}.{'\n'}
            {targetUni.method === 'pending' ? 'Not verified in BOKAMOSO — no numeric APS will be produced.' : `Scale: ${targetUni.scaleLabel ?? 'institution-specific method'}${typeof targetUni.max === 'number' ? ` (max ${targetUni.max})` : ''}`}
          </Text>
        ) : <Text style={styles.muted}>Choose one target institution above. BOKAMOSO never applies one university’s formula to another.</Text>}
        <Pressable accessibilityRole="button" style={[styles.primaryButton, apsBusy && { opacity: 0.6 }]} disabled={apsBusy} onPress={requestServerAps}>
          <Text style={styles.primaryButtonText}>{apsBusy ? 'Checking shared server engine…' : 'Get verified institutional APS'}</Text>
        </Pressable>
        {apsNote ? <Text style={styles.warning}>{apsNote}</Text> : null}
        {apsView ? (
          <View style={styles.resultBox}>
            <Text style={styles.h3}>{apsView.university} · {apsView.statusLabel}</Text>
            <Text style={styles.metric}>{apsView.totalDisplay}{apsView.numericScore !== null ? ` / ${apsView.max}` : ''}</Text>
            <Text style={styles.muted}>Method / scale: {apsView.methodName}{apsView.snapshotVersion ? ` · Data snapshot ${apsView.snapshotVersion}` : ''}</Text>
            {apsView.counted.length ? (
              <View style={{ marginVertical: 6 }}>
                <Text style={styles.label}>Subjects counted and points awarded:</Text>
                {apsView.counted.map((row) => <Text key={row.subject} style={styles.body}>• {subjectLabel(row.subject)}: {row.mark}% → {row.points} points</Text>)}
              </View>
            ) : null}
            {apsView.warnings.slice(0, 6).map((note, index) => <Text key={index} style={styles.muted}>• {note}</Text>)}
            {targetCourseContext ? <Text style={styles.warning}>Qualification context: {targetCourseContext.title}. Meeting an APS number alone never satisfies subject minimums, tests, portfolios or selection capacity. Confirm on the official qualification source.</Text> : null}
            {(targetUni?.website || targetCourseContext?.url) ? <Pressable style={styles.outlineButton} onPress={() => void openExternal(targetCourseContext?.url || targetUni?.website || '')}><Text style={styles.secondaryButtonText}>Open official admissions source ↗</Text></Pressable> : null}
          </View>
        ) : null}
        <Text style={[styles.h3, { marginTop: 14 }]}>Local 7-point reference (not a university APS)</Text>
        <Text style={styles.metric}>{localProjection.total} / {localProjection.max}</Text>
        <Text style={styles.muted}>{localProjection.qualifyingSubjects} non-LO subject(s) marked · {localProjection.disclaimer}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.h2}>3. National NSC qualification pattern (separate from APS)</Text>
        <Text style={styles.muted}>Select the relevant seven subjects explicitly and name your language of learning and teaching (LOIT). English is never assumed. This checks national access patterns, not a university’s APS formula.</Text>
        {gradeGuidance.provisionalMarks ? <Text style={styles.warning}>Provisional: your Grade {profile.grade} profile marks are school results, not final NSC results certified by Umalusi.</Text> : null}
        <Text style={styles.label}>Marked subjects — tap to include or exclude ({nscPackage.length} of 7 selected)</Text>
        <View style={styles.chipRow}>
          {markedSubjects.map((row) => {
            const active = nscPackage.includes(row.subject);
            return (
              <Pressable key={row.subject} style={[styles.chip, active && styles.chipActive]} onPress={() => setNscPackage((prev) => active ? prev.filter((k) => k !== row.subject) : prev.length < 7 ? [...prev, row.subject] : prev)}>
                <Text style={active ? styles.chipTextActive : styles.chipText}>{subjectLabel(row.subject)} ({row.mark}%)</Text>
              </Pressable>
            );
          })}
          {!markedSubjects.length ? <Text style={styles.muted}>Add subject marks above before choosing your seven-subject package.</Text> : null}
        </View>
        <View style={styles.inlineButtons}>
          <Pressable style={styles.outlineButton} onPress={() => setNscPackage(markedSubjects.slice(0, 7).map((row) => row.subject))}><Text style={styles.secondaryButtonText}>Use first 7 marked</Text></Pressable>
          <Pressable style={styles.outlineButton} onPress={() => { setNscPackage([]); setLoit(''); }}><Text style={styles.secondaryButtonText}>Reset package</Text></Pressable>
        </View>
        <Text style={[styles.label, { marginTop: 8 }]}>Language of learning and teaching (LOIT)</Text>
        <View style={styles.chipRow}>
          {languageChoices.map((subject) => (
            <Pressable key={subject} onPress={() => setLoit(subject)} style={[styles.chip, loit === subject && styles.chipActive]}>
              <Text style={loit === subject ? styles.chipTextActive : styles.chipText}>{subjectLabel(subject)}</Text>
            </Pressable>
          ))}
          {!languageChoices.length ? <Text style={styles.muted}>Enter a Home Language or First Additional Language mark to choose LOIT.</Text> : null}
        </View>
        <View style={styles.resultBox}>
          <Text style={styles.h3}>{nscProjection.highestPattern}</Text>
          {nscProjection.notices.map((note, index) => <Text key={index} style={styles.muted}>• {note}</Text>)}
          {nscProjection.categories.map((cat) => <Text key={cat.id} style={styles.body}><Text style={{ fontWeight: '700' }}>{cat.label}:</Text> {cat.reason}</Text>)}
        </View>
      </View>
    </View>
  );

  const renderShortlistAndCompare = (mode: 'shortlist' | 'compare') => {
    const comparedItems = savedOptions.filter((item) => compareIds.includes(item.id));
    const matrix = buildComparisonMatrix(comparedItems);
    return (
      <View>
        {mode === 'shortlist' ? (
          <View style={styles.card}>
            <Text style={styles.h2}>{isExplorer ? 'Saved ideas' : 'My shortlist'} ({savedOptions.length})</Text>
            <Text style={styles.muted}>{isExplorer ? 'Save careers, universities and study routes to revisit while you explore. Marks and application planning live in the separate BOKAMOSO Planner app.' : 'Saved privately on this device. Your selected programmes, universities, TVET options and careers stay together in My Plan.'}</Text>
            {savedOptions.length === 0 ? <Text style={styles.body}>Nothing saved yet. Open Explore to save courses, universities, TVET options or careers.</Text> : null}
            {savedOptions.map((item) => (
              <View key={item.id} style={styles.subjectRow}>
                <Text style={styles.h3}>{item.title}</Text>
                <Text style={styles.muted}>{item.subtitle} · Stage: {applicationStageLabel(item.stage)}</Text>
                <View style={styles.inlineButtons}>
                  {!isExplorer ? <Pressable onPress={() => toggleCompare(item.id)} style={styles.outlineButton}><Text style={styles.link}>{compareIds.includes(item.id) ? 'Comparing ✓' : 'Compare'}</Text></Pressable> : null}
                  {!isExplorer && item.kind === 'course' ? <Pressable onPress={() => openCourseForAps(item)} style={styles.outlineButton}><Text style={styles.link}>Check APS</Text></Pressable> : null}
                  {item.url ? <Pressable onPress={() => void openExternal(item.url)} style={styles.outlineButton}><Text style={styles.link}>Source ↗</Text></Pressable> : null}
                  <Pressable onPress={() => toggleSave(item)} style={styles.outlineButton}><Text style={[styles.link, { color: '#b23b3b' }]}>Remove</Text></Pressable>
                </View>
              </View>
            ))}
            <Pressable style={styles.primaryButton} onPress={() => navigate('explore', { explore: 'courses' })}><Text style={styles.primaryButtonText}>Discover more options</Text></Pressable>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.h2}>Qualification comparison ({comparedItems.length} of 4 max)</Text>
            <Text style={styles.muted}>Tick up to four saved options below. Missing or unverified fields are labelled explicitly rather than guessed.</Text>
            <View style={styles.chipRow}>
              {savedOptions.map((item) => {
                const active = compareIds.includes(item.id);
                return <Pressable key={item.id} onPress={() => toggleCompare(item.id)} style={[styles.chip, active && styles.chipActive]}><Text style={active ? styles.chipTextActive : styles.chipText}>{item.title.slice(0, 38)}</Text></Pressable>;
              })}
            </View>
            {!comparedItems.length ? <Text style={styles.body}>Select saved options above to compare their published entry details.</Text> : null}
            {comparedItems.map((item, idx) => (
              <View key={item.id} style={styles.resultBox}>
                <Text style={styles.h3}>Option {idx + 1}: {item.title}</Text>
                {matrix.map((row) => (
                  <View key={row.field} style={{ marginBottom: 6 }}>
                    <Text style={styles.label}>{row.field}</Text>
                    <Text style={styles.body}>{row.values[idx]}</Text>
                  </View>
                ))}
              </View>
            ))}
          </View>
        )}
        <View style={styles.card}>
          <Text style={styles.h3}>{isExplorer ? 'Export saved ideas' : 'Private planning report'}</Text>
          {!isExplorer ? <Pressable accessibilityRole="switch" accessibilityState={{ checked: includeMarksInPdf }} onPress={() => setIncludeMarksInPdf((v) => !v)} style={styles.toggleRow}>
            <Text style={styles.body}>Include individual marks in PDF: {includeMarksInPdf ? 'Yes (opted in)' : 'No (default, private)'}</Text>
          </Pressable> : <Text style={styles.muted}>The Explorer report contains saved items only. Marks and APS results belong in BOKAMOSO Planner.</Text>}
          <Pressable style={styles.primaryButton} onPress={exportPdf}><Text style={styles.primaryButtonText}>{isExplorer ? 'Export ideas summary PDF' : 'Export planning summary PDF'}</Text></Pressable>
        </View>
      </View>
    );
  };

  const renderTracker = () => (
    <View>
      <View style={styles.card}>
        <Text style={styles.h2}>Application tracker</Text>
        <Text style={styles.muted}>Personal tracking tool only — BOKAMOSO never submits applications to institutions on your behalf. Progress is stored in SecureStore.</Text>
      </View>
      {savedOptions.filter((i) => i.kind !== 'career').length === 0 ? <View style={styles.card}><Text style={styles.body}>Save university courses, colleges or TVET options to track them here.</Text></View> : null}
      {savedOptions.filter((i) => i.kind !== 'career').map((item) => (
        <View key={item.id} style={styles.card}>
          <Text style={styles.h3}>{item.title}</Text>
          <Text style={styles.muted}>{item.institution ?? item.subtitle}</Text>
          <View style={styles.chipRow}>
            {APPLICATION_STAGES.map((stage) => {
              const active = item.stage === stage.id;
              return (
                <Pressable key={stage.id} accessibilityState={{ selected: active }} onPress={() => changeStage(item.id, stage.id)} style={[styles.chip, active && styles.chipActive]}>
                  <Text style={active ? styles.chipTextActive : styles.chipText}>{stage.label}</Text>
                </Pressable>
              );
            })}
          </View>
          {item.url ? <Pressable onPress={() => void openExternal(item.url)}><Text style={styles.link}>Open official application / programme page ↗</Text></Pressable> : null}
        </View>
      ))}
    </View>
  );

  const renderDates = () => {
    const { upcoming, review } = collectMilestones(savedOptions, events);
    const renderMilestone = (m: ReturnType<typeof collectMilestones>['upcoming'][number]) => (
      <View key={m.id} style={styles.subjectRow}>
        <Text style={styles.body}>{m.date} — {m.title}</Text>
        <Text style={m.info.kind === 'past' || m.info.kind === 'historical-unconfirmed' ? styles.warning : styles.muted}>{m.info.statusLabel}</Text>
        {m.sourceUrl ? <Pressable onPress={() => void openExternal(m.sourceUrl!)} style={styles.smallButton}><Text style={styles.link}>Check official source ↗</Text></Pressable> : null}
      </View>
    );
    return (
      <View>
        <View style={styles.card}>
          <Text style={styles.h2}>Deadline calendar & milestones</Text>
          <Text style={styles.muted}>Old prospectus dates and passed dates are separated under “Needs official review” and are never presented as current open deadlines.</Text>
          <Text style={styles.h3}>Upcoming dates</Text>
          {upcoming.length === 0 ? <Text style={styles.body}>No upcoming published or personal dates yet. Dates appear here only when present on a saved source record or added by you below.</Text> : upcoming.map(renderMilestone)}
        </View>
        <View style={styles.card}>
          <Text style={styles.h3}>Needs official review (past or older-source dates)</Text>
          {review.length === 0 ? <Text style={styles.muted}>Nothing flagged for review.</Text> : review.map(renderMilestone)}
        </View>
        <View style={styles.card}>
          <Text style={styles.h2}>Add a personal reminder</Text>
          <TextInput accessibilityLabel="Personal reminder title" style={styles.input} placeholder="Reminder title (e.g. Book campus tour)" value={eventTitle} onChangeText={setEventTitle} />
          <TextInput accessibilityLabel="Personal reminder date" style={styles.input} placeholder="YYYY-MM-DD" value={eventDate} onChangeText={setEventDate} autoCapitalize="none" />
          <Pressable style={styles.primaryButton} onPress={addPersonalEvent}><Text style={styles.primaryButtonText}>Save personal reminder</Text></Pressable>
          <View style={styles.inlineButtons}>
            <Pressable style={styles.outlineButton} onPress={() => void openExternal(CAO_LINK)}><Text style={styles.secondaryButtonText}>Official CAO portal ↗</Text></Pressable>
            <Pressable style={styles.outlineButton} onPress={() => void openExternal(NSFAS_LINK)}><Text style={styles.secondaryButtonText}>Official NSFAS site ↗</Text></Pressable>
          </View>
        </View>
      </View>
    );
  };

  const renderPlan = () => {
    const subTabs: { id: PlanSection; label: string }[] = [
      { id: 'marks', label: 'Marks & APS' }, { id: 'shortlist', label: `Saved (${savedOptions.length})` },
      { id: 'compare', label: 'Compare' }, { id: 'tracker', label: 'Tracker' }, { id: 'dates', label: 'Dates' },
    ];
    return (
      <View>
        <View style={styles.subNavRow}>
          {subTabs.map((sub) => (
            <Pressable key={sub.id} accessibilityRole="tab" accessibilityState={{ selected: planSection === sub.id }} onPress={() => setPlanSection(sub.id)} style={[styles.subChip, planSection === sub.id && styles.subChipActive]}>
              <Text style={planSection === sub.id ? styles.chipTextActive : styles.chipText}>{sub.label}</Text>
            </Pressable>
          ))}
        </View>
        {planSection === 'marks' ? renderMarksAndAps() : null}
        {planSection === 'shortlist' ? renderShortlistAndCompare('shortlist') : null}
        {planSection === 'compare' ? renderShortlistAndCompare('compare') : null}
        {planSection === 'tracker' ? renderTracker() : null}
        {planSection === 'dates' ? renderDates() : null}
      </View>
    );
  };

  const renderHome = () => {
    const { upcoming } = collectMilestones(savedOptions, events);
    return (
      <View>
        <View style={styles.card}>
          <Text style={styles.eyebrow}>{gradeGuidance.stageLabel}</Text>
          <Text style={styles.h2}>{gradeGuidance.headline}</Text>
          <Text style={styles.body}>{gradeGuidance.summary}</Text>
          <Text style={styles.label}>Your school level (changes guidance, never locks features):</Text>
          <View style={styles.chipRow}>
            {SCHOOL_GRADES.map((g) => {
              const active = profile.grade === g.value;
              return <Pressable key={g.value} accessibilityState={{ selected: active }} onPress={() => setProfile((prev) => ({ ...prev, grade: g.value }))} style={[styles.chip, active && styles.chipActive]}><Text style={active ? styles.chipTextActive : styles.chipText}>{g.label}</Text></Pressable>;
            })}
          </View>
          <Text style={styles.label}>Your interests (optional, stored on this device):</Text>
          <View style={styles.chipRow}>
            {MOBILE_INTERESTS.map((interest) => {
              const active = profile.interests.includes(interest);
              return <Pressable key={interest} onPress={() => toggleInterest(interest)} style={[styles.chip, active && styles.chipActive]}><Text style={active ? styles.chipTextActive : styles.chipText}>{interest}</Text></Pressable>;
            })}
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.h3}>Quick actions</Text>
          <View style={styles.inlineButtons}>
            <Pressable style={styles.primaryButton} onPress={() => navigate('plan', { plan: 'marks' })}><Text style={styles.primaryButtonText}>Calculate APS</Text></Pressable>
            <Pressable style={styles.outlineButton} onPress={() => navigate('explore', { explore: 'careers' })}><Text style={styles.secondaryButtonText}>Explore careers</Text></Pressable>
            <Pressable style={styles.outlineButton} onPress={() => navigate('plan', { plan: 'shortlist' })}><Text style={styles.secondaryButtonText}>Saved ({savedOptions.length})</Text></Pressable>
            <Pressable style={styles.outlineButton} onPress={() => navigate('guide')}><Text style={styles.secondaryButtonText}>Ask AI Guide</Text></Pressable>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.h3}>Your next steps at a glance</Text>
          {gradeGuidance.focus.map((focus, i) => <Text key={i} style={styles.body}>• {focus}</Text>)}
          <Text style={styles.muted}>Marks entered: {markedSubjects.length} · Saved options: {savedOptions.length} · Target institution: {targetUni?.name ?? 'not selected'}</Text>
          <Text style={styles.muted}>Suggestions are based only on details you chose to provide and never promise admission. All five sections stay open to every learner.</Text>
        </View>

        <HomeRoutePreview baseUrl={baseUrl} profile={profile} universities={universities} onOpenCourses={(q) => navigate('explore', { explore: 'courses', query: q })} onOpenTvet={() => navigate('explore', { explore: 'tvet' })} />

        <View style={styles.card}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Text style={styles.h3}>Upcoming milestones</Text>
            <Pressable onPress={() => navigate('plan', { plan: 'dates' })} style={styles.smallButton}><Text style={styles.link}>Open dates</Text></Pressable>
          </View>
          {upcoming.length === 0 ? <Text style={styles.muted}>No upcoming verified or personal dates saved yet. We only list dates that carry a source or that you create yourself.</Text> : upcoming.slice(0, 3).map((m) => (
            <Text key={m.id} style={styles.body}>• {m.date} · {m.title} ({m.origin === 'personal' ? 'personal reminder' : 'published date — confirm officially'})</Text>
          ))}
        </View>

        <View style={styles.card}>
          <Text style={styles.h3}>Recent activity</Text>
          {activity.length === 0 ? <Text style={styles.muted}>Your recent planning actions on this device will appear here. Activity labels never record your marks.</Text> : activity.slice(0, 5).map((entry) => (
            <Text key={entry.id} style={styles.body}>• {entry.label} <Text style={styles.muted}>({new Date(entry.at).toLocaleDateString()})</Text></Text>
          ))}
        </View>
      </View>
    );
  };

  const exploreTabs: { id: ExploreSection; label: string }[] = [
    { id: 'universities', label: 'Universities' }, { id: 'courses', label: 'Courses' },
    { id: 'tvet-colleges', label: 'TVET colleges' }, { id: 'tvet', label: 'TVET programmes' },
    { id: 'careers', label: 'Careers' }, { id: 'subjects', label: 'Subjects' },
  ];

  const careerMatches = useMemo(
    () => exploreSection === 'careers' ? matchCareersWithReasons(records as unknown as ApiCareer[], profile, 60) : [],
    [exploreSection, records, profile],
  );

  const renderSubjectExplorer = () => {
    const needle = query.trim().toLowerCase();
    const filtered = SUBJECT_OPTIONS.filter((s) => !needle || s.label.toLowerCase().includes(needle) || s.key.includes(needle));
    return (
      <View>
        <View style={styles.card}>
          <Text style={styles.h2}>School subjects & pathways</Text>
          <Text style={styles.muted}>Search CAPS subjects and jump straight to private marks entry. Subjects connect your current school package to future qualifications.</Text>
          <TextInput style={styles.input} placeholder="Search subjects (e.g. Mathematics, Accounting)…" value={query} onChangeText={setQuery} />
          <Text style={styles.statusLine}>{filtered.length} subject(s) found</Text>
        </View>
        {filtered.slice(0, 40).map((sub) => {
          const existing = profile.subjects.find((row) => row.subject === sub.key);
          return (
            <View key={sub.key} style={styles.card}>
              <Text style={styles.h3}>{sub.label}</Text>
              <Text style={styles.muted}>{existing ? `In your profile${existing.mark !== '' ? ` with ${existing.mark}%` : ' (mark not entered)'} · Already added to NSC/APS input list` : 'Not yet in your marks profile'}</Text>
              {isExplorer
                ? <Pressable style={styles.outlineButton} onPress={() => setStatusMessage('Subject exploration is here in BOKAMOSO Explorer. Enter marks and calculate APS in the separate BOKAMOSO Planner app.')}><Text style={styles.secondaryButtonText}>Marks & APS are in Planner</Text></Pressable>
                : <Pressable style={styles.outlineButton} onPress={() => { setPickedSubject(sub.key); navigate('plan', { plan: 'marks' }); }}><Text style={styles.secondaryButtonText}>Enter / update mark</Text></Pressable>}
            </View>
          );
        })}
      </View>
    );
  };

  const renderRecordCards = (kind: SavedOptionKind, list: CatalogueItem[] = records) => (
    <View>
      <Text style={styles.statusLine}>{listLoading ? 'Loading… ' : ''}{listStatus}</Text>
      {list.map((raw, index) => {
        const item = raw;
        const saved = savedFromRecord(kind, item, index, universities);
        const isSaved = savedOptions.some((row) => row.id === saved.id);
        const expanded = expandedId === saved.id;
        const url = saved.url || httpsUrl(item.website) || httpsUrl(item.sourceUrl);
        const career = kind === 'career' ? (item as unknown as ApiCareer) : null;
        const matchReasons = career ? careerMatches.find((m) => m.career.id === career.id)?.reasons ?? [] : [];
        const intakeStatus = asString(item.intakeStatus);
        const listingStatus = asString(item.listingStatus);
        return (
          <View key={`${saved.id}-${index}`} style={styles.card}>
            <Text style={styles.h3}>{saved.title}</Text>
            {saved.subtitle ? <Text style={styles.muted}>{saved.subtitle}</Text> : null}
            {kind === 'course' ? (
              saved.thresholdDescription ? <Text style={styles.body}>{saved.thresholdDescription}</Text>
                : typeof saved.minAps === 'number' && saved.minAps > 0 && saved.scoreType !== 'not-calculated' ? <Text style={styles.badge}>Published minimum reference: APS {saved.minAps}</Text>
                  : <Text style={styles.muted}>No single numeric APS floor stated — check faculty/non-APS selection details on the official source.</Text>
            ) : null}
            {kind === 'tvet' ? (
              <View style={{ marginTop: 4 }}>
                <Text style={styles.body}>Qualification category: {String(item.system ?? '')} · {String(item.levelLabel ?? '')}</Text>
                <Text style={styles.muted}>Listing source: {listingStatus === 'officially-listed' ? 'Current official page' : listingStatus === 'historical-listing' ? 'Older / profile prospectus — verify currency' : listingStatus || 'Recorded source'}</Text>
                <Text style={[styles.muted, { color: intakeStatus === 'open' ? '#0b6e4f' : '#8a4b08' }]}>Intake status: {intakeLabel(intakeStatus)}. A listing never proves an intake is open or offered at every campus.</Text>
                {saved.campus ? <Text style={styles.muted}>Published campus: {saved.campus}</Text> : <Text style={styles.muted}>Campus-specific availability not confirmed on this row — check with the college.</Text>}
              </View>
            ) : null}
            {kind === 'university' ? (
              <Text style={styles.body}>{item.province ? `${String(item.province)} · ` : ''}{item.method === 'pending' ? 'APS method: Not verified' : item.scaleLabel ? `Scale: ${String(item.scaleLabel)}` : 'APS scale: connect to server for details'}</Text>
            ) : null}
            {kind === 'career' && career ? (
              <View>
                {career.summary ? <Text style={styles.body}>{career.summary}</Text> : null}
                {matchReasons.length ? matchReasons.map((r, i) => <Text key={i} style={styles.muted}>Why suggested: {r}</Text>) : null}
                {Array.isArray(career.qualificationPathways) && career.qualificationPathways.length ? (
                  <Text style={styles.muted}>Study routes: {career.qualificationPathways.slice(0, 2).join(' · ')}</Text>
                ) : null}
              </View>
            ) : null}
            {expanded ? (
              <View style={styles.resultBox}>
                {saved.requirementsSummary ? <Text style={styles.body}><Text style={styles.label}>Published subject requirements: </Text>{saved.requirementsSummary}</Text> : null}
                {item.courseKeywords && Array.isArray(item.courseKeywords) ? <Text style={styles.body}>Related programme keywords: {(item.courseKeywords as unknown[]).slice(0, 5).map(String).join(', ')}</Text> : null}
                {career?.qualificationPathways?.length ? <Text style={styles.body}>Qualification pathways: {career.qualificationPathways.join(' · ')}</Text> : null}
                {career?.alternativeRoutes ? <Text style={styles.body}>Alternative routes: {career.alternativeRoutes}</Text> : null}
                {saved.admissionReview ? <Text style={styles.muted}>{saved.admissionReview}</Text> : null}
                {saved.statusNote ? <Text style={styles.muted}>{saved.statusNote}</Text> : null}
                {saved.alternatives ? <Text style={styles.muted}>Alternative route: {saved.alternatives}</Text> : null}
                {saved.deadline ? <Text style={styles.muted}>Published date {saved.deadline}: {classifyDeadline(saved.deadline, saved.sourceYear).statusLabel}</Text> : null}
                {saved.sourceYear ? <Text style={styles.muted}>Source year: {saved.sourceYear} · Verification is source-specific; confirm current intake directly.</Text> : null}
              </View>
            ) : null}
            <View style={styles.inlineButtons}>
              <Pressable onPress={() => setExpandedId(expanded ? null : saved.id)} style={styles.outlineButton}><Text style={styles.secondaryButtonText}>{expanded ? 'Hide details' : 'Details'}</Text></Pressable>
              <Pressable onPress={() => toggleSave(saved)} style={styles.secondaryButton}><Text style={styles.secondaryButtonText}>{isSaved ? 'Saved ✓ (remove)' : '+ Save to My Plan'}</Text></Pressable>
              {(kind === 'course' || kind === 'tvet') ? <Pressable onPress={() => toggleCompare(saved.id)} style={styles.outlineButton}><Text style={styles.secondaryButtonText}>{compareIds.includes(saved.id) ? 'Comparing ✓' : 'Compare'}</Text></Pressable> : null}
              {kind === 'course' && !isExplorer ? <Pressable onPress={() => openCourseForAps(saved)} style={styles.outlineButton}><Text style={styles.secondaryButtonText}>Check APS</Text></Pressable> : null}
              {kind === 'course' && isExplorer ? <Text style={styles.muted}>For marks-based APS checks, use BOKAMOSO Planner.</Text> : null}
              {kind === 'career' ? (
                <Pressable onPress={() => navigate('explore', { explore: 'courses', query: (Array.isArray(item.courseKeywords) && item.courseKeywords.length ? String(item.courseKeywords[0]) : saved.title.split(' ').slice(-1)[0]) })} style={styles.outlineButton}>
                  <Text style={styles.secondaryButtonText}>Find related courses</Text>
                </Pressable>
              ) : null}
              {kind === 'university' ? <Pressable onPress={() => { setCourseUniFilter(String(item.id ?? '')); setProvince(''); navigate('explore', { explore: 'courses', query: '' }); }} style={styles.outlineButton}><Text style={styles.secondaryButtonText}>View its courses</Text></Pressable> : null}
              {kind === 'tvet-college' ? <Pressable onPress={() => { setProvince(asString(item.province) ?? ''); navigate('explore', { explore: 'tvet' }); }} style={styles.outlineButton}><Text style={styles.secondaryButtonText}>Explore college options</Text></Pressable> : null}
              {url ? <Pressable onPress={() => void openExternal(url)} style={styles.outlineButton}><Text style={styles.secondaryButtonText}>Official source ↗</Text></Pressable> : null}
            </View>
          </View>
        );
      })}
      {!listLoading && list.length === 0 ? <View style={styles.card}><Text style={styles.body}>No records matched this search and filter combination. Try clearing filters or checking official portals via My Plan → Dates.</Text></View> : null}
    </View>
  );

  const renderExplore = () => (
    <View>
      <View style={styles.subNavRow}>
        {exploreTabs.map((sub) => (
          <Pressable key={sub.id} accessibilityRole="tab" accessibilityState={{ selected: exploreSection === sub.id }} onPress={() => setExploreSection(sub.id)} style={[styles.subChip, exploreSection === sub.id && styles.subChipActive]}>
            <Text style={exploreSection === sub.id ? styles.chipTextActive : styles.chipText}>{sub.label}</Text>
          </Pressable>
        ))}
      </View>
      {exploreSection === 'subjects' ? renderSubjectExplorer() : (
        <View>
          <View style={styles.card}>
            <TextInput accessibilityLabel="Search Explore catalogue" style={styles.input} placeholder={`Search ${exploreTabs.find((t) => t.id === exploreSection)?.label.toLowerCase()}…`} value={query} onChangeText={setQuery} />
            {exploreSection === 'courses' && courseUniFilter ? (
              <View style={styles.inlineButtons}>
                <Text style={styles.body}>Filtered to {universities.find((u) => u.id === courseUniFilter)?.short ?? courseUniFilter}</Text>
                <Pressable onPress={() => setCourseUniFilter('')} style={styles.outlineButton}><Text style={styles.link}>Clear university filter</Text></Pressable>
              </View>
            ) : null}
            {exploreSection === 'tvet' ? (
              <View>
                <Text style={styles.label}>Source-listing status</Text>
                <View style={styles.chipRow}>
                  {([
                    ['non-discovery', 'Default (excludes leads)'], ['officially-listed', 'Current official page'],
                    ['historical-listing', 'Older / profile source'], ['discovery-lead', 'Unverified lead'],
                  ] as const).map(([value, label]) => (
                    <Pressable key={value} onPress={() => setTvetStatus(value)} style={[styles.chip, tvetStatus === value && styles.chipActive]}>
                      <Text style={tvetStatus === value ? styles.chipTextActive : styles.chipText}>{label}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            ) : null}
            {exploreSection === 'universities' || exploreSection === 'courses' || exploreSection === 'tvet' || exploreSection === 'tvet-colleges' ? (
              <View>
                <Text style={styles.label}>Province{exploreSection === 'universities' ? ' (filters loaded list)' : ''}</Text>
                <View style={styles.chipRow}>
                  <Pressable onPress={() => setProvince('')} style={[styles.chip, !province && styles.chipActive]}><Text style={!province ? styles.chipTextActive : styles.chipText}>All</Text></Pressable>
                  {PROVINCES.map((prov) => <Pressable key={prov} onPress={() => setProvince(prov)} style={[styles.chip, province === prov && styles.chipActive]}><Text style={province === prov ? styles.chipTextActive : styles.chipText}>{prov}</Text></Pressable>)}
                </View>
              </View>
            ) : null}
            {exploreSection === 'courses' ? <Text style={styles.muted}>Tip: enter any CAPS subject above or pick a career to see where it leads. Standard and pathway/extended routes are kept distinct.</Text> : null}
            {exploreSection === 'universities' && province ? (
              <Text style={styles.muted}>{records.filter((r) => r.province === province).length} loaded university/universities in {province} — filter shown below.</Text>
            ) : null}
          </View>
          {exploreSection === 'universities' && province
            ? renderRecordCards('university', records.filter((r) => r.province === province))
            : exploreSection === 'careers'
              ? renderRecordCards('career')
              : exploreSection === 'universities'
                ? renderRecordCards('university')
                : exploreSection === 'courses'
                  ? renderRecordCards('course')
                  : exploreSection === 'tvet-colleges'
                    ? renderRecordCards('tvet-college')
                    : renderRecordCards('tvet')}
        </View>
      )}
    </View>
  );

  const renderProfileTab = () => (
    <View>
      <View style={styles.card}>
        <Text style={styles.h2}>Learner profile</Text>
        <Text style={styles.muted}>One local profile shared by every BOKAMOSO section. No account is required, and nothing syncs to a cloud server.</Text>
        <Text style={styles.label}>School level</Text>
        <View style={styles.chipRow}>
          {SCHOOL_GRADES.map((g) => {
            const active = profile.grade === g.value;
            return <Pressable key={g.value} onPress={() => setProfile((prev) => ({ ...prev, grade: g.value }))} style={[styles.chip, active && styles.chipActive]}><Text style={active ? styles.chipTextActive : styles.chipText}>{g.label}</Text></Pressable>;
          })}
        </View>
        <Text style={styles.label}>Preferred study province (optional)</Text>
        <View style={styles.chipRow}>
          <Pressable onPress={() => setProfile((prev) => ({ ...prev, province: '' }))} style={[styles.chip, !profile.province && styles.chipActive]}><Text style={!profile.province ? styles.chipTextActive : styles.chipText}>No preference</Text></Pressable>
          {PROVINCES.map((prov) => <Pressable key={prov} onPress={() => setProfile((prev) => ({ ...prev, province: prov }))} style={[styles.chip, profile.province === prov && styles.chipActive]}><Text style={profile.province === prov ? styles.chipTextActive : styles.chipText}>{prov}</Text></Pressable>)}
        </View>
        <Text style={styles.label}>Career interests</Text>
        <View style={styles.chipRow}>
          {MOBILE_INTERESTS.map((interest) => {
            const active = profile.interests.includes(interest);
            return <Pressable key={interest} onPress={() => toggleInterest(interest)} style={[styles.chip, active && styles.chipActive]}><Text style={active ? styles.chipTextActive : styles.chipText}>{interest}</Text></Pressable>;
          })}
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h2}>Privacy & what is saved</Text>
        <Text style={styles.body}>Saved on this device in encrypted SecureStore:</Text>
        <Text style={styles.muted}>• Grade, province, target university and {profile.interests.length} interest(s)</Text>
        {!isExplorer ? <Text style={styles.muted}>• {markedSubjects.length} subject mark(s)</Text> : null}
        <Text style={styles.muted}>• {savedOptions.length} shortlisted item(s) and {events.length} personal reminder(s)</Text>
        <Text style={styles.muted}>• {activity.length} recent activity label(s) (no mark values recorded)</Text>
        {storageWarning ? <Text style={styles.warning}>Secure auto-save is unavailable on this platform or browser session. Changes remain in memory until the app closes; on Android and iOS, SecureStore persists them automatically.</Text> : null}
        <Text style={styles.muted}>Public university, programme and TVET catalogue responses are cached separately in ordinary app storage so offline browsing still works with an out-of-date warning.</Text>
        <Text style={styles.muted}>Guide privacy: your marks and profile details are only sent to the Guide when you switch consent on for that request. AI credentials live only on the server, never inside this app.</Text>
        <View style={styles.inlineButtons}>
          <Pressable style={styles.outlineButton} onPress={() => void openExternal('https://thamsanqa-ntlathi.github.io/BOKAMOSO/privacy.html')}><Text style={styles.secondaryButtonText}>Privacy policy</Text></Pressable>
          <Pressable style={styles.outlineButton} onPress={() => void openExternal('https://thamsanqa-ntlathi.github.io/BOKAMOSO/terms.html')}><Text style={styles.secondaryButtonText}>Terms of use</Text></Pressable>
        </View>
        <View style={styles.inlineButtons}>
          {!isExplorer ? <Pressable style={styles.outlineButton} onPress={clearMarksOnly}><Text style={styles.secondaryButtonText}>Clear my marks only</Text></Pressable> : null}
          <Pressable style={styles.primaryButton} onPress={exportPdf}><Text style={styles.primaryButtonText}>Export summary (marks omitted)</Text></Pressable>
        </View>
        {confirmDelete === 'profile' ? (
          <View style={[styles.resultBox, { borderColor: '#b23b3b', borderWidth: 1 }]}>
            <Text style={styles.warning}>Delete your profile, marks, shortlists and reminders permanently from this device?</Text>
            <View style={styles.inlineButtons}>
              <Pressable style={styles.outlineButton} onPress={() => void deleteAllPrivateData()}><Text style={[styles.link, { color: '#b23b3b' }]}>Yes, delete everything</Text></Pressable>
              <Pressable style={styles.outlineButton} onPress={() => setConfirmDelete('none')}><Text style={styles.secondaryButtonText}>Cancel</Text></Pressable>
            </View>
          </View>
        ) : (
          <Pressable style={[styles.outlineButton, { borderColor: '#b23b3b' }]} onPress={() => void deleteAllPrivateData()}><Text style={[styles.secondaryButtonText, { color: '#b23b3b' }]}>Delete all my private data</Text></Pressable>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.h3}>Connection & app details</Text>
        <Text style={styles.body}>Server connection: {serverReachable === null ? (baseUrl ? 'Checking…' : 'Not configured (local mode)') : serverReachable ? 'Reachable' : 'Unreachable — offline features still available'}</Text>
        <Text style={styles.muted}>BOKAMOSO {isExplorer ? 'Explorer' : 'Planner'} · Android package & iOS bundle ID: {isExplorer ? 'com.bokamoso.explorer' : 'com.bokamoso.planner'} · This app stores its local profile and saved work separately; no account or cross-device sync is created.</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={[styles.header, isExplorer && styles.explorerHeader]}>
          <Text style={styles.brand}>BOKAMOSO {isExplorer ? 'EXPLORER' : 'PLANNER'}</Text>
          <Text style={styles.tagline}>{isExplorer ? 'Explore careers, subjects and study routes.' : 'Check APS, compare options and plan applications.'}</Text>
          <View style={styles.headerMetaRow}>
            <Text style={styles.headerMeta}>{SCHOOL_GRADES.find((g) => g.value === profile.grade)?.label}</Text>
            <Text style={styles.headerMeta}>{serverReachable === false ? 'Offline / server unreachable' : baseUrl ? 'Connected catalogue' : 'Local mode'}</Text>
          </View>
        </View>
        {serverReachable === false ? (
          <View style={styles.offlineBanner}>
            <Text style={styles.offlineText}>Offline or server unreachable: previously cached public data and your on-device plan remain available. Fresh institutional APS checks require a connection and will never be invented.</Text>
          </View>
        ) : null}
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {tab === 'home' && !isExplorer ? renderHome() : null}
          {tab === 'explore' ? renderExplore() : null}
          {tab === 'saved' && isExplorer ? renderShortlistAndCompare('shortlist') : null}
          {tab === 'plan' && !isExplorer ? renderPlan() : null}
          {tab === 'guide' ? <GuidePanel apiUrl={baseUrl} profile={profile} universities={universities} lastAps={apsView} /> : null}
          {tab === 'profile' ? renderProfileTab() : null}
        </ScrollView>
        {statusMessage ? <View style={styles.toastFixed}><Text style={styles.statusLine} numberOfLines={2}>{statusMessage}</Text></View> : null}
        <View style={styles.tabBar} accessibilityRole="tablist">
          {visibleTabs.map((t) => (
            <Pressable key={t.id} onPress={() => { setTab(t.id); setNavHistory([]); }} style={[styles.tabItem, tab === t.id && styles.tabActive]} accessibilityRole="tab" accessibilityLabel={t.label} accessibilityState={{ selected: tab === t.id }}>
              <Text style={[styles.tabLabel, tab === t.id && styles.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function HomeRoutePreview({ baseUrl, profile, universities, onOpenCourses, onOpenTvet }: {
  baseUrl: string; profile: LearnerProfile; universities: ApiUniversity[]; onOpenCourses: (query: string) => void; onOpenTvet: () => void;
}) {
  const [courses, setCourses] = useState<CatalogueItem[]>([]);
  const [tvet, setTvet] = useState<CatalogueItem[]>([]);
  const [note, setNote] = useState('');

  const interestQuery = profile.interests[0] ? profile.interests[0].split(' ')[0].replace('&', '').toLowerCase() : '';

  useEffect(() => {
    if (!baseUrl) { setCourses([]); setTvet([]); return; }
    let active = true;
    const courseParams = new URLSearchParams({ limit: '3', page: '1' });
    if (interestQuery) courseParams.set('q', interestQuery);
    cachedPublicGet<{ data: CatalogueItem[] }>({
      fetchImpl: fetch as unknown as Parameters<typeof cachedPublicGet>[0]['fetchImpl'], cache: AsyncStorage,
      key: `${PUBLIC_CACHE_PREFIX}home-courses-${interestQuery || 'all'}`, url: `${baseUrl}/api/v1/programmes?${courseParams.toString()}`, validate: isEnvelope,
    }).then(({ data }) => { if (active) setCourses(Array.isArray(data.data) ? data.data.slice(0, 3) : []); }).catch(() => { if (active) setCourses([]); });
    cachedPublicGet<{ data: CatalogueItem[] }>({
      fetchImpl: fetch as unknown as Parameters<typeof cachedPublicGet>[0]['fetchImpl'], cache: AsyncStorage,
      key: `${PUBLIC_CACHE_PREFIX}home-tvet`, url: `${baseUrl}/api/v1/tvet?status=non-discovery&limit=3&page=1`, validate: isEnvelope,
    }).then(({ data, warning }) => { if (active) { setTvet(Array.isArray(data.data) ? data.data.slice(0, 3) : []); if (warning) setNote(warning); } }).catch(() => { if (active) setTvet([]); });
    return () => { active = false; };
  }, [baseUrl, interestQuery]);

  const provincialUnis = profile.province ? universities.filter((u) => u.province === profile.province).slice(0, 3) : universities.slice(0, 3);

  return (
    <View style={styles.card}>
      <Text style={styles.h3}>Routes to research next</Text>
      <Text style={styles.muted}>Starting points based on {profile.interests[0] ? `your interest in ${profile.interests[0]}` : profile.province ? `your preferred province (${profile.province})` : 'general public options'} — suggestions for exploration, never admission predictions.</Text>
      {note ? <Text style={styles.statusLine}>{note}</Text> : null}
      {courses.length ? (
        <>
          <Text style={styles.label}>University options</Text>
          {courses.map((c, i) => (
            <View key={`${String(c.id)}-${i}`} style={styles.subjectRow}>
              <Text style={styles.body}>{itemTitle(c)}</Text>
              <Text style={styles.muted}>{universities.find((u) => u.id === c.uni)?.short ?? String(c.uni ?? '')}{typeof c.minAps === 'number' && c.minAps > 0 && c.scoreType !== 'not-calculated' ? ` · Published APS reference ${c.minAps}` : ' · Check selection rules'}</Text>
            </View>
          ))}
          <Pressable style={styles.outlineButton} onPress={() => onOpenCourses(interestQuery)}><Text style={styles.secondaryButtonText}>Browse matching courses</Text></Pressable>
        </>
      ) : (
        <>
          <Text style={styles.label}>Public universities to investigate</Text>
          {provincialUnis.map((u) => <Text key={u.id} style={styles.body}>• {u.name}{u.province ? ` (${u.province})` : ''}</Text>)}
        </>
      )}
      {tvet.length ? (
        <>
          <Text style={[styles.label, { marginTop: 8 }]}>TVET routes to explore (intake availability not assumed)</Text>
          {tvet.map((t, i) => <Text key={`${String(t.id)}-${i}`} style={styles.body}>• {String(t.programme)} — {String(t.college)} ({String(t.system)})</Text>)}
          <Pressable style={styles.outlineButton} onPress={onOpenTvet}><Text style={styles.secondaryButtonText}>Explore TVET colleges & programmes</Text></Pressable>
        </>
      ) : null}
    </View>
  );
}

function GuidePanel({ apiUrl, profile, universities, lastAps }: {
  apiUrl: string; profile: LearnerProfile; universities: ApiUniversity[]; lastAps: MobileApsView | null;
}) {
  const [question, setQuestion] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<{ label: string; url: string }[]>([]);
  const [meta, setMeta] = useState('');

  const localFallback = (message: string, prefix: string) => {
    const fallback = buildOfflineGuideReply(message, { universities, profile, lastAps });
    setAnswer(fallback.text);
    setSources(fallback.sources);
    setMeta(prefix);
  };

  const ask = async (preset?: string) => {
    const message = (preset ?? question).trim();
    if (message.length < 3) return;
    setBusy(true);
    try {
      if (!apiUrl) throw new Error('Guide server URL is not configured in this build.');
      const converted = learnerForAps(profile);
      const safeSubjects = 'subjects' in converted ? converted.subjects : [];
      const allowedGrade = ['11', '12', 'matriculated'].includes(profile.grade) ? profile.grade : undefined;
      const payload = {
        message,
        history: history.slice(-10),
        consentToUseMarks: consent,
        profile: consent ? { grade: allowedGrade, interests: profile.interests, subjects: safeSubjects } : { subjects: [] },
      };
      const raw = await fetchJsonWithTimeout(fetch as unknown as Parameters<typeof fetchJsonWithTimeout>[0], `${apiUrl}/api/guide`, {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload),
      }, 30000);
      const mapped = mapServerGuideResponse(raw);
      setAnswer(mapped.text);
      setSources(mapped.sources);
      setMeta(mapped.mode === 'ai-model' ? 'AI-assisted answer grounded in verified platform records' : 'Verified-data retrieval fallback (not a live AI model answer)');
      setHistory((prev) => [...prev, { role: 'user' as const, text: message }, { role: 'assistant' as const, text: mapped.text }].slice(-12));
      setQuestion('');
    } catch (error) {
      localFallback(message, `Offline verified-data fallback — live Guide not reached (${error instanceof Error ? error.message : 'network error'}). Sources below are official.`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <View>
      <View style={styles.card}>
        <Text style={styles.h2}>BOKAMOSO Guide</Text>
        <Text style={styles.muted}>Grounded in verified platform information. Never invents APS formulas, closing dates, programme availability or guaranteed admission. Useful offline too via the clearly labelled fallback.</Text>
        <Pressable accessibilityRole="switch" accessibilityState={{ checked: consent }} onPress={() => setConsent((v) => !v)} style={styles.toggleRow}>
          <Text style={styles.body}>Share my marks, grade and interests with this Guide request: {consent ? 'Yes (consent on)' : 'No (default, private)'}</Text>
        </Pressable>
        <Text style={styles.label}>Try a question:</Text>
        <View style={styles.chipRow}>
          {['What is the difference between NSC and APS?', 'How do TVET intakes work?', 'Explain my APS result'].map((chip) => (
            <Pressable key={chip} onPress={() => void ask(chip)} style={styles.chip}><Text style={styles.chipText}>{chip}</Text></Pressable>
          ))}
        </View>
        <TextInput accessibilityLabel="Ask the BOKAMOSO Guide" style={[styles.input, { minHeight: 96, textAlignVertical: 'top' }]} multiline placeholder="Ask about APS, TVET routes, careers, NSC patterns or comparisons…" value={question} onChangeText={setQuestion} />
        <Pressable accessibilityRole="button" style={[styles.primaryButton, busy && { opacity: 0.6 }]} disabled={busy} onPress={() => void ask()}><Text style={styles.primaryButtonText}>{busy ? 'Checking verified sources…' : 'Ask Guide'}</Text></Pressable>
      </View>
      {meta ? <Text style={styles.statusLine}>{meta}</Text> : null}
      {answer ? (
        <View style={styles.card}>
          <Text style={styles.body}>{answer}</Text>
          {sources.map((source) => <Pressable key={source.url} accessibilityRole="link" onPress={() => void openExternal(source.url)} style={styles.sourceLink}><Text style={styles.link}>{source.label} ↗</Text></Pressable>)}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#FFF7EA' },
  header: { paddingHorizontal: 18, paddingTop: 16, paddingBottom: 14, backgroundColor: '#32163F' },
  explorerHeader: { backgroundColor: '#287C70' },
  brand: { color: '#FFF7EA', fontSize: 22, fontWeight: '800', letterSpacing: 1.2 },
  tagline: { color: '#EADFED', fontSize: 12, marginTop: 3 },
  headerMetaRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  headerMeta: { color: '#E5B34C', fontSize: 11, fontWeight: '600' },
  offlineBanner: { backgroundColor: '#F8E9C8', paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: '#E5B34C' },
  offlineText: { color: '#56336E', fontSize: 12, lineHeight: 17 },
  content: { padding: 14, paddingBottom: 36 },
  card: { backgroundColor: '#FFFCF6', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#E4D8C8' },
  eyebrow: { fontSize: 12, fontWeight: '700', color: '#287C70', textTransform: 'uppercase', marginBottom: 6 },
  h2: { fontSize: 19, fontWeight: '700', color: '#32163F', marginBottom: 8 },
  h3: { fontSize: 16, fontWeight: '700', color: '#32163F', marginBottom: 5 },
  label: { fontSize: 13, fontWeight: '700', color: '#32163F', marginBottom: 6 },
  body: { fontSize: 15, lineHeight: 22, color: '#2D2333', marginBottom: 6 },
  muted: { fontSize: 13, lineHeight: 19, color: '#716778', marginBottom: 6 },
  metric: { fontSize: 34, fontWeight: '800', color: '#287C70', marginVertical: 4 },
  warning: { color: '#9A4F0D', fontSize: 13, lineHeight: 20, marginVertical: 6 },
  input: { backgroundColor: '#FFFCF6', borderWidth: 1, borderColor: '#DCCDBD', borderRadius: 10, paddingHorizontal: 12, minHeight: 48, paddingVertical: 10, marginBottom: 8, fontSize: 15, color: '#2D2333' },
  inlineInputs: { flexDirection: 'row', gap: 10, alignItems: 'flex-end' },
  inlineButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8, alignItems: 'center' },
  primaryButton: { backgroundColor: '#287C70', borderRadius: 10, minHeight: 48, paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', marginTop: 6, marginBottom: 4 },
  primaryButtonText: { color: '#FFF7EA', fontWeight: '700', fontSize: 14 },
  secondaryButton: { backgroundColor: '#EADFED', borderRadius: 10, minHeight: 44, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  secondaryButtonText: { color: '#32163F', fontWeight: '700', fontSize: 13 },
  outlineButton: { borderColor: '#287C70', borderWidth: 1, borderRadius: 10, minHeight: 44, paddingHorizontal: 12, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', marginTop: 4, backgroundColor: '#FFFCF6' },
  smallButton: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  subjectRow: { borderBottomWidth: 1, borderBottomColor: '#E4D8C8', paddingVertical: 9 },
  badge: { backgroundColor: '#EADFED', color: '#287C70', fontWeight: '700', fontSize: 13, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, overflow: 'hidden' },
  resultBox: { backgroundColor: '#F4E9D7', borderRadius: 12, padding: 12, marginTop: 10 },
  toggleRow: { paddingVertical: 10, minHeight: 44, justifyContent: 'center' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: '#DCCDBD', borderRadius: 20, minHeight: 40, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#FFFCF6' },
  chipActive: { backgroundColor: '#32163F', borderColor: '#32163F' },
  chipText: { fontSize: 12, color: '#2D2333' },
  chipTextActive: { fontSize: 12, color: '#FFF7EA', fontWeight: '600' },
  subNavRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  subChip: { borderWidth: 1, borderColor: '#DCCDBD', borderRadius: 18, paddingHorizontal: 11, minHeight: 40, justifyContent: 'center', backgroundColor: '#FFFCF6' },
  subChipActive: { backgroundColor: '#32163F', borderColor: '#32163F' },
  statusLine: { fontSize: 12, lineHeight: 18, color: '#716778', marginVertical: 6, fontStyle: 'italic' },
  toastFixed: { backgroundColor: '#EADFED', borderTopWidth: 1, borderTopColor: '#D8C8D8', paddingHorizontal: 14, paddingVertical: 6 },
  link: { color: '#287C70', fontSize: 13, fontWeight: '600' },
  sourceLink: { paddingVertical: 10, minHeight: 44, justifyContent: 'center' },
  tabBar: { flexDirection: 'row', backgroundColor: '#FFFCF6', borderTopWidth: 1, borderTopColor: '#E4D8C8' },
  tabItem: { flex: 1, minHeight: 54, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  tabActive: { borderTopWidth: 3, borderTopColor: '#E5B34C' },
  tabLabel: { fontSize: 11, color: '#716778', fontWeight: '600' },
  tabLabelActive: { color: '#287C70' },
});
