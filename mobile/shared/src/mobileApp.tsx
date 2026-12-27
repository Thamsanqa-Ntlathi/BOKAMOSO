import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyboardAvoidingView, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import {
  EMPTY_PROFILE, assessReadiness, buildNscProjection, compareOffers, computeMobileAps,
  type LearnerProfile,
} from './core';

const PROFILE_KEY = 'bokamoso.private.learner-profile.v1';
const SHORTLIST_KEY = 'bokamoso.private.shortlist.v1';
const PUBLIC_CACHE_PREFIX = 'bokamoso.public-cache.';

type Tab = 'home' | 'courses' | 'tvet' | 'careers' | 'plan' | 'guide' | 'account';
interface Props { variant: 'explorer' | 'planner'; apiUrl: string }
interface RemoteRecord { id?: string; name?: string; institution?: string; uni?: string; college?: string; slug?: string; apsMin?: number; apsScore?: number; qualificationType?: string; nqfLevel?: number; minimumAps?: number; [key: string]: unknown }

function uniqueId(item: RemoteRecord, fallback: string) {
  return String(item.id ?? `${item.uni ?? item.institution ?? item.college ?? 'item'}-${item.name ?? item.slug ?? fallback}`);
}

async function cachedPublicGet(apiUrl: string, path: string): Promise<{ data: unknown; cachedAt?: string; offline: boolean }> {
  const key = PUBLIC_CACHE_PREFIX + path;
  try {
    const response = await fetch(`${apiUrl}${path}`, { headers: { Accept: 'application/json' } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const envelope = JSON.stringify({ savedAt: new Date().toISOString(), data });
    await AsyncStorage.setItem(key, envelope);
    return { data, offline: false };
  } catch {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw) as { savedAt: string; data: unknown };
      return { data: parsed.data, cachedAt: parsed.savedAt, offline: true };
    }
    throw new Error('This public list is unavailable offline and has not been cached on this device yet.');
  }
}

function recordsOf(payload: unknown, keys: string[]): RemoteRecord[] {
  if (Array.isArray(payload)) return payload as RemoteRecord[];
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const key of keys) if (Array.isArray(obj[key])) return obj[key] as RemoteRecord[];
    if (obj.data && typeof obj.data === 'object') return recordsOf(obj.data, keys);
  }
  return [];
}

function labelOf(item: RemoteRecord) {
  return String(item.name ?? item.title ?? 'Unnamed record');
}
function sublabelOf(item: RemoteRecord) {
  return [item.institution, item.uni, item.college, item.qualificationType, item.nqfLevel ? `NQF ${item.nqfLevel}` : undefined]
    .filter(Boolean).join(' · ');
}

