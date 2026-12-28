import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  KeyboardAvoidingView, Linking, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import type { ApiCareer, ApiUniversity } from './core';
import {
  EMPTY_PROFILE, SUBJECT_OPTIONS, UNIVERSITY_FALLBACK,
  buildNscProjection, cachedPublicGet, compareOffers, computeMobileAps, fetchJsonWithTimeout,
  learnerForAps, mapServerApsResponse, mapServerGuideResponse, profileFingerprint,
  subjectLabel, validateMarkText, validateMobileLearner,
} from './core';
import type { LearnerProfile, MobileApsView, SubjectRow } from './core';

const PROFILE_KEY = 'bokamoso.private.learner-profile.v1';
const SAVED_ITEMS_KEY = 'bokamoso.private.saved-items.v1';
const PUBLIC_CACHE_PREFIX = 'bokamoso.public-cache.v1.';
const LAST_APS_RAW_KEY = 'bokamoso.public-cache.last-aps-raw.v1';
const CAO_LINK = 'https://www.cao.ac.za/';

type Tab = 'home' | 'courses' | 'tvet' | 'careers' | 'plan' | 'shortlist' | 'guide';
type CatalogueItem = Record<string, unknown> & { id?: string; listingStatus?: string; name?: string; title?: string; programme?: string };
interface SavedItem {
  id: string;
  title: string;
  subtitle: string;
  url: string;
  minAps?: number;
  scoreType?: string;
  thresholdDescription?: string;
  listingStatus?: string;
  sourceYear?: number;
}
interface Props { variant: 'explorer' | 'planner'; apiUrl?: string }

const MOBILE_INTERESTS = [
  'Engineering & Technology', 'Medicine & Health', 'Law', 'Business & Finance',
  'IT & Computers', 'Teaching', 'Science', 'Arts & Design',
  'Media & Communication', 'Agriculture & Environment',
];
const PROVINCES = ['Eastern Cape', 'Free State', 'Gauteng', 'KwaZulu-Natal', 'Limpopo', 'Mpumalanga', 'Northern Cape', 'North West', 'Western Cape'];

const escapeHtml = (value: unknown) => String(value ?? '')
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

const isEnvelope = (value: unknown): boolean =>
  Boolean(value && typeof value === 'object' && Array.isArray((value as { data?: unknown }).data));

const itemIdOf = (item: CatalogueItem, prefix: string, index: number) =>
  String(item.id ?? `${prefix}-${index}`);

const itemTitleOf = (item: CatalogueItem) =>
  String(item.name ?? item.title ?? item.programme ?? 'Unnamed record');

const itemSubtitleOf = (item: CatalogueItem) =>
  [item.uni ? `University: ${item.uni}` : undefined, item.college, item.system, item.levelLabel, item.campus, item.category, item.province]
    .filter(Boolean).map(String).join(' · ');

function itemUrlOf(item: CatalogueItem): string {
  const candidate = item.programmeSourceUrl ?? item.sourceUrl ?? item.website;
  return typeof candidate === 'string' && candidate.startsWith('https://') ? candidate : '';
}

function savedFromCatalogue(item: CatalogueItem, prefix: string, index: number): SavedItem {
  return {
    id: itemIdOf(item, prefix, index),
    title: itemTitleOf(item),
    subtitle: itemSubtitleOf(item),
    url: itemUrlOf(item),
    minAps: typeof item.minAps === 'number' ? item.minAps : undefined,
    scoreType: typeof item.scoreType === 'string' ? item.scoreType : undefined,
    thresholdDescription: typeof item.thresholdDescription === 'string' ? item.thresholdDescription : undefined,
    listingStatus: typeof item.listingStatus === 'string' ? item.listingStatus : undefined,
    sourceYear: typeof item.sourceYear === 'number' ? item.sourceYear : undefined,
  };
}

async function openExternal(url: string) {
  if (!url.startsWith('https://')) return;
  try { await Linking.openURL(url); } catch { /* device may not have browser handler */ }
}

