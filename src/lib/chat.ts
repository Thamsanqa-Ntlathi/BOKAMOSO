import type { ChatMessage, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { TVET_COLLEGES } from '@/data/tvet'
import { searchAllCollegeOfferings, getTvetCatalogueSummary } from '@/data/tvetExpanded'
import { allMatches, findAlternatives, hasPublishedApsFloor } from './matching'
import { getProfileInputIssue } from './aps'

interface ChatContext {
  profile: LearnerProfile
  selectedUnis: University[]
}

const has = (input: string, words: string[]) => words.some((w) => input.includes(w))

const FIELD_WORDS = [
  'engineering', 'medicine', 'doctor', 'nursing', 'law', 'accounting', 'chartered',
  'actuarial', 'teaching', 'computer', 'software', 'information technology', 'data', 'physiotherapy',
  'psychology', 'art', 'design', 'architecture', 'pharmacy', 'dentistry', 'science',
]

function uniMentioned(input: string): University | undefined {
  const aliases: Record<string, string> = {
    uct: 'uct', 'cape town': 'uct',
    wits: 'wits', 'witwatersrand': 'wits',
    pretoria: 'up', 'tuks': 'up', ' up ': 'up',
    uj: 'uj', 'johannesburg': 'uj',
    ukzn: 'ukzn', 'kwazulu': 'ukzn', 'kzn': 'ukzn',
    nwu: 'nwu', 'north-west': 'nwu', 'north west': 'nwu', 'potchefstroom': 'nwu',
    uwc: 'uwc', 'western cape': 'uwc',
    stellenbosch: 'maties', 'maties': 'maties', 'sun ': 'maties',
    wsu: 'wsu', 'walter sisulu': 'wsu',
    univen: 'univen', venda: 'univen',
    cput: 'cput', 'cape peninsula': 'cput',
    cut: 'cut', 'central university of technology': 'cut',
    dut: 'dut', 'durban university of technology': 'dut',
    mut: 'mut', mangosuthu: 'mut',
    nmu: 'nmu', 'nelson mandela': 'nmu',
    rhodes: 'ru', 'rhodes university': 'ru',
    smu: 'smu', 'sefako makgatho': 'smu',
    spu: 'spu', 'sol plaatje': 'spu',
    unisa: 'unisa',
    ufs: 'ufs', 'free state': 'ufs',
    ufh: 'ufh', 'fort hare': 'ufh',
    ul: 'ul', limpopo: 'ul',
    uzulu: 'uzulu', unizulu: 'uzulu', 'university of zululand': 'uzulu',
    vut: 'vut', 'vaal university': 'vut',
    ump: 'ump', mpumalanga: 'ump',
  }
  const normalizedInput = ` ${input.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `
  for (const [alias, id] of Object.entries(aliases)) {
    const normalizedAlias = ` ${alias.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `
    if (normalizedInput.includes(normalizedAlias)) return UNIVERSITY_MAP[id]
  }
  return undefined
}

function matchSummary(ctx: ChatContext, limit = 5): string {
  const matches = allMatches(ctx.profile, ctx.selectedUnis)
  if (matches.length === 0) {
    const pending = ctx.selectedUnis.filter((u) => u.method === 'pending')
    if (pending.length) {
      return `I cannot safely confirm course eligibility for ${pending.map((u) => u.short).join(', ')} yet because their current APS and course rules have not been verified in this app. That does not mean you do not qualify. Open the official prospectus and check the exact programme requirements. I can still calculate your score for institutions whose method is currently configured.`
    }
    return (
      'Based on the course requirements currently in the app, I could not find a programme where all listed minimums are met. This is not a rejection or a final admission decision. Let’s check the exact subject gaps and compare other routes. Ask me "what are my alternatives" or "how do I improve my APS".'
    )
  }
  const lines = matches.slice(0, limit).map((m) => {
    const uni = UNIVERSITY_MAP[m.course.uni]
    if (uni.method === 'pending') {
      const threshold = m.course.thresholdDescription ?? (m.course.minApsBySubject
        ? Object.entries(m.course.minApsBySubject)
            .map(([subject, points]) => `${subject.replaceAll('-', ' ')}: ${points} published points`)
            .join(' / ')
        : `published programme threshold: ${m.requiredAps} points`)
      return `! ${m.course.name} — ${uni.short} (not assessed; ${threshold}; no learner APS or eligibility decision is calculated)`
    }
    if (!hasPublishedApsFloor(m.course) && m.course.scoreType !== 'not-calculated' && m.course.thresholdDescription) {
      return `! ${m.course.name} — ${uni.short} (manual verification needed; no numeric APS total stated for this programme; ${m.course.thresholdDescription} The institutional APS is shown for context only, not as an eligibility decision.)`
    }
    const status = m.status === 'qualify'
      ? 'listed minimums met'
      : m.status === 'review'
        ? 'manual verification needed'
        : 'close to the listed minimum'
    const score = `${uni.method === 'nmu' ? 'AS' : uni.method === 'ufs' ? 'AP' : 'APS'} ${m.requiredAps} ${uni.scaleLabel}`
    return `${m.status === 'qualify' ? '✓' : '~'} ${m.course.name} — ${uni.short} (${status}; ${score})`
  })
  const more = matches.length > limit ? `\n…plus ${matches.length - limit} more in your results below.` : ''
  return `Here’s where you currently stand:\n${lines.join('\n')}${more}`
}

function improveTips(ctx: ChatContext, input: string): string {
  const uni = uniMentioned(' ' + input.toLowerCase() + ' ') ?? ctx.selectedUnis[0]
  if (uni) {
    switch (uni.method) {
      case 'pending':
        return `${uni.short} is in the institution directory, but its current APS formula has not been verified in this app. I will not guess how your marks are counted. Check the official prospectus and share the exact course requirements if you want help interpreting them.`
      case 'nwu':
        return `NWU uses a Council-approved eight-point scale (90–100% earns 8 points, up to 48 APS) across six subjects: two different official languages, Mathematics or Mathematical Literacy, and the next three best eligible subjects, excluding Life Orientation. Band boundaries (89→90%, 79→80%, 69→70%, 59→60%, 49→50%) and its 50% language/core requirements matter.`
      case 'standard7':
        return `${uni.methodNote} Focus study effort on subjects sitting just below a band boundary (for example 49→50%, 59→60%, 69→70% or 79→80%), while checking programme-specific subject minimums too.`
      case 'standard8':
        return `${uni.short} uses an extended 8-point scale: 90%+ earns an 8th point. Same band-hunting as the standard scale (50/60/70/80 boundaries), plus anything at 88–89% is one mark away from an extra point.`
      case 'wits':
        return 'Wits calculates its APS from your best seven subjects, including Life Orientation. English and pure Mathematics receive extra weighting from 60%; Maths Literacy does not receive the Mathematics bonus. LO can contribute up to 4 points. Check the specific faculty requirements as well.'
      case 'uwc':
        return 'At UWC, English and Mathematics carry up to 15 points each — far more than any other subject. Pushing either from 69% to 70% is worth 2 points, and LO quietly adds up to 3.'
      case 'uct':
        return 'At UCT every percentage point counts — there are no bands. But a subject below 40% scores zero, so rescuing your weakest counted subject from the 30s to above 40% is worth more than polishing a 75% to 80%.'
      case 'maties':
        return 'Stellenbosch averages your best language plus your 5 best subjects — no band boundaries at all. Steady improvement everywhere pays; LO never counts, so spend that energy on counted subjects.'
      case 'wsu':
        return 'WSU Category 1 counts English plus one other language subject. Category 2 adds the best four remaining subjects and must include programme-required subjects. English also needs at least 30% for general admission. Some teaching programmes add Life Orientation as Category 3. Some diploma APS thresholds differ between Mathematics and Mathematical Literacy routes.'
      case 'univen':
        return 'UNIVEN uses the best seven subjects, excludes Life Orientation, and divides each included percentage by ten. A selected mark below 40% earns no APS points. General degree entry also needs a minimum APS of 26 and four recognised 20-credit subjects at 50% or higher; diploma entry has a four-subject 40% baseline. Check the exact programme requirements too.'
      case 'ufh':
        return 'UFH adds six 20-credit subjects plus Life Orientation (capped at 4 points) on its 0–8 scale (90%+ earns 8). Reaching 90% in your best non-LO subjects is worth an extra point over 80–89%, and keeping LO at 50%+ secures the full 4-point LO cap.'
      case 'spu':
        return 'SPU rewards Mathematics and Home Languages with bonus points: +2 from 60% and +1 from 40%, on top of its 8–1 base scale. Life Orientation uses its own 0–4 scale (1 point starts at 60%). Push Maths and HL across 60% and 70% band lines.'
      case 'smu':
        return 'SMU scores each programme’s named subjects on the NSC 1–7 scale. Health degrees count seven named subjects including Life Orientation, while BSc/BSc-ECP count six excluding LO. Crossing 60% (5 points) and 70% (6 points) in the named core subjects matters most.'
      default:
        return `${uni.short}: ${uni.methodNote} Check the exact programme page as well, because individual qualifications can have additional subject thresholds or selection rules.`
    }
  }
  const generalNotes = [
    'General APS strategy: start with your target institution’s own method and required subject slots — a raw APS number from one university cannot be compared directly with another.',
    '• Band scales reward crossing the next band (for example 49→50% or 79→80%), whereas percentage-sum methods reward every percentage point.',
    ...ctx.selectedUnis.slice(0, 4).map((item) => `• ${item.short}: ${item.method === 'pending' ? 'its method is still unverified, so check the official prospectus rather than estimating' : `uses ${item.scaleLabel} (maximum ${item.max}). Check programme-specific subject minima alongside the total`}.`),
    '• Meeting a published minimum is not an admission offer — selection, capacity, NBTs, portfolios and non-APS faculty rules can still apply.',
  ]
  return generalNotes.join('\n')
}

function alternatives(input: string, ctx: ChatContext): string {
  const field = FIELD_WORDS.find((f) => input.includes(f)) ?? ''
  const alts = findAlternatives(field || 'engineering', ctx.profile, ctx.selectedUnis, 4)

  const encouragement =
    'Missing one course’s minimum does not close your future — it reroutes it. Here are routes that keep the same door open or open a neighbouring one:\n'

  if (alts.length > 0) {
    const lines = alts.map((m) => {
      const uni = UNIVERSITY_MAP[m.course.uni]
      const flag = m.status === 'qualify' ? '✓ listed minimums met' : m.status === 'review' ? 'review requirements with institution' : '~ close to the listed minimum'
      const threshold = uni.method === 'pending' || m.course.scoreType === 'not-calculated' || !hasPublishedApsFloor(m.course) ? 'check published route details (no scored APS total)' : `published minimum APS ${m.requiredAps}`
      return `• ${m.course.name} — ${uni.short} (${flag}; ${threshold})${m.course.note ? ` — ${m.course.note}` : ''}`
    })
    return (
      encouragement +
      lines.join('\n') +
      '\n\nYou can also upgrade: rewrite subjects through a registered provider to raise your APS for the next intake, or consider a diploma or extended degree and later apply for credit transfer, which the receiving university must approve and is never automatic. Ask me about TVET routes too.'
    )
  }
  return (
    encouragement +
    '• Extended curriculum or access programmes at universities that officially offer them add foundational support for an extended study period.\n' +
    '• Diplomas at UJ and other universities of technology ladder into degrees.\n' +
    '• TVET colleges offer NC(V) and N4–N6 engineering, IT and business diplomas — artisans and technicians are in serious demand.\n' +
    '• Upgrading one or two subjects can move you across a whole APS band. One year of focused improvement is a normal path, not a failure.'
  )
}

export function getReply(rawInput: string, ctx: ChatContext): ChatMessage {
  const input = rawInput.toLowerCase().trim()

  if (has(input, ['hello', 'hi ', 'hey', 'dumela', 'sawubona', 'molweni']))
    return {
      role: 'assistant',
      text: `Hey${ctx.profile.name ? ` ${ctx.profile.name.split(' ')[0]}` : ''}! I can help you work out what your marks can become. Ask me what you qualify for, how to push your APS up, or what to do if your dream course feels out of reach.`,
      chips: ['What do I qualify for?', 'How do I improve my APS?', 'My dream course is out of reach'],
    }

  if (has(input, ['tvet', 'college', 'artisan', 'vocational', 'nc(v)', 'n4', 'n6', 'plumb', 'electric', 'weld', 'boiler', 'chef', 'mechanic'])) {
    const searchWords = ['electrician', 'electrical', 'plumber', 'plumbing', 'welder', 'welding', 'boilermaker', 'millwright', 'diesel', 'motor', 'chef', 'hospitality', 'it', 'computer', 'business', 'finance', 'marketing', 'education', 'child']
    const requestedTerm = searchWords.find((term) => input.includes(term))
    const summary = getTvetCatalogueSummary()
    const offerings = searchAllCollegeOfferings({
      query: requestedTerm ?? '',
      province: ctx.profile.province || 'All provinces',
      includeDiscoveryLeads: false,
    })
    // Prefer one row per college so options span multiple institutions.
    const seenColleges = new Set<string>()
    const picked = offerings.filter((offering) => {
      if (seenColleges.has(offering.college)) return false
      seenColleges.add(offering.college)
      return true
    }).slice(0, 6)
    const localLines = picked.map((row) => `• ${row.programme} — ${row.college} (${row.system}, ${row.levelLabel}${row.campus ? `, ${row.campus}` : ''})`)
    const noLocal = ctx.profile.province
      ? `I did not find a matching non-discovery listing for that keyword in ${ctx.profile.province} in the transcribed college catalogue. This does not prove no college in your province offers a related NC(V), NATED or occupational programme — check each college's official course page.`
      : 'Select your province in the profile to narrow results geographically, or browse all nine provinces in the TVET section below.'
    const sources = picked.slice(0, 4).map((row) => ({ label: `${row.college} — programme source`, url: row.sourceUrl }))
      .filter((item, index, list) => item.url.startsWith('https://') && list.findIndex((other) => other.url === item.url) === index)
    if (!sources.length) sources.push({ label: 'DHET public TVET college directory', url: 'https://www.dhet.gov.za/' })
    return {
      role: 'assistant',
      text:
        `TVET is a practical post-school route, and it does not use university APS. Bokamoso's directory covers all ${TVET_COLLEGES.length} public TVET colleges, with ${summary.total} transcribed college-page programme rows (including older-source rows and clearly badged discovery leads) across ${summary.collegesRepresented} of ${summary.collegesResearched} colleges.\n\n` +
        (localLines.length ? `Related listed options${ctx.profile.province ? ` in ${ctx.profile.province}` : ''} (from official pages; a listing is not proof of open intake):\n${localLines.join('\n')}\n\n` : `${noLocal}\n\n`) +
        'Main qualification systems are NC(V) (Levels 2–4 school-leaver vocational certificates), NATED / Report 191 (N1–N6, with stage-specific entry and transition rules) and QCTO occupational qualifications. Entry marks, campus delivery and intake dates differ by college and course — confirm on the official college source links below. Also check NSFAS eligibility separately for public TVET study.',
      chips: ['Find engineering TVET routes', 'Find IT TVET routes', 'How does NSFAS work?'],
      sources,
      modeLabel: 'Built-in verified catalogue',
    }
  }

  if (has(input, ['nsfas', 'bursary', 'bursaries', 'fund', 'money', 'loan', 'fees', 'afford']))
    return {
      role: 'assistant',
      text:
        'Money should never be the reason you don’t apply. In South Africa:\n' +
        '• NSFAS funds tuition, accommodation and a living allowance for eligible students at public universities and TVET colleges — apply at nsfas.org.za as soon as applications open.\n' +
        '• Universities award their own merit bursaries, often automatically from your marks.\n' +
        '• Check the Sector Education and Training Authorities (SETAs) for learnerships in your field. Confirm current income thresholds, opening dates and qualifying institutions directly on NSFAS — never pay a third party to “guarantee” funding.',
      sources: [{ label: 'NSFAS official portal', url: 'https://www.nsfas.org.za/' }, { label: 'DHET financial aid information', url: 'https://www.dhet.gov.za/' }],
    }

  if (has(input, ['apply', 'application', 'deadline', 'when do', 'open', 'closing'])) {
    const uni = uniMentioned(input) ?? ctx.selectedUnis[0]
    return {
      role: 'assistant',
      text:
        'Application timing and rules belong to each institution — do not rely on a generic closing month:\n' +
        '• Grade 12 learners typically apply for the following academic year using Grade 11 final results for provisional offers. Applying after matriculation is also possible where a place or next-intake cycle is available.\n' +
        '• Closing dates vary by university, faculty and programme (health sciences, music and competitive selection programmes often close earlier), and TVET colleges publish their own cycles.\n' +
        '• KwaZulu-Natal public universities participate in CAO; most other universities use their own application portals. Fees and waivers (for example NSFAS-related fee support) must be confirmed on the official portal for your intake year.\n' +
        '• The Planner section in Bokamoso lists published dates and labels whether they have passed or are upcoming — a future date alone never proves applications are open.',
      sources: [
        ...(uni ? [{ label: `${uni.short} official website`, url: uni.website }] : []),
        { label: 'CAO (Central Applications Office)', url: 'https://www.cao.ac.za/' },
      ],
    }
  }

  if (has(input, ['nbt']))
    return {
      role: 'assistant',
      text:
        'The National Benchmark Tests (NBTs) assess academic readiness through AQL (Academic Literacy and Quantitative Literacy) and MAT (Mathematics). Several South African universities use NBT results alongside school marks in faculty selection, and requirements differ by programme. Book through the official NBT portal at nbt.ac.za and check which test components your target programme requires and the latest booking and writing dates for your intake.',
      sources: [{ label: 'National Benchmark Tests official site', url: 'https://nbt.ac.za/' }],
    }

  // Mark-based guidance must not rely on an invalid learner profile. General
  // funding, application, NBT and TVET information remains available above.
  const profileInputIssue = getProfileInputIssue(ctx.profile)
  const asksForMarkGuidance = has(input, [
    'improve', 'boost', 'upgrade', 'increase', 'raise', 'better marks', 'push my',
    'alternative', 'too low', 'out of reach', 'not enough', 'miss', 'cant make', "can't make",
    'wont qualify', "won't qualify", 'fallback', 'instead', 'confused', "don't know",
    'not sure what', 'no idea what', 'help me choose', 'choose a course', 'which career',
    'electrical engineering', 'mechanical engineering', 'civil engineering',
    'what do my marks suggest', 'strongest subjects', 'my strengths',
    'qualify', 'options', 'what can i study', 'what can i do', 'matches', 'stand',
    'eligible', 'courses for me', 'aps', 'how is it calculated', 'how does', 'points score',
    'what is aps', 'explain',
  ])
  if (profileInputIssue && asksForMarkGuidance) {
    return {
      role: 'assistant',
      text: `I can’t safely interpret your APS or course matches yet. ${profileInputIssue} Correct that entry first, then I can give you mark-based guidance. A genuine 0% is valid; leave a field blank only when you have not entered that result.`,
      chips: ['Tell me about TVET routes', 'How do applications work?', 'How does funding work?'],
    }
  }

  if (has(input, ['improve', 'boost', 'upgrade', 'increase', 'raise', 'better marks', 'push my']))
    return { role: 'assistant', text: improveTips(ctx, input), chips: ['What do I qualify for?', 'What are my alternatives?'] }

  if (has(input, ['alternative', 'too low', 'out of reach', 'not enough', 'miss', 'cant make', "can't make", 'wont qualify', "won't qualify", 'fallback', 'instead']) ||
    (FIELD_WORDS.some((f) => input.includes(f)) && has(input, ['low', 'short', 'fail', 'unreachable'])))
    return { role: 'assistant', text: alternatives(input, ctx), chips: ['What do I qualify for?', 'How do I improve my APS?', 'Tell me about TVET colleges'] }

  if (has(input, ['confused', 'dont know', "don't know", 'not sure what', 'no idea what', 'help me choose', 'choose a course', 'which career'])) {
    const interests = ctx.profile.interests.length ? ctx.profile.interests.join(', ') : 'not selected yet'
    const marks = ctx.profile.subjects.filter((s) => typeof s.mark === 'number')
    const strong = [...marks].sort((a, b) => Number(b.mark) - Number(a.mark)).slice(0, 3)
    const strongText = strong.length ? strong.map((m) => `${m.subject.replaceAll('-', ' ')} (${m.mark}%)`).join(', ') : 'no marks entered yet'
    return {
      role: 'assistant',
      text: `You do not need to choose your whole future in one moment. Let's narrow it down using evidence.\n\nYour interests: ${interests}.\nYour strongest entered subjects: ${strongText}.\n\nA useful starting point is to compare three things: what you enjoy, what subjects you are strongest in, and what kind of work you can imagine doing. Explore 2–3 fields before choosing a qualification.\n\nI can help compare options, but I will explain the trade-offs rather than decide your future for you. Ask me about a field (for example engineering, health, business, teaching or ICT), or tell me what you enjoy doing.`,
      chips: ['What do my marks suggest?', 'Explore engineering careers', 'Explore ICT careers', 'What can I study?'],
    }
  }

  if (has(input, ['electrical engineering', 'mechanical engineering', 'civil engineering'])) {
    const matches = findAlternatives('engineer', ctx.profile, ctx.selectedUnis, 6)
    const lines = matches.length
      ? matches.map((m) => `• ${m.course.name} — ${UNIVERSITY_MAP[m.course.uni].short}: ${m.status === 'qualify' ? 'published minimums currently met' : 'close to the published minimum'}`)
      : ['• Compare university engineering degrees with engineering diplomas and TVET engineering studies. The entry requirements and qualification outcomes are different, so check the exact route before deciding.']
    return {
      role: 'assistant',
      text: `Engineering has several branches, and one missed requirement does not mean every engineering route is closed.\n\nBased on the institutions currently selected: \n${lines.join('\n')}\n\nNext steps: check whether the programme requires pure Mathematics and Physical Sciences; compare degree, diploma and TVET routes; and identify the exact mark gap. If you share the specific institution and course, I can help interpret its requirements.`,
      chips: ['What do I qualify for?', 'Tell me about TVET engineering', 'How can I improve my marks?'],
    }
  }

  if (has(input, ['what do my marks suggest', 'strongest subjects', 'my strengths'])) {
    const marks = ctx.profile.subjects.filter((s) => typeof s.mark === 'number').sort((a, b) => Number(b.mark) - Number(a.mark))
    const summary = marks.length ? marks.slice(0, 4).map((m) => `${m.subject.replaceAll('-', ' ')}: ${m.mark}%`).join('\n') : 'You have not entered marks yet.'
    return { role: 'assistant', text: `Your strongest entered subjects are:\n${summary}\n\nStrong marks can help identify fields to explore, but they do not determine what you are capable of. Course prerequisites still matter.`, chips: ['What can I study?', 'Help me choose a career'] }
  }

  if (has(input, ['qualify', 'options', 'what can i study', 'what can i do', 'matches', 'stand', 'eligible', 'courses for me']))
    return { role: 'assistant', text: matchSummary(ctx), chips: ['How do I improve my APS?', 'What if I just miss the cut-off?', 'How do applications work?'] }

  if (has(input, ['aps', 'how is it calculated', 'how does', 'points score', 'what is aps', 'explain'])) {
    const mentioned = uniMentioned(input)
    const focus = mentioned ? [mentioned] : ctx.selectedUnis.slice(0, 4)
    const lines = focus.map((uni) => uni.method === 'pending'
      ? `• ${uni.short}: ${uni.methodNote}`
      : `• ${uni.short} (${uni.scaleLabel}, max ${uni.max}): ${uni.methodNote}`)
    return {
      role: 'assistant',
      text: `APS means Admission Point Score, but each university defines its own scale, subject basket and Life Orientation treatment — scores are not interchangeable between universities.\n\n${lines.join('\n\n')}\n\nBelow is a compact overview for ${focus.map((u) => u.short).join(', ')} from Bokamoso's verified method notes. University APS also differs from the national NSC Higher Certificate, Diploma and Bachelor's endorsement patterns. Open a course card to see counted and excluded subjects and review warnings.`,
      sources: focus.map((uni) => ({ label: `${uni.short} official website`, url: uni.website })).filter((s) => s.url.startsWith('https://')),
      chips: ['How do I improve my APS?', 'What do I qualify for?', 'What are my alternatives?'],
    }
  }

  return {
    role: 'assistant',
    text: 'I can help with APS calculations, course requirements, university and TVET routes, applications, funding and career choices. I may need the exact course or institution to give a precise answer. Try one of these:',
    chips: ['What do I qualify for?', 'How do I improve my APS?', 'My dream course is out of reach', 'Tell me about TVET colleges', 'How do I fund my studies?'],
  }
}

export const OPENING_MESSAGE: ChatMessage = {
  role: 'assistant',
  text:
    'Hi! I’m your Bokamoso guide. I can use the marks and institutions you enter to explain possible study routes, identify missing requirements and suggest practical next steps. I can also help if you are unsure what to study. What would you like to know?',
  chips: ['What do I qualify for?', 'Help me choose a course', 'How do I improve my APS?', 'Tell me about TVET colleges'],
}