export function MobileExperience({ variant, apiUrl }: Props) {
  const isPlanner = variant === 'planner';
  const [tab, setTab] = useState<Tab>('home');
  const [profile, setProfile] = useState<LearnerProfile>(EMPTY_PROFILE);
  const [hydrated, setHydrated] = useState(false);
  const [shortlist, setShortlist] = useState<string[]>([]);
  const [subjectDraft, setSubjectDraft] = useState('');
  const [markDraft, setMarkDraft] = useState('');
  const [loit, setLoit] = useState(true);
  const [nscProjection, setNscProjection] = useState(false);
  const [apsResult, setApsResult] = useState<{ university: string; methodName: string; total: number; status: string; warnings: string[]; snapshotVersion?: string } | null>(null);
  const [apsError, setApsError] = useState<string | null>(null);
  const [apsBusy, setApsBusy] = useState(false);
  const [query, setQuery] = useState('');
  const [records, setRecords] = useState<RemoteRecord[]>([]);
  const [listStatus, setListStatus] = useState<string>('');
  const [tvetStatus, setTvetStatus] = useState<'all' | 'official-current' | 'historical' | 'discovery-lead'>('all');
  const [collegeFilter, setCollegeFilter] = useState('');
  const [statusMessage, setStatusMessage] = useState('');

  useEffect(() => {
    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(PROFILE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw) as LearnerProfile;
          setProfile({ ...EMPTY_PROFILE, ...parsed, subjects: Array.isArray(parsed.subjects) ? parsed.subjects : [] });
        }
        const savedShortlist = await SecureStore.getItemAsync(SHORTLIST_KEY);
        if (savedShortlist) setShortlist(JSON.parse(savedShortlist));
      } catch {
        setStatusMessage('Private device storage could not be read. New changes remain in this session only until storage is available.');
      } finally {
        setHydrated(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    SecureStore.setItemAsync(PROFILE_KEY, JSON.stringify(profile)).catch(() => {
      setStatusMessage('Could not persist the private profile to secure device storage.');
    });
  }, [profile, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    SecureStore.setItemAsync(SHORTLIST_KEY, JSON.stringify(shortlist)).catch(() => undefined);
  }, [shortlist, hydrated]);

  useEffect(() => {
    if (!['courses', 'tvet', 'careers'].includes(tab)) return;
    let active = true;
    const path = tab === 'courses' ? '/api/v1/universities' : tab === 'tvet' ? '/api/v1/tvet' : '/api/v1/careers';
    setListStatus('Loading verified server snapshot…');
    cachedPublicGet(apiUrl, path).then(({ data, offline, cachedAt }) => {
      if (!active) return;
      const items = recordsOf(data, ['universities', 'institutions', 'courses', 'programmes', 'offerings', 'items', 'careers', 'results', 'colleges']);
      const flat = items.length && tab !== 'tvet' ? items : items;
      setRecords(flat);
      setListStatus(offline ? `Offline: showing public cache saved ${cachedAt ? new Date(cachedAt).toLocaleString() : 'earlier'}.` : `Live verified snapshot loaded (${items.length} records).`);
    }).catch(error => {
      if (!active) return;
      setRecords([]);
      setListStatus(`${error instanceof Error ? error.message : 'List unavailable'} Nothing has been invented to fill the list.`);
    });
    return () => { active = false; };
  }, [tab, apiUrl]);

  const localProjection = useMemo(() => computeMobileAps(profile.subjects, 'NSC_STANDARD'), [profile.subjects]);
  const nscBand = useMemo(() => buildNscProjection(profile.subjects, loit), [profile.subjects, loit]);
  const filteredRecords = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return records.filter(item => {
      if (tab === 'tvet' && tvetStatus !== 'all') {
        const status = String(item.listingStatus ?? item.status ?? '');
        if (status !== tvetStatus) return false;
      }
      if (tab === 'tvet' && collegeFilter.trim() && !String(item.college ?? item.institution ?? '').toLowerCase().includes(collegeFilter.trim().toLowerCase())) return false;
      return !needle || `${labelOf(item)} ${sublabelOf(item)} ${String(item.career ?? '')} ${String(item.description ?? '')}`.toLowerCase().includes(needle);
    }).slice(0, 120);
  }, [records, query, tab, tvetStatus, collegeFilter]);

  const addSubject = () => {
    const name = subjectDraft.trim();
    const mark = Number(markDraft);
    if (!name || !Number.isFinite(mark) || mark < 0 || mark > 100) {
      setStatusMessage('Enter a subject name and a mark between 0 and 100 (7-point Life Orientation is excluded from APS where required).');
      return;
    }
    setProfile(prev => ({ ...prev, subjects: [...prev.subjects.filter(s => s.name.toLowerCase() !== name.toLowerCase()), { name, mark, isLifeOrientation: /life orientation/i.test(name) }] }));
    setSubjectDraft('');
    setMarkDraft('');
    setStatusMessage('Subject saved privately on this device.');
  };

  const requestServerAps = async () => {
    setApsBusy(true);
    setApsError(null);
    try {
      const response = await fetch(`${apiUrl}/api/v1/aps`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ universityId: profile.targetUniversity || undefined, subjects: profile.subjects.map(s => ({ name: s.name, mark: s.mark })) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? data?.message ?? 'Server APS calculation unavailable. Local score is shown separately and is not presented as an institutional result.');
      const result = data.result ?? data.data ?? data;
      const snapshot = {
        university: String(result.universityName ?? result.university ?? profile.targetUniversity ?? 'Selected institution'),
        methodName: String(result.methodName ?? result.method ?? result.methodId ?? 'Verified method'),
        total: Number(result.total ?? result.score ?? result.aps ?? 0),
        status: String(result.status ?? result.eligibilityStatus ?? (result.eligible === true ? 'meets-minimum' : result.eligible === false ? 'below-published-minimum' : 'review-required')),
        warnings: Array.isArray(result.warnings) ? result.warnings.map(String) : [],
        snapshotVersion: data.meta?.snapshotVersion ?? data.snapshotVersion,
      };
      setApsResult(snapshot);
      await AsyncStorage.setItem('bokamoso.public-cache.last-aps', JSON.stringify({ profileFingerprint: JSON.stringify(profile.subjects), result: snapshot }));
    } catch (error) {
      setApsResult(null);
      try {
        const cachedRaw = await AsyncStorage.getItem('bokamoso.public-cache.last-aps');
        const cached = cachedRaw ? JSON.parse(cachedRaw) as { profileFingerprint: string; result: NonNullable<typeof apsResult> } : null;
        if (cached && cached.profileFingerprint === JSON.stringify(profile.subjects)) {
          setApsResult(cached.result);
          setApsError(`Offline: showing the last server-verified APS result for this exact subject set (${error instanceof Error ? error.message : 'network error'}).`);
          setApsBusy(false);
          return;
        }
      } catch { /* fall through */ }
      setApsError(`${error instanceof Error ? error.message : 'Network unavailable'} Showing only the clearly labelled local NSC scale estimate below.`);
    } finally {
      setApsBusy(false);
    }
  };

  const toggleShortlist = (id: string) => {
    setShortlist(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const exportPlan = async () => {
    const html = `<html><body style="font-family:sans-serif"><h1>Bokamoso ${isPlanner ? 'Planner' : 'Explorer'} summary</h1><p>Generated ${new Date().toISOString()}</p><p>This summary is informational and is not an admission offer or a university-issued APS result.</p><h2>Subjects</h2><ul>${profile.subjects.map(s => `<li>${s.name}: ${s.mark}${s.isLifeOrientation ? ' (Life Orientation)' : ''}</li>`).join('')}</ul><h2>Shortlist (${shortlist.length})</h2><ul>${shortlist.map(id => `<li>${id.replace(/</g, '&lt;')}</li>`).join('')}</ul></body></html>`;
    try {
      const { uri } = await Print.printToFileAsync({ html });
      if (await Sharing.isAvailableAsync()) await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Export Bokamoso summary' });
      else setStatusMessage(`PDF created on device: ${uri}`);
    } catch {
      setStatusMessage('PDF export is unavailable on this device.');
    }
  };

  const tabs: { id: Tab; label: string }[] = isPlanner
    ? [{ id: 'home', label: 'Plan' }, { id: 'courses', label: 'Courses' }, { id: 'tvet', label: 'TVET' }, { id: 'guide', label: 'Guide' }, { id: 'account', label: 'Data' }]
    : [{ id: 'home', label: 'Explore' }, { id: 'courses', label: 'Courses' }, { id: 'tvet', label: 'TVET' }, { id: 'careers', label: 'Careers' }, { id: 'plan', label: 'Profile' }, { id: 'guide', label: 'Guide' }];

  const showProfileEditor = tab === 'plan' || (tab === 'home' && isPlanner) || tab === 'account';

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <View style={styles.header}>
          <Text style={styles.brand}>{isPlanner ? 'Bokamoso Planner' : 'Bokamoso Explorer'}</Text>
          <Text style={styles.tagline}>{isPlanner ? 'Private profile, verified APS and application plan' : 'Discover programmes, TVET routes and careers'}</Text>
        </View>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {tab === 'home' && !isPlanner ? (
            <>
              <View style={styles.card}>
                <Text style={styles.h2}>Evidence-first pathway discovery</Text>
                <Text style={styles.body}>Browse university programmes, TVET offerings across South Africa's public colleges and 37 career profiles. Published APS minimums are distinguished from estimates, historical listings and unverified institutions.</Text>
                <Pressable style={styles.primaryButton} onPress={() => setTab('courses')}><Text style={styles.primaryButtonText}>Browse programmes</Text></Pressable>
              </View>
              <View style={styles.card}>
                <Text style={styles.h3}>Local NSC scale estimate (not institutional APS)</Text>
                <Text style={styles.metric}>{localProjection.total}</Text>
                <Text style={styles.muted}>{localProjection.qualifyingSubjects} qualifying subjects · 7-point scale excluding Life Orientation</Text>
                <Pressable style={styles.secondaryButton} onPress={() => setTab('plan')}><Text style={styles.secondaryButtonText}>Edit my marks privately</Text></Pressable>
              </View>
            </>
          ) : null}

          {showProfileEditor ? (
            <View style={styles.card}>
              <Text style={styles.h2}>Private subject profile</Text>
              <Text style={styles.muted}>Stored in device SecureStore. Marks are never sent to the AI Guide unless you separately consent inside a guide request.</Text>
              {profile.subjects.length === 0 ? <Text style={styles.body}>No subjects yet. Add your NSC subjects and marks below.</Text> : null}
              {profile.subjects.map((s, index) => (
                <View key={`${s.name}-${index}`} style={styles.subjectRow}>
                  <Text style={styles.body}>{s.name}{s.isLifeOrientation ? ' (LO)' : ''}</Text>
                  <Text style={styles.badge}>{s.mark}%</Text>
                  <Pressable onPress={() => setProfile(prev => ({ ...prev, subjects: prev.subjects.filter((_, i) => i !== index) }))}><Text style={styles.link}>Remove</Text></Pressable>
                </View>
              ))}
              <View style={styles.inlineInputs}>
                <TextInput style={[styles.input, { flex: 2 }]} placeholder="Subject (e.g. Mathematics)" value={subjectDraft} onChangeText={setSubjectDraft} />
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Mark" keyboardType="numeric" value={markDraft} onChangeText={setMarkDraft} />
              </View>
              <Pressable style={styles.primaryButton} onPress={addSubject}><Text style={styles.primaryButtonText}>Add or update subject</Text></Pressable>
              <View style={styles.inlineInputs}>
                <TextInput style={[styles.input, { flex: 1 }]} placeholder="Target institution ID (optional, e.g. uct)" value={profile.targetUniversity} onChangeText={t => setProfile(prev => ({ ...prev, targetUniversity: t }))} autoCapitalize="none" />
              </View>
              <Pressable style={[styles.primaryButton, apsBusy && { opacity: 0.6 }]} disabled={apsBusy} onPress={requestServerAps}><Text style={styles.primaryButtonText}>{apsBusy ? 'Checking server…' : 'Get server-verified APS'}</Text></Pressable>
              {apsError ? <Text style={styles.warning}>{apsError}</Text> : null}
              {apsResult ? (
                <View style={styles.resultBox}>
                  <Text style={styles.h3}>Server result: {apsResult.university}</Text>
                  <Text style={styles.metric}>{apsResult.total}</Text>
                  <Text style={styles.body}>{apsResult.methodName} · Status: {apsResult.status}</Text>
                  {apsResult.snapshotVersion ? <Text style={styles.muted}>Snapshot: {apsResult.snapshotVersion}</Text> : null}
                  {apsResult.warnings.map((w, i) => <Text key={i} style={styles.muted}>• {w}</Text>)}
                </View>
              ) : null}
              <View style={styles.resultBox}>
                <Text style={styles.h3}>National NSC pattern projection (separate from university APS)</Text>
                <Pressable style={styles.toggleRow} onPress={() => setLoit(v => !v)}><Text style={styles.body}>LOIT included (7 subjects required): {loit ? 'Yes' : 'No'}</Text></Pressable>
                <Pressable style={styles.toggleRow} onPress={() => setNscProjection(v => !v)}><Text style={styles.body}>Show scenario (illustrative, not DBE certified): {nscProjection ? 'Yes' : 'No'}</Text></Pressable>
                {nscProjection ? <Text style={styles.body}>Scenario band: {JSON.stringify(nscBand).slice(0, 260)}</Text> : null}
              </View>
            </View>
          ) : null}

          {['courses', 'tvet', 'careers'].includes(tab) ? (
            <View>
              <TextInput style={styles.input} placeholder={`Search ${tab}…`} value={query} onChangeText={setQuery} />
              {tab === 'tvet' ? (
                <>
                  <View style={styles.chipRow}>
                    {(['all', 'official-current', 'historical', 'discovery-lead'] as const).map(s => (
                      <Pressable key={s} style={[styles.chip, tvetStatus === s && styles.chipActive]} onPress={() => setTvetStatus(s)}><Text style={tvetStatus === s ? styles.chipTextActive : styles.chipText}>{s}</Text></Pressable>
                    ))}
                  </View>
                  <TextInput style={styles.input} placeholder="Filter by college name…" value={collegeFilter} onChangeText={setCollegeFilter} />
                  <Text style={styles.muted}>Intake availability, campus delivery and teach-out status are separate. Historical listings and discovery leads are never labelled open.</Text>
                </>
              ) : null}
              <Text style={styles.statusLine}>{listStatus}</Text>
              {filteredRecords.map((item, index) => {
                const id = uniqueId(item, String(index));
                const selected = shortlist.includes(id);
                return (
                  <View key={`${id}-${index}`} style={styles.card}>
                    <Text style={styles.h3}>{labelOf(item)}</Text>
                    {sublabelOf(item) ? <Text style={styles.muted}>{sublabelOf(item)}</Text> : null}
                    {item.minimumAps !== undefined || item.apsMin !== undefined ? <Text style={styles.badge}>Published minimum: {String(item.minimumAps ?? item.apsMin)}</Text> : <Text style={styles.muted}>No verified single APS floor — check method, subjects and faculty rules.</Text>}
                    {item.listingStatus ? <Text style={styles.muted}>Listing: {String(item.listingStatus)} · Intake: {String(item.intakeStatus ?? 'not stated')}</Text> : null}
                    <Pressable style={styles.secondaryButton} onPress={() => toggleShortlist(id)}><Text style={styles.secondaryButtonText}>{selected ? 'Remove from shortlist' : 'Add to shortlist'}</Text></Pressable>
                  </View>
                );
              })}
            </View>
          ) : null}

          {tab === 'plan' || tab === 'account' ? (
            <View style={styles.card}>
              <Text style={styles.h2}>Shortlist & private controls</Text>
              <Text style={styles.body}>{shortlist.length} saved items. Readiness for a chosen goal: {assessReadiness(profile.subjects, 0, 0).label}.</Text>
              <Pressable style={styles.secondaryButton} onPress={exportPlan}><Text style={styles.secondaryButtonText}>Export summary PDF</Text></Pressable>
              <Pressable style={styles.secondaryButton} onPress={async () => { await SecureStore.deleteItemAsync(PROFILE_KEY); await SecureStore.deleteItemAsync(SHORTLIST_KEY); setProfile(EMPTY_PROFILE); setShortlist([]); setStatusMessage('Private profile and shortlist deleted from this device.'); }}><Text style={styles.secondaryButtonText}>Delete my private data</Text></Pressable>
              {statusMessage ? <Text style={styles.muted}>{statusMessage}</Text> : null}
            </View>
          ) : null}

          {tab === 'guide' ? <GuidePanel apiUrl={apiUrl} profile={profile} /> : null}
        </ScrollView>
        <View style={styles.tabBar}>
          {tabs.map(t => (
            <Pressable key={t.id} style={[styles.tabItem, tab === t.id && styles.tabActive]} onPress={() => setTab(t.id)}>
              <Text style={[styles.tabLabel, tab === t.id && styles.tabLabelActive]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

function GuidePanel({ apiUrl, profile }: { apiUrl: string; profile: LearnerProfile }) {
  const [question, setQuestion] = useState('');
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [citations, setCitations] = useState<{ title?: string; url?: string }[]>([]);
  const [meta, setMeta] = useState('');

  const ask = async () => {
    if (question.trim().length < 5) return;
    setBusy(true);
    setMeta('');
    try {
      const response = await fetch(`${apiUrl}/api/guide`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          message: question.trim(),
          consentToUseMarks: consent,
          ...(consent ? { subjects: profile.subjects.map(s => ({ name: s.name, mark: s.mark })) } : {}),
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? data?.message ?? 'Guide service unavailable.');
      const result = data.result ?? data.data ?? data;
      setAnswer(String(result.answer ?? result.text ?? result.message ?? 'No answer returned.'));
      setCitations(Array.isArray(result.citations) ? result.citations : Array.isArray(result.sources) ? result.sources : []);
      setMeta(`${result.provider === 'fallback' || result.mode === 'fallback' ? 'Verified local fallback (not an AI model answer)' : 'AI-assisted answer'}${result.snapshotVersion ? ` · Snapshot ${result.snapshotVersion}` : ''}`);
    } catch (error) {
      setAnswer(`${error instanceof Error ? error.message : 'Guide unavailable'} You can still use the programme, TVET and career filters on this device.`);
      setCitations([]);
      setMeta('Fallback guidance — no live model response received');
    } finally {
      setBusy(false);
    }
  };

  return (
    <View style={styles.card}>
      <Text style={styles.h2}>Bokamoso AI Guide</Text>
      <Text style={styles.muted}>Grounded in verified platform records. It cannot guarantee admission or invent APS formulas. Your marks are excluded unless you switch consent on.</Text>
      <Pressable style={styles.toggleRow} onPress={() => setConsent(v => !v)}><Text style={styles.body}>Share my marks with this guide request: {consent ? 'Yes' : 'No'}</Text></Pressable>
      <TextInput style={[styles.input, { minHeight: 96, textAlignVertical: 'top' }]} multiline placeholder="Ask about APS rules, TVET routes or careers…" value={question} onChangeText={setQuestion} />
      <Pressable style={[styles.primaryButton, busy && { opacity: 0.6 }]} disabled={busy} onPress={ask}><Text style={styles.primaryButtonText}>{busy ? 'Checking verified sources…' : 'Ask Guide'}</Text></Pressable>
      {meta ? <Text style={styles.statusLine}>{meta}</Text> : null}
      {answer ? <Text style={styles.body}>{answer}</Text> : null}
      {citations.map((c, i) => <Text key={i} style={styles.link}>{c.title ?? 'Source'}{c.url ? ` — ${c.url}` : ''}</Text>)}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: '#f6f7fb' },
  header: { backgroundColor: '#14213d', paddingHorizontal: 18, paddingVertical: 16 },
  brand: { color: '#ffffff', fontSize: 21, fontWeight: '700' },
  tagline: { color: '#d5def2', fontSize: 12, marginTop: 3 },
  content: { padding: 14, paddingBottom: 28 },
  card: { backgroundColor: '#ffffff', borderRadius: 14, padding: 14, marginBottom: 12, borderWidth: 1, borderColor: '#e2e6ef' },
  h2: { fontSize: 18, fontWeight: '700', color: '#14213d', marginBottom: 8 },
  h3: { fontSize: 15, fontWeight: '700', color: '#14213d', marginBottom: 4 },
  body: { fontSize: 14, lineHeight: 20, color: '#27324a', marginBottom: 6 },
  muted: { fontSize: 12, lineHeight: 18, color: '#5b6478', marginBottom: 6 },
  metric: { fontSize: 34, fontWeight: '800', color: '#0b6e4f' },
  warning: { color: '#8a4b08', fontSize: 13, marginVertical: 6 },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#cfd6e4', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 10, marginBottom: 8, fontSize: 14 },
  inlineInputs: { flexDirection: 'row', gap: 8 },
  primaryButton: { backgroundColor: '#0b6e4f', borderRadius: 10, paddingVertical: 12, alignItems: 'center', marginTop: 6, marginBottom: 4 },
  primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 14 },
  secondaryButton: { borderColor: '#0b6e4f', borderWidth: 1, borderRadius: 10, paddingVertical: 10, alignItems: 'center', marginTop: 8 },
  secondaryButtonText: { color: '#0b6e4f', fontWeight: '600', fontSize: 13 },
  subjectRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#edf0f6', paddingVertical: 7, gap: 8 },
  badge: { backgroundColor: '#eaf6f0', color: '#0b6e4f', fontWeight: '700', fontSize: 12, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8, overflow: 'hidden' },
  resultBox: { backgroundColor: '#f4f8f6', borderRadius: 10, padding: 12, marginTop: 10 },
  toggleRow: { paddingVertical: 8 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 8 },
  chip: { borderWidth: 1, borderColor: '#cfd6e4', borderRadius: 16, paddingHorizontal: 10, paddingVertical: 6, backgroundColor: '#fff' },
  chipActive: { backgroundColor: '#14213d', borderColor: '#14213d' },
  chipText: { fontSize: 11, color: '#27324a' },
  chipTextActive: { fontSize: 11, color: '#fff' },
  statusLine: { fontSize: 12, color: '#45506b', marginVertical: 8, fontStyle: 'italic' },
  link: { color: '#0b5cad', fontSize: 12, marginTop: 4 },
  tabBar: { flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#dfe4ee' },
  tabItem: { flex: 1, paddingVertical: 12, alignItems: 'center' },
  tabActive: { borderTopWidth: 3, borderTopColor: '#0b6e4f' },
  tabLabel: { fontSize: 11, color: '#5b6478', fontWeight: '600' },
  tabLabelActive: { color: '#0b6e4f' },
});