export function MobileExperience({ variant, apiUrl = '' }: Props) {
  const isPlanner = variant === 'planner';
  const baseUrl = apiUrl.trim().replace(/\/$/, '');
  const [tab, setTab] = useState<Tab>('home');
  const [profile, setProfile] = useState<LearnerProfile>(() => validateMobileLearner(EMPTY_PROFILE));
  const [hydrated, setHydrated] = useState(false);
  const [savedItems, setSavedItems] = useState<SavedItem[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [statusMessage, setStatusMessage] = useState('');

  const [subjectFilter, setSubjectFilter] = useState('');
  const [pickedSubject, setPickedSubject] = useState('english-fal');
  const [markInput, setMarkInput] = useState('');
  const [uniFilter, setUniFilter] = useState('');

  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [province, setProvince] = useState('');
  const [tvetStatus, setTvetStatus] = useState<'non-discovery' | 'officially-listed' | 'historical-listing' | 'discovery-lead'>('non-discovery');
  const [records, setRecords] = useState<CatalogueItem[]>([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [listStatus, setListStatus] = useState('');
  const [listLoading, setListLoading] = useState(false);
  const [remoteUnis, setRemoteUnis] = useState<ApiUniversity[]>([]);

  const [loit, setLoit] = useState('');
  const [apsView, setApsView] = useState<MobileApsView | null>(null);
  const [apsNote, setApsNote] = useState('');
  const [apsBusy, setApsBusy] = useState(false);
  const [includeMarksInPdf, setIncludeMarksInPdf] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(PROFILE_KEY);
        if (raw) setProfile(validateMobileLearner(JSON.parse(raw)));
        const savedRaw = await SecureStore.getItemAsync(SAVED_ITEMS_KEY);
        if (savedRaw) {
          const parsed = JSON.parse(savedRaw);
          if (Array.isArray(parsed)) setSavedItems(parsed.filter((item) => item && typeof item.id === 'string' && typeof item.title === 'string').slice(0, 100));
        }
      } catch {
        setStatusMessage('Private device storage could not be read. Changes remain in this session only.');
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    SecureStore.setItemAsync(PROFILE_KEY, JSON.stringify(profile)).catch(() => setStatusMessage('Could not save the private profile to secure storage.'));
  }, [profile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    SecureStore.setItemAsync(SAVED_ITEMS_KEY, JSON.stringify(savedItems)).catch(() => undefined);
  }, [savedItems, hydrated]);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 350);
    return () => clearTimeout(timer);
  }, [query]);

  // Load university list once for the target-institution picker.
  useEffect(() => {
    if (!baseUrl) return;
    let active = true;
    cachedPublicGet<{ data: ApiUniversity[] }>({
      fetchImpl: fetch as unknown as Parameters<typeof cachedPublicGet>[0]['fetchImpl'],
      cache: AsyncStorage,
      key: `${PUBLIC_CACHE_PREFIX}universities`,
      url: `${baseUrl}/api/v1/universities?limit=50`,
      validate: isEnvelope,
    }).then(({ data }) => {
      if (active && Array.isArray(data.data)) setRemoteUnis(data.data);
    }).catch(() => undefined);
    return () => { active = false; };
  }, [baseUrl]);

  // Load public catalogue for the active discovery tab with offline cache and timeouts.
  useEffect(() => {
    const resource = tab === 'courses' ? 'programmes' : tab === 'tvet' ? 'tvet' : tab === 'careers' ? 'careers' : null;
    if (!resource) return;
    if (!baseUrl) {
      setRecords([]);
      setListStatus('Server URL is not configured in this build. Set EXPO_PUBLIC_API_URL to your deployed Bokamoso server to load current programme, TVET and career records. Bundled university names remain available in Profile.');
      return;
    }
    let active = true;
    const params = new URLSearchParams({ limit: '60', page: '1' });
    if (debouncedQuery) params.set('q', debouncedQuery);
    if (resource === 'tvet') {
      params.set('status', tvetStatus);
      if (province) params.set('province', province);
    }
    setListLoading(true);
    setListStatus('Loading verified public snapshot…');
    const cacheKey = `${PUBLIC_CACHE_PREFIX}${resource}?${params.toString()}`;
    cachedPublicGet<{ data: CatalogueItem[]; total?: number }>({
      fetchImpl: fetch as unknown as Parameters<typeof cachedPublicGet>[0]['fetchImpl'],
      cache: AsyncStorage,
      key: cacheKey,
      url: `${baseUrl}/api/v1/${resource}?${params.toString()}`,
      validate: isEnvelope,
      timeoutMs: 9000,
    }).then(({ data, fromCache, warning }) => {
      if (!active) return;
      setRecords(Array.isArray(data.data) ? data.data : []);
      setTotalRecords(typeof data.total === 'number' ? data.total : (data.data || []).length);
      setListStatus(warning ?? `${fromCache ? 'Cached' : 'Live verified snapshot'} · ${typeof data.total === 'number' ? data.total : (data.data || []).length} matching record(s). Showing up to 60 — narrow your search to focus results.`);
    }).catch((error: unknown) => {
      if (!active) return;
      setRecords([]);
      setTotalRecords(0);
      setListStatus(`${error instanceof Error ? error.message : 'List unavailable'} Nothing has been invented to fill the list.`);
    }).finally(() => {
      if (active) setListLoading(false);
    });
    return () => { active = false; };
  }, [tab, baseUrl, debouncedQuery, province, tvetStatus]);

  const universities = useMemo<ApiUniversity[]>(() => {
    const merged = new Map<string, ApiUniversity>();
    for (const uni of UNIVERSITY_FALLBACK) merged.set(uni.id, uni);
    for (const uni of remoteUnis) if (uni && uni.id) merged.set(uni.id, { ...merged.get(uni.id), ...uni });
    return [...merged.values()];
  }, [remoteUnis]);
  const targetUni = universities.find((uni) => uni.id === profile.targetUniversity);
  const localProjection = useMemo(() => computeMobileAps(profile.subjects), [profile.subjects]);
  const languageChoices = useMemo(() => [...new Set(profile.subjects.filter((row) => row.mark !== '' && (row.subject.endsWith('-hl') || row.subject.endsWith('-fal'))).map((row) => row.subject))], [profile.subjects]);
  const nscProjection = useMemo(() => buildNscProjection(profile.subjects, loit), [profile.subjects, loit]);

  const candidateSubjects = useMemo(() => {
    const needle = subjectFilter.trim().toLowerCase();
    return SUBJECT_OPTIONS.filter((item) => !needle || item.label.toLowerCase().includes(needle) || item.key.includes(needle)).slice(0, 12);
  }, [subjectFilter]);

  const upsertSubject = () => {
    const check = validateMarkText(markInput);
    if (!markInput.trim()) {
      setStatusMessage('Enter a mark from 0 to 100 before adding the subject. Leave unentered subjects off your list rather than entering guesses.');
      return;
    }
    if (!check.valid || check.mark === undefined) {
      setStatusMessage(check.error ?? 'Invalid mark.');
      return;
    }
    if (!pickedSubject) {
      setStatusMessage('Choose a subject first.');
      return;
    }
    setProfile((prev) => {
      const others = prev.subjects.filter((row) => row.subject !== pickedSubject);
      return { ...prev, subjects: [...others, { subject: pickedSubject, mark: markInput.trim() }] };
    });
    setMarkInput('');
    setStatusMessage(`${subjectLabel(pickedSubject)} saved privately on this device.`);
  };

  const requestServerAps = async () => {
    if (!profile.targetUniversity) {
      setApsNote('Choose a target university below before requesting an institutional APS.');
      return;
    }
    const converted = learnerForAps(profile);
    if ('error' in converted) {
      setApsNote(converted.error);
      setApsView(null);
      return;
    }
    setApsBusy(true);
    setApsNote('');
    try {
      if (!baseUrl) throw new Error('No Bokamoso server URL is configured in this app build.');
      const raw = await fetchJsonWithTimeout(fetch as unknown as Parameters<typeof fetchJsonWithTimeout>[0], `${baseUrl}/api/v1/aps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ uniId: profile.targetUniversity, profile: { grade: profile.grade, subjects: converted.subjects } }),
      }, 12000) as Record<string, unknown>;
      const mapped = mapServerApsResponse(profile.targetUniversity, raw);
      setApsView(mapped);
      try {
        await AsyncStorage.setItem(LAST_APS_RAW_KEY, JSON.stringify({ fingerprint: profileFingerprint(profile), uniId: profile.targetUniversity, payload: raw }));
      } catch { /* cache optional */ }
    } catch (error) {
      setApsView(null);
      try {
        const cachedRaw = await AsyncStorage.getItem(LAST_APS_RAW_KEY);
        const cached = cachedRaw ? JSON.parse(cachedRaw) as { fingerprint: string; uniId: string; payload: unknown } : null;
        if (cached && cached.uniId === profile.targetUniversity && cached.fingerprint === profileFingerprint(profile)) {
          setApsView(mapServerApsResponse(profile.targetUniversity, cached.payload));
          setApsNote(`Offline: showing the last server-verified result for this exact subject set and institution (${error instanceof Error ? error.message : 'network error'}). Confirm currency online.`);
          return;
        }
      } catch { /* fall through */ }
      setApsNote(`${error instanceof Error ? error.message : 'Network unavailable'} No online institutional result is shown for changed or uncached marks. The local reference below is not an institutional APS.`);
    } finally {
      setApsBusy(false);
    }
  };

  const toggleSaveItem = (item: SavedItem) => {
    setSavedItems((prev) => prev.some((row) => row.id === item.id) ? prev.filter((row) => row.id !== item.id) : prev.length < 100 ? [...prev, item] : prev);
  };

  const toggleCompareItem = (id: string) => {
    setCompareIds((prev) => prev.includes(id) ? prev.filter((row) => row !== id) : prev.length < 4 ? [...prev, id] : prev);
  };

  const exportPdf = async () => {
    try {
      const comparison = compareOffers(savedItems.filter((item) => compareIds.includes(item.id)));
      const html = `<html><body style="font-family:sans-serif;padding:24px">
        <h1>Bokamoso ${isPlanner ? 'Planner' : 'Explorer'} summary</h1>
        <p>Generated ${escapeHtml(new Date().toLocaleString())}. This is a personal planning summary, not an admission offer or an official university APS statement.</p>
        ${includeMarksInPdf ? `<h2>Entered subjects (included at learner request)</h2><ul>${profile.subjects.map((row) => `<li>${escapeHtml(subjectLabel(row.subject))}: ${escapeHtml(row.mark)}%</li>`).join('')}</ul>` : '<p>Individual marks omitted by default for privacy.</p>'}
        <h2>Saved options (${savedItems.length})</h2>
        <ul>${savedItems.map((item) => `<li><strong>${escapeHtml(item.title)}</strong> — ${escapeHtml(item.subtitle)}${item.url ? ` (${escapeHtml(item.url)})` : ''}</li>`).join('')}</ul>
        ${comparison.length ? `<h2>Selected comparison</h2>${comparison.map((row) => `<p><strong>${escapeHtml(row.title)}</strong><br/>${escapeHtml(row.thresholdLabel)}<br/>${escapeHtml(row.sourceLabel)}</p>`).join('')}` : ''}
      </body></html>`;
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Export Bokamoso summary' });
      else setStatusMessage(`PDF saved on this device: ${uri}`);
    } catch {
      setStatusMessage('PDF export is unavailable on this device right now.');
    }
  };

  const deletePrivateData = async () => {
    try {
      await SecureStore.deleteItemAsync(PROFILE_KEY);
      await SecureStore.deleteItemAsync(SAVED_ITEMS_KEY);
      setProfile(validateMobileLearner(EMPTY_PROFILE));
      setSavedItems([]);
      setCompareIds([]);
      setApsView(null);
      setStatusMessage('Private profile and saved shortlist deleted from this device.');
    } catch {
      setStatusMessage('Some private data could not be deleted. Clear the app’s storage from Android/iOS settings if needed.');
    }
  };

  const tabs: { id: Tab; label: string }[] = isPlanner
    ? [{ id: 'home', label: 'Plan' }, { id: 'courses', label: 'Courses' }, { id: 'tvet', label: 'TVET' }, { id: 'plan', label: 'Marks' }, { id: 'shortlist', label: 'Saved' }, { id: 'guide', label: 'Guide' }]
    : [{ id: 'home', label: 'Explore' }, { id: 'courses', label: 'Courses' }, { id: 'tvet', label: 'TVET' }, { id: 'careers', label: 'Careers' }, { id: 'plan', label: 'Subjects' }, { id: 'guide', label: 'Guide' }];

  const renderProfileEditor = (showServerAps: boolean) => (
    <View>
      <View style={styles.card}>
        <Text style={styles.h2}>Private subject & mark profile</Text>
        <Text style={styles.muted}>Stored in device SecureStore. Marks are never sent to the AI Guide unless you switch on consent for a Guide request. A genuine 0% mark is valid.</Text>
        {profile.subjects.map((row) => (
          <View key={row.subject} style={styles.subjectRow}>
            <Text style={styles.body}>{subjectLabel(row.subject)}</Text>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Text style={styles.badge}>{row.mark === '' ? 'Not entered' : `${row.mark}%`}</Text>
              <Pressable accessibilityRole="button" onPress={() => setProfile((prev) => ({ ...prev, subjects: prev.subjects.filter((item) => item.subject !== row.subject) }))} style={styles.smallButton}>
                <Text style={styles.link}>Remove</Text>
              </Pressable>
            </View>
          </View>
        ))}
        <Text style={[styles.label, { marginTop: 12 }]}>Find a CAPS subject to add or update</Text>
        <TextInput style={styles.input} placeholder="Type subject name (e.g. Physical Sciences)" value={subjectFilter} onChangeText={setSubjectFilter} />
        <View style={styles.chipRow}>
          {candidateSubjects.map((item) => (
            <Pressable key={item.key} onPress={() => setPickedSubject(item.key)} style={[styles.chip, pickedSubject === item.key && styles.chipActive]}>
              <Text style={pickedSubject === item.key ? styles.chipTextActive : styles.chipText}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
        <View style={styles.inlineInputs}>
          <View style={{ flex: 1 }}>
            <Text style={styles.muted}>Selected: {subjectLabel(pickedSubject)}</Text>
            <TextInput style={styles.input} placeholder="Mark 0–100" keyboardType="numeric" value={markInput} onChangeText={setMarkInput} />
          </View>
          <Pressable style={[styles.primaryButton, { alignSelf: 'flex-end', minWidth: 110 }]} onPress={upsertSubject}>
            <Text style={styles.primaryButtonText}>Add / update</Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.card}>
        <Text style={styles.h3}>Target institution for verified APS</Text>
        <TextInput style={styles.input} placeholder="Filter 26 public universities…" value={uniFilter} onChangeText={setUniFilter} />
        <View style={styles.chipRow}>
          {universities.filter((uni) => `${uni.short} ${uni.name}`.toLowerCase().includes(uniFilter.toLowerCase())).map((uni) => (
            <Pressable key={uni.id} onPress={() => setProfile((prev) => ({ ...prev, targetUniversity: uni.id }))} style={[styles.chip, profile.targetUniversity === uni.id && styles.chipActive]}>
              <Text style={profile.targetUniversity === uni.id ? styles.chipTextActive : styles.chipText}>{uni.short}{uni.method === 'pending' ? ' · pending' : ''}</Text>
            </Pressable>
          ))}
        </View>
        {targetUni && (
          <Text style={styles.body}>
            Selected: {targetUni.name}.{'\n'}
            {targetUni.method === 'pending' ? 'Method pending verification in Bokamoso — the server will return review-only and will not calculate an APS.' : `Scale note: ${targetUni.scaleLabel ?? 'institution-specific method'}${typeof targetUni.max === 'number' ? ` (max ${targetUni.max})` : ''}`}
          </Text>
        )}
        {showServerAps ? (
          <>
            <Pressable style={[styles.primaryButton, apsBusy && { opacity: 0.6 }]} disabled={apsBusy} onPress={requestServerAps}>
              <Text style={styles.primaryButtonText}>{apsBusy ? 'Checking verified server engine…' : 'Get server-verified institutional APS'}</Text>
            </Pressable>
            {apsNote ? <Text style={styles.warning}>{apsNote}</Text> : null}
            {apsView ? (
              <View style={styles.resultBox}>
                <Text style={styles.h3}>{apsView.university} · {apsView.statusLabel}</Text>
                <Text style={styles.metric}>{apsView.totalDisplay}{apsView.numericScore !== null ? ` / ${apsView.max}` : ''}</Text>
                {apsView.counted.length ? <Text style={styles.body}>Counted: {apsView.counted.map((row) => `${subjectLabel(row.subject)} ${row.mark}% (${row.points})`).join(', ')}</Text> : null}
                {apsView.warnings.slice(0, 5).map((note, index) => <Text key={index} style={styles.muted}>• {note}</Text>)}
              </View>
            ) : null}
          </>
        ) : (
          <Text style={styles.muted}>Explorer is for subject and pathway discovery and does not foreground an institutional APS calculator. Open Bokamoso Planner for application-focused verified APS checks.</Text>
        )}
      </View>

      <View style={styles.card}>
        <Text style={styles.h3}>Local 7-point reference (not institutional APS)</Text>
        <Text style={styles.metric}>{localProjection.total} / {localProjection.max}</Text>
        <Text style={styles.muted}>{localProjection.qualifyingSubjects} non-LO subjects entered · {localProjection.disclaimer}</Text>

        <Text style={[styles.h3, { marginTop: 12 }]}>National NSC pattern projection (separate from APS)</Text>
        <Text style={styles.muted}>Uses up to the first 7 marked subjects and an explicit LOIT choice — never assumes English.</Text>
        <View style={styles.chipRow}>
          {languageChoices.map((subject) => (
            <Pressable key={subject} onPress={() => setLoit(subject)} style={[styles.chip, loit === subject && styles.chipActive]}>
              <Text style={loit === subject ? styles.chipTextActive : styles.chipText}>{subjectLabel(subject)}</Text>
            </Pressable>
          ))}
          {!languageChoices.length ? <Text style={styles.muted}>Enter a language subject mark above to choose your LOIT.</Text> : null}
        </View>
        <Text style={styles.body}>{nscProjection.highestPattern}</Text>
        {nscProjection.categories.map((cat) => <Text key={cat.id} style={styles.muted}>• {cat.label}: {cat.reason}</Text>)}
      </View>
    </View>
  );

  const renderCatalogue = (kind: 'courses' | 'tvet' | 'careers') => (
    <View>
      <TextInput style={styles.input} placeholder={`Search ${kind === 'courses' ? 'university programmes' : kind === 'tvet' ? 'TVET offerings' : 'careers'}…`} value={query} onChangeText={setQuery} />
      {kind === 'tvet' ? (
        <View style={styles.card}>
          <Text style={styles.label}>Source status</Text>
          <View style={styles.chipRow}>
            {([
              ['non-discovery', 'Non-discovery (default)'],
              ['officially-listed', 'Current official page'],
              ['historical-listing', 'Older / profile source'],
              ['discovery-lead', 'Unverified discovery lead'],
            ] as const).map(([value, label]) => (
              <Pressable key={value} onPress={() => setTvetStatus(value)} style={[styles.chip, tvetStatus === value && styles.chipActive]}>
                <Text style={tvetStatus === value ? styles.chipTextActive : styles.chipText}>{label}</Text>
              </Pressable>
            ))}
          </View>
          <Text style={styles.label}>Province</Text>
          <View style={styles.chipRow}>
            <Pressable onPress={() => setProvince('')} style={[styles.chip, !province && styles.chipActive]}><Text style={!province ? styles.chipTextActive : styles.chipText}>All</Text></Pressable>
            {PROVINCES.map((prov) => <Pressable key={prov} onPress={() => setProvince(prov)} style={[styles.chip, province === prov && styles.chipActive]}><Text style={province === prov ? styles.chipTextActive : styles.chipText}>{prov}</Text></Pressable>)}
          </View>
          <Text style={styles.muted}>A listing never proves a campus intake is open. Historical listings and discovery leads are never labelled current.</Text>
        </View>
      ) : null}
      <Text style={styles.statusLine}>{listLoading ? 'Loading… ' : ''}{listStatus}</Text>
      {records.map((item, index) => {
        const saved = savedFromCatalogue(item, kind, index);
        const isSaved = savedItems.some((row) => row.id === saved.id);
        const url = itemUrlOf(item);
        return (
          <View key={`${saved.id}-${index}`} style={styles.card}>
            <Text style={styles.h3}>{saved.title}</Text>
            {saved.subtitle ? <Text style={styles.muted}>{saved.subtitle}</Text> : null}
            {typeof item.thresholdDescription === 'string' && item.thresholdDescription ? (
              <Text style={styles.body}>{item.thresholdDescription}</Text>
            ) : typeof item.minAps === 'number' && item.minAps > 0 && item.scoreType !== 'not-calculated' ? (
              <Text style={styles.badge}>Published minimum reference: APS {item.minAps}</Text>
            ) : kind === 'courses' ? (
              <Text style={styles.muted}>No single numeric APS floor stated — check faculty/non-APS selection details on official source.</Text>
            ) : null}
            {typeof item.methodNote === 'string' ? <Text style={styles.muted} numberOfLines={4}>{String(item.methodNote)}</Text> : null}
            {typeof item.summary === 'string' ? <Text style={styles.body}>{item.summary}</Text> : null}
            <View style={styles.inlineButtons}>
              <Pressable style={styles.secondaryButton} onPress={() => toggleSaveItem(saved)}>
                <Text style={styles.secondaryButtonText}>{isSaved ? 'Saved ✓ (remove)' : '+ Save to my list'}</Text>
              </Pressable>
              {url ? <Pressable style={styles.outlineButton} onPress={() => void openExternal(url)}><Text style={styles.secondaryButtonText}>Official source ↗</Text></Pressable> : null}
            </View>
          </View>
        );
      })}
    </View>
  );

  const renderSaved = () => {
    const comparedItems = savedItems.filter((item) => compareIds.includes(item.id));
    const comparison = compareOffers(comparedItems);
    return (
      <View>
        <View style={styles.card}>
          <Text style={styles.h2}>Saved shortlist ({savedItems.length})</Text>
          <Text style={styles.muted}>Saved in device SecureStore. Select up to four items to compare published entry details side by side. Private export omits marks unless you opt in below.</Text>
          {savedItems.length === 0 ? <Text style={styles.body}>Nothing saved yet. Add courses, TVET offerings or careers from their tabs above.</Text> : null}
          {savedItems.map((item) => (
            <View key={item.id} style={styles.subjectRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.body}>{item.title}</Text>
                <Text style={styles.muted}>{item.subtitle}</Text>
                <View style={styles.inlineButtons}>
                  <Pressable onPress={() => toggleCompareItem(item.id)} style={styles.outlineButton}>
                    <Text style={styles.link}>{compareIds.includes(item.id) ? 'Comparing ✓' : 'Compare'}</Text>
                  </Pressable>
                  {item.url ? <Pressable onPress={() => void openExternal(item.url)} style={styles.outlineButton}><Text style={styles.link}>Source</Text></Pressable> : null}
                  <Pressable onPress={() => toggleSaveItem(item)} style={styles.outlineButton}><Text style={styles.link}>Remove</Text></Pressable>
                </View>
              </View>
            </View>
          ))}
        </View>
        {comparison.length > 0 ? (
          <View style={styles.card}>
            <Text style={styles.h2}>Comparison ({comparison.length} of 4 max)</Text>
            {comparison.map((row) => (
              <View key={row.id} style={styles.resultBox}>
                <Text style={styles.h3}>{row.title}</Text>
                <Text style={styles.muted}>{row.institution} · {row.sourceLabel}</Text>
                <Text style={styles.body}>{row.thresholdLabel}</Text>
              </View>
            ))}
          </View>
        ) : null}
        <View style={styles.card}>
          <Text style={styles.h2}>Privacy & export</Text>
          <Pressable onPress={() => setIncludeMarksInPdf((value) => !value)} style={styles.toggleRow}>
            <Text style={styles.body}>Include my marks in exported PDF: {includeMarksInPdf ? 'Yes (opted in)' : 'No (default)'}</Text>
          </Pressable>
          <Pressable style={styles.primaryButton} onPress={exportPdf}><Text style={styles.primaryButtonText}>Export summary PDF</Text></Pressable>
          <Pressable style={styles.outlineButton} onPress={() => void openExternal(CAO_LINK)}><Text style={styles.secondaryButtonText}>Open official CAO application portal ↗</Text></Pressable>
          <Pressable style={styles.outlineButton} onPress={() => void openExternal('https://www.nsfas.org.za/')}><Text style={styles.secondaryButtonText}>Open official NSFAS website ↗</Text></Pressable>
          <Pressable style={[styles.outlineButton, { borderColor: '#b23b3b' }]} onPress={deletePrivateData}><Text style={[styles.secondaryButtonText, { color: '#b23b3b' }]}>Delete my private data on this device</Text></Pressable>
          {statusMessage ? <Text style={styles.statusLine}>{statusMessage}</Text> : null}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={[styles.header, { backgroundColor: isPlanner ? '#14213d' : '#0f4c5c' }]}>
          <Text style={styles.brand}>{isPlanner ? 'Bokamoso Planner' : 'Bokamoso Explorer'}</Text>
          <Text style={styles.tagline}>{isPlanner ? 'Marks, verified server APS, shortlists and application planning' : 'Careers, subjects, university and TVET pathways'}</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {statusMessage && tab !== 'shortlist' ? <Text style={styles.statusLine}>{statusMessage}</Text> : null}

          {tab === 'home' ? (
            <View>
              <View style={styles.card}>
                <Text style={styles.h2}>{isPlanner ? 'Plan applications from verified information' : 'Discover a route that fits you'}</Text>
                <Text style={styles.body}>{isPlanner
                  ? 'Enter your marks privately, run the same verified server APS engine used by the website, save programmes and TVET options, compare entry details and keep application dates and links together.'
                  : 'Explore careers and qualifications across universities and South Africa’s public TVET colleges. Subjects and interests guide suggestions — no unverified APS formula is ever guessed.'}</Text>
                <View style={styles.inlineButtons}>
                  <Pressable style={styles.primaryButton} onPress={() => setTab(isPlanner ? 'plan' : 'careers')}><Text style={styles.primaryButtonText}>{isPlanner ? 'Enter or update marks' : 'Explore careers'}</Text></Pressable>
                  <Pressable style={styles.outlineButton} onPress={() => setTab(isPlanner ? 'shortlist' : 'courses')}><Text style={styles.secondaryButtonText}>{isPlanner ? `Saved (${savedItems.length})` : 'Browse courses'}</Text></Pressable>
                </View>
              </View>
              {isPlanner ? (
                <View style={styles.card}>
                  <Text style={styles.h3}>Your planning snapshot</Text>
                  <Text style={styles.body}>Saved options: {savedItems.length} · Non-LO subjects entered: {profile.subjects.filter((row) => row.mark !== '' && row.subject !== 'life-orientation').length}</Text>
                  <Text style={styles.muted}>Target institution: {targetUni?.name ?? 'not chosen yet (select under Marks)'}</Text>
                  <Pressable style={styles.secondaryButton} onPress={() => setTab('shortlist')}><Text style={styles.secondaryButtonText}>Open shortlist & PDF export</Text></Pressable>
                </View>
              ) : (
                <View style={styles.card}>
                  <Text style={styles.h3}>Interests to explore</Text>
                  <Text style={styles.muted}>Pick interests to see matching career suggestions below. Tap a career to open its detail page from our verified API or read its summary here.</Text>
                  <View style={styles.chipRow}>
                    {MOBILE_INTERESTS.map((interest) => {
                      const active = profile.interests.includes(interest);
                      return (
                        <Pressable key={interest} onPress={() => setProfile((prev) => ({ ...prev, interests: active ? prev.interests.filter((item) => item !== interest) : [...prev.interests, interest] }))} style={[styles.chip, active && styles.chipActive]}>
                          <Text style={active ? styles.chipTextActive : styles.chipText}>{interest}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  <InterestCareerPreview interests={profile.interests} baseUrl={baseUrl} />
                </View>
              )}
            </View>
          ) : null}

          {(tab === 'courses' || tab === 'tvet' || tab === 'careers') && renderCatalogue(tab)}
          {tab === 'plan' && renderProfileEditor(isPlanner)}
          {tab === 'shortlist' && renderSaved()}
          {tab === 'guide' && <GuidePanel apiUrl={baseUrl} profile={profile} />}
        </ScrollView>
        <View style={styles.tabBar}>
          {tabs.map((t) => (
            <Pressable key={t.id} onPress={() => setTab(t.id)} style={[styles.tabItem, tab === t.id && styles.tabActive]} accessibilityRole="tab" accessibilityState={{ selected: tab === t.id }}>
              <Text style={[styles.tabLabel, tab === t.id && styles.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function InterestCareerPreview({ interests, baseUrl }: { interests: string[]; baseUrl: string }) {
  const [rows, setRows] = useState<ApiCareer[]>([]);
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!baseUrl || !interests.length) { setRows([]); setNote(''); return; }
    let active = true;
    cachedPublicGet<{ data: ApiCareer[] }>({
      fetchImpl: fetch as unknown as Parameters<typeof cachedPublicGet>[0]['fetchImpl'],
      cache: AsyncStorage,
      key: `${PUBLIC_CACHE_PREFIX}careers-top`,
      url: `${baseUrl}/api/v1/careers?limit=60`,
      validate: isEnvelope,
    }).then(({ data, warning }) => {
      if (!active) return;
      const matched = (data.data || []).filter((career) => interests.some((interest) => `${career.title} ${career.category} ${career.summary}`.toLowerCase().includes(interest.split(' ')[0].toLowerCase().replace('&', ''))));
      setRows((matched.length ? matched : data.data || []).slice(0, 5));
      setNote(warning ?? '');
    }).catch(() => {
      if (active) { setRows([]); setNote('Connect to the Bokamoso server once to load career profiles for interest previews.'); }
    });
    return () => { active = false; };
  }, [baseUrl, interests.join('|')]);

  if (!interests.length) return null;
  return (
    <View style={{ marginTop: 10 }}>
      {note ? <Text style={styles.statusLine}>{note}</Text> : null}
      {rows.map((career) => (
        <View key={career.id} style={styles.resultBox}>
          <Text style={styles.h3}>{career.title}</Text>
          <Text style={styles.muted}>{career.category}</Text>
          {career.summary ? <Text style={styles.body}>{career.summary}</Text> : null}
        </View>
      ))}
    </View>
  );
}

function GuidePanel({ apiUrl, profile }: { apiUrl: string; profile: LearnerProfile }) {
  const [question, setQuestion] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; text: string }[]>([]);
  const [answer, setAnswer] = useState<string | null>(null);
  const [sources, setSources] = useState<{ label: string; url: string }[]>([]);
  const [meta, setMeta] = useState('');

  const ask = async () => {
    const message = question.trim();
    if (message.length < 3) return;
    setBusy(true);
    try {
      if (!apiUrl) throw new Error('Guide server URL is not configured in this mobile build.');
      const converted = learnerForAps(profile);
      const safeSubjects = 'subjects' in converted ? converted.subjects : [];
      const payload = {
        message,
        history: consent ? history.slice(-10) : [],
        consentToUseMarks: consent,
        profile: {
          grade: consent ? profile.grade : undefined,
          interests: consent ? profile.interests : [],
          subjects: consent ? safeSubjects : [],
        },
        selectedUniversityIds: consent && profile.targetUniversity ? [profile.targetUniversity] : [],
      };
      const raw = await fetchJsonWithTimeout(fetch as unknown as Parameters<typeof fetchJsonWithTimeout>[0], `${apiUrl}/api/guide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
      }, 30000);
      const mapped = mapServerGuideResponse(raw);
      setAnswer(mapped.text);
      setSources(mapped.sources);
      setMeta(mapped.mode === 'ai-model' ? 'AI-assisted answer grounded in verified platform records' : 'Verified-data retrieval fallback (not a live AI model answer)');
      setHistory((prev) => [...prev, { role: 'user' as const, text: message }, { role: 'assistant' as const, text: mapped.text }].slice(-12));
      setQuestion('');
    } catch (error) {
      setAnswer(`${error instanceof Error ? error.message : 'Guide unavailable'} You can still browse verified public lists and official links on this device.`);
      setSources([{ label: 'CAO official portal', url: CAO_LINK }, { label: 'DHET official website', url: 'https://www.dhet.gov.za/' }]);
      setMeta('Offline / error fallback — no live model response received');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.h2}>Bokamoso Guide</Text>
      <Text style={styles.muted}>Grounded in verified platform records. Never guarantees admission or invents APS formulas. Your saved grade, marks, interests and earlier chat messages are excluded unless consent is switched on. The current question is still sent so Guide can answer it, so do not type marks into the question while consent is off.</Text>
      <Pressable onPress={() => setConsent((value) => !value)} style={styles.toggleRow}>
        <Text style={styles.body}>Share my marks with this Guide request: {consent ? 'Yes (consent on)' : 'No (default)'}</Text>
      </Pressable>
      <TextInput style={[styles.input, { minHeight: 96, textAlignVertical: 'top' }]} multiline placeholder="Ask about APS, TVET routes, careers or comparisons…" value={question} onChangeText={setQuestion} />
      <Pressable style={[styles.primaryButton, busy && { opacity: 0.6 }]} disabled={busy} onPress={ask}>
        <Text style={styles.primaryButtonText}>{busy ? 'Checking verified sources…' : 'Ask Guide'}</Text>
      </Pressable>
      {meta ? <Text style={styles.statusLine}>{meta}</Text> : null}
      {answer ? <Text style={styles.body}>{answer}</Text> : null}
      {sources.map((source) => (
        <Pressable key={source.url} onPress={() => void openExternal(source.url)} style={styles.sourceLink}>
          <Text style={styles.link}>{source.label} ↗</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f5f7fa' },
  header: { paddingHorizontal: 18, paddingVertical: 16 },
  brand: { color: '#ffffff', fontSize: 21, fontWeight: '700' },
  tagline: { color: '#e3edf2', fontSize: 12, marginTop: 4 },
  content: { padding: 14, paddingBottom: 32 },
  card: { backgroundColor: '#ffffff', borderRadius: 16, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: '#e1e6ef' },
  h2: { fontSize: 19, fontWeight: '700', color: '#14213d', marginBottom: 8 },
  h3: { fontSize: 16, fontWeight: '700', color: '#14213d', marginBottom: 5 },
  label: { fontSize: 13, fontWeight: '700', color: '#27324a', marginBottom: 6 },
  body: { fontSize: 15, lineHeight: 22, color: '#27324a', marginBottom: 6 },
  muted: { fontSize: 13, lineHeight: 19, color: '#4e586e', marginBottom: 6 },
  metric: { fontSize: 34, fontWeight: '800', color: '#0b6e4f', marginVertical: 4 },
  warning: { color: '#8a4b08', fontSize: 14, lineHeight: 20, marginVertical: 8 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#c6cfdd', borderRadius: 10, paddingHorizontal: 12, minHeight: 48, paddingVertical: 10, marginBottom: 8, fontSize: 15, color: '#14213d' },
  inlineInputs: { flexDirection: 'row', gap: 10, alignItems: 'flex-end' },
  inlineButtons: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  primaryButton: { backgroundColor: '#0b6e4f', borderRadius: 10, minHeight: 48, paddingHorizontal: 14, paddingVertical: 12, alignItems: 'center', justifyContent: 'center', marginTop: 6, marginBottom: 4 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  secondaryButton: { backgroundColor: '#eaf6f0', borderRadius: 10, minHeight: 44, paddingHorizontal: 14, paddingVertical: 10, alignItems: 'center', justifyContent: 'center' },
  secondaryButtonText: { color: '#0b6e4f', fontWeight: '700', fontSize: 13 },
  outlineButton: { borderColor: '#0b6e4f', borderWidth: 1, borderRadius: 10, minHeight: 44, paddingHorizontal: 12, paddingVertical: 10, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  smallButton: { minHeight: 44, paddingHorizontal: 8, justifyContent: 'center' },
  subjectRow: { borderBottomWidth: 1, borderBottomColor: '#edf0f6', paddingVertical: 8 },
  badge: { backgroundColor: '#eaf6f0', color: '#0b6e4f', fontWeight: '700', fontSize: 13, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, overflow: 'hidden' },
  resultBox: { backgroundColor: '#f3f8f6', borderRadius: 12, padding: 12, marginTop: 10 },
  toggleRow: { paddingVertical: 10, minHeight: 44 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  chip: { borderWidth: 1, borderColor: '#c6cfdd', borderRadius: 20, minHeight: 40, justifyContent: 'center', paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#14213d', borderColor: '#14213d' },
  chipText: { fontSize: 12, color: '#27324a' },
  chipTextActive: { fontSize: 12, color: '#fff', fontWeight: '600' },
  statusLine: { fontSize: 12, lineHeight: 18, color: '#45506b', marginVertical: 8, fontStyle: 'italic' },
  link: { color: '#0b5cad', fontSize: 13, fontWeight: '600' },
  sourceLink: { paddingVertical: 10, minHeight: 44 },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#dfe4ee' },
  tabItem: { flex: 1, minHeight: 52, paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
  tabActive: { borderTopWidth: 3, borderTopColor: '#0b6e4f' },
  tabLabel: { fontSize: 11, color: '#5b6478', fontWeight: '600' },
  tabLabelActive: { color: '#0b6e4f' },
});

// Type-only imports used for public catalogue shapes in annotations.
export type { ApiUniversity, SubjectRow };
