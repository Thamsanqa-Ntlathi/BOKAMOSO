import type { ChatMessage, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { coursesFor } from '@/data/courses'
import { allMatches, findAlternatives } from './matching'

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
    cput: 'cput', 'cape peninsula': 'cput',
    tut: 'tut', 'tshwane university of technology': 'tut',
    ul: 'ul', 'university of limpopo': 'ul',
    unisa: 'unisa', 'south africa university': 'unisa',
    ufs: 'ufs', 'free state university': 'ufs',
    vut: 'vut', 'vaal university': 'vut',
    wsu: 'wsu', 'walter sisulu': 'wsu',
    univen: 'univen', 'university of venda': 'univen',
    rhodes: 'ru', 'rhodes university': 'ru',
    cut: 'cut', 'central university of technology': 'cut',
    ufh: 'ufh', 'university of fort hare': 'ufh',
    ump: 'ump', 'university of mpumalanga': 'ump',
    nmu: 'nmu', 'nelson mandela university': 'nmu',
  }
  for (const [alias, id] of Object.entries(aliases)) {
    if (input.includes(alias)) return UNIVERSITY_MAP[id]
  }
  return undefined
}

function matchSummary(ctx: ChatContext, limit = 5): string {
  const matches = allMatches(ctx.profile, ctx.selectedUnis)
  if (matches.length === 0) {
    const pending = ctx.selectedUnis.filter((u) => u.method === 'pending')
    const noCatalogue = ctx.selectedUnis.filter((u) => u.method !== 'pending' && coursesFor(u.id).length === 0)
    const notes: string[] = []
    if (pending.length) notes.push(`APS and course matching are not enabled yet for ${pending.map((u) => u.short).join(', ')}.`)
    if (noCatalogue.length) notes.push(`A general APS can be calculated for ${noCatalogue.map((u) => u.short).join(', ')}, but its qualification catalogue has not yet been added.`)
    if (notes.length) {
      return `I cannot confirm course eligibility for every selected institution yet. ${notes.join(' ')} This does not mean you do not qualify. Check each institution's latest official prospectus; I can still explain the APS methods and match courses from catalogues currently in Bokamoso.`
    }
    return (
      'Based on the course requirements currently in the app, I could not find a programme where all listed minimums are met. This is not a rejection or a final admission decision. Let’s check the exact subject gaps and compare other routes. Ask me "what are my alternatives" or "how do I improve my APS".'
    )
  }
  const lines = matches.slice(0, limit).map((m) => {
    const uni = UNIVERSITY_MAP[m.course.uni]
    const flag = m.status === 'qualify' ? '✓' : m.status === 'review' ? '!' : '~'
    const status = m.status === 'qualify'
      ? 'recorded minimums met'
      : m.status === 'review'
        ? 'check extra admission conditions'
        : 'within reach'
    return `${flag} ${m.course.name} — ${uni.short} (${status}; APS ${m.aps.total}/${m.aps.max}, needs ${m.apsRequired})`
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
      case 'standard7':
        return `${uni.short} uses the standard 7-point scale on your best 6 subjects (excluding LO). Band boundaries are everything: 49→50%, 59→60%, 69→70% and 79→80% each buy a full point for far less effort than raising a 71% to 78%. Hunt the marks sitting just below a boundary.`
      case 'standard8':
        return `${uni.short} uses an extended 8-point scale: 90%+ earns an 8th point. Same band-hunting as the standard scale (50/60/70/80 boundaries), plus anything at 88–89% is one mark away from an extra point.`
      case 'wits':
        return 'At Wits the single most valuable mark in the whole system is 60% in English or Mathematics: it jumps from 4 points to 7 (the bonus only applies to pure Maths). Life Orientation is also worth up to 4 points — an easy handful most students ignore. All 7 subjects count.'
      case 'uwc':
        return 'At UWC, English and Mathematics carry up to 15 points each — far more than any other subject. Pushing either from 69% to 70% is worth 2 points, and LO quietly adds up to 3.'
      case 'uct':
        return 'At UCT every percentage point counts — there are no bands. But a subject below 40% scores zero, so rescuing your weakest counted subject from the 30s to above 40% is worth more than polishing a 75% to 80%.'
      case 'maties':
        return 'Stellenbosch averages your best language plus your 5 best subjects — no band boundaries at all. Steady improvement everywhere pays; LO never counts, so spend that energy on counted subjects.'
      case 'univen':
        return 'UNIVEN adds the seven highest eligible subject percentages divided by ten. Life Orientation and any subject below 40% are excluded. A full estimate needs seven eligible subjects; the selected course still has its own subject minimums.'
      case 'rhodes':
        return 'Rhodes divides each of six counted subject percentages by ten. English and course-required subjects must be included. Life Orientation contributes no APS points but must still be at least 50%; marks below 40% do not score. Faculty offer thresholds differ, and some places involve Dean’s discretion.'
      case 'ump':
        return 'For UMP, Bokamoso currently has a verified APS calculation for the Foundation Phase BEd route: four compulsory subjects plus the three best electives, with Life Orientation scored at half points. The course card lists English, another recognised language, Mathematics or Mathematical Literacy, and three additional subject thresholds. Other UMP programmes are still being checked individually.'
      case 'nmu':
        return 'NMU calculates an Applicant Score by adding six NSC 20-credit subject percentages. Home Language, First Additional Language and a Mathematics option must be among the six; programme-required subjects are included when there are eight or more subjects. Life Orientation is excluded. Quintile 1–3 schools may qualify for a 7-point LO bonus, but Bokamoso does not apply it because school quintile is not captured.'
      case 'ufh':
        return 'UFH scores the seven NSC subjects using its 0–8 conversion scale: 0 below 30%, then 2–8 from 30–39% to 90–100%. Life Orientation is included but capped at four points. Bokamoso has added 2027 programme subject requirements; UFH still applies merit-based selection and may require an interview, test or portfolio.'
      case 'cut':
        return 'CUT adds the six best academic subject scores on its 8-point scale and one Life Orientation point (maximum one). Its current admission page gives 27 as the general minimum and 50% in English as a general requirement. The six-best rule comes from the 2026 Calendar, so confirm that subject selection still applies to the 2027 programme you plan to choose.'
      case 'top6Standard7':
        return `${uni.short} uses six recognised academic subjects on the standard 1–7 NSC scale, with Life Orientation excluded. A course may require specific subjects to be included in those six; check the course card as well as the total.`
      case 'top6Standard8':
        return `${uni.short} uses six recognised subjects on an 8-point scale, with 90%+ earning 8 points and Life Orientation excluded. Programme-required subjects can affect which six are counted.`
      case 'wsu':
        return 'WSU counts English plus one other language, then four remaining subjects. Programme-required subjects must be in that second group. Add both language results before relying on the total.'
      case 'ufs':
        return 'UFS counts six academic subjects; a result below 30% earns no points. Life Orientation can add one point from 60%. The qualification still has its own subject requirements.'
      case 'tut':
        return 'TUT excludes Life Orientation and NSC Level 1 results from its AP calculation. Bokamoso currently uses the six highest remaining subject levels, but TUT’s 2027 guide does not spell out that selection edge case for every profile; check the guide if you have more than six eligible subjects.'
      case 'cputBest6':
      case 'cputMathScience':
      case 'cputMathAccounting':
        return 'CPUT uses different APS formulas for different qualifications. The course card shows the method and score used for that programme. Method 2 weights Mathematics and Physical Sciences; Method 3 weights Mathematics and Accounting. Check that the required subjects are entered.'
    }
  }
  return (
    'General APS strategy:\n' +
    '• Standard-scale universities (UP, UJ): hunt the band boundaries — 49→50%, 59→60%, 69→70%, 79→80% each buy a full point.\n' +
    '• UKZN & NWU: same, plus 89→90% earns an 8th point.\n' +
    '• Wits: 60% in English or Maths jumps 4→7 points; LO counts too (up to 4).\n' +
    '• UCT: every % counts, but below 40% a subject scores zero — rescue your weakest subject first.\n' +
    '• Stellenbosch: no boundaries — raise your average; LO never counts.\n' +
    '• CPUT: check the course-specific method; some methods double-weight Maths and Physical Sciences or Maths and Accounting.\n' +
    '• UFS: six academic subjects are counted, with an extra LO point from 60%.\n' +
    '• WSU: English and another language are counted separately from four other subjects.\n' +
    '• TUT: LO and Level 1 subjects are excluded; confirm the selection of six with TUT when you have more than six eligible subjects.'
  )
}

function alternatives(input: string, ctx: ChatContext): string {
  const field = FIELD_WORDS.find((f) => input.includes(f)) ?? ''
  const alts = findAlternatives(field || 'engineering', ctx.profile, ctx.selectedUnis, 4)

  const encouragement =
    'Missing one course’s minimum does not close your future — it reroutes it. Here are routes that keep the same door open or open a neighbouring one:\n'

  if (alts.length > 0) {
    const lines = alts.map((m) => {
      const uni = UNIVERSITY_MAP[m.course.uni]
      const flag = m.status === 'qualify'
        ? '✓ recorded minimums met'
        : m.status === 'review'
          ? '! check additional admission conditions'
          : '~ within reach'
      return `• ${m.course.name} — ${uni.short} (${flag}; APS ${m.aps.total}, needs ${m.apsRequired})${m.course.note ? ` — ${m.course.note}` : ''}`
    })
    return (
      encouragement +
      lines.join('\n') +
      '\n\nYou can also upgrade: rewrite subjects through a registered provider to raise your APS for the next intake, or start a diploma/extended degree and transfer into the degree later. Ask me about TVET routes too.'
    )
  }
  return (
    encouragement +
    '• Extended/access degrees (like UKZN’s BSc Augmented) add a foundation year with the same degree at the end.\n' +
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

  if (has(input, ['tvet', 'college', 'artisan', 'vocational', 'nc(v)', 'n4', 'n6']))
    return {
      role: 'assistant',
      text:
        'TVET colleges are a practical post-school route, not a lesser option. South Africa has 50 public TVET colleges. Common routes include NC(V), NATED/Report 191 and occupational programmes. Entry requirements differ by programme and level. To choose well, compare the field you want, the campus you can attend, the exact subject and mark requirements, application dates and NSFAS eligibility. A TVET programme does not use university APS. Tell me your province and the field you like, and I can help you narrow down what to investigate.\n\nThe main routes are:\n' +
        '• NC(V) levels 2–4 (equivalent to NQF 2–4) — entry from Grade 9 or 12\n' +
        '• N4–N6 diplomas in engineering studies, IT, business and hospitality\n' +
        '• Apprenticeships and artisan trades (electricians, welders, fitters, plumbers) with real earning power\n' +
        'Many diplomas ladder into university degrees later. TVET prospectus matching is still being built — for now, look up your nearest public TVET college (e.g. Tshwane South, False Bay, eThekwini, Majuba or Lovedale) and check their NC(V) offerings.',
    }

  if (has(input, ['nsfas', 'bursary', 'bursaries', 'fund', 'money', 'loan', 'fees', 'afford']))
    return {
      role: 'assistant',
      text:
        'Money should never be the reason you don’t apply. In South Africa:\n' +
        '• NSFAS funds tuition, accommodation and a living allowance for eligible students at public universities and TVET colleges — apply at nsfas.org.za as soon as applications open.\n' +
        '• Universities award their own merit bursaries, often automatically from your marks.\n' +
        '• Check the Sector Education and Training Authorities (SETAs) for learnerships in your field.',
    }

  if (has(input, ['apply', 'application', 'deadline', 'when do', 'open', 'closing']))
    return {
      role: 'assistant',
      text:
        'Timing matters more than most families realise:\n' +
        '• Universities make provisional offers on your final Grade 11 results — apply during Grade 11, not after matric.\n' +
        '• Most universities open applications around April–June and close between June and September; medicine and health sciences close earlier.\n' +
        '• You can apply to several universities through their own portals — application fees are roughly R100–R300 each (waived for NSFAS applicants at some).\n' +
        '• Write the NBTs early if your universities ask for them.',
    }

  if (has(input, ['nbt']))
    return {
      role: 'assistant',
      text:
        'The National Benchmark Tests (NBTs) measure academic readiness — the AQL (language & quantitative literacy) and MAT (mathematics). Several universities fold NBT results into selection (Wits medicine, UCT health sciences, Stellenbosch law, UP health sciences). Book them early in the year at nbt.ac.za; you write them once and results go to the universities you choose.',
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
      text: `You do not need to choose your whole future in one moment. Let's narrow it down using evidence.\\n\\nYour interests: ${interests}.\\nYour strongest entered subjects: ${strongText}.\\n\\nA useful starting point is to compare three things: what you enjoy, what subjects you are strongest in, and what kind of work you can imagine doing. Explore 2–3 fields before choosing a qualification.\\n\\nI can help compare options, but I will explain the trade-offs rather than decide your future for you. Ask me about a field (for example engineering, health, business, teaching or ICT), or tell me what you enjoy doing.`,
      chips: ['What do my marks suggest?', 'Explore engineering careers', 'Explore ICT careers', 'What can I study?'],
    }
  }

  if (has(input, ['electrical engineering', 'mechanical engineering', 'civil engineering'])) {
    const matches = findAlternatives('engineer', ctx.profile, ctx.selectedUnis, 6)
    const lines = matches.length
      ? matches.map((m) => `• ${m.course.name} — ${UNIVERSITY_MAP[m.course.uni].short}: ${m.status === 'qualify' ? 'recorded minimums met' : m.status === 'review' ? 'check extra admission conditions' : 'close to the published minimum'} (APS ${m.aps.total}; needs ${m.apsRequired})`)
      : ['• Compare university engineering degrees with engineering diplomas and TVET engineering studies. The entry requirements and qualification outcomes are different, so check the exact route before deciding.']
    return {
      role: 'assistant',
      text: `Engineering has several branches, and one missed requirement does not mean every engineering route is closed.\\n\\nBased on the institutions currently selected: \\n${lines.join('\\n')}\\n\\nNext steps: check whether the programme requires pure Mathematics and Physical Sciences; compare degree, diploma and TVET routes; and identify the exact mark gap. If you share the specific institution and course, I can help interpret its requirements.`,
      chips: ['What do I qualify for?', 'Tell me about TVET engineering', 'How can I improve my marks?'],
    }
  }

  if (has(input, ['what do my marks suggest', 'strongest subjects', 'my strengths'])) {
    const marks = ctx.profile.subjects.filter((s) => typeof s.mark === 'number').sort((a, b) => Number(b.mark) - Number(a.mark))
    const summary = marks.length ? marks.slice(0, 4).map((m) => `${m.subject.replaceAll('-', ' ')}: ${m.mark}%`).join('\\n') : 'You have not entered marks yet.'
    return { role: 'assistant', text: `Your strongest entered subjects are:\\n${summary}\\n\\nStrong marks can help identify fields to explore, but they do not determine what you are capable of. Course prerequisites still matter.`, chips: ['What can I study?', 'Help me choose a career'] }
  }

  if (has(input, ['qualify', 'options', 'what can i study', 'what can i do', 'matches', 'stand', 'eligible', 'courses for me']))
    return { role: 'assistant', text: matchSummary(ctx), chips: ['How do I improve my APS?', 'What if I just miss the cut-off?', 'How do applications work?'] }

  if (has(input, ['aps', 'how is it calculated', 'how does', 'points score', 'what is aps', 'explain']))
    return {
      role: 'assistant',
      text:
        'APS means Admission Point Score or Admission Point, depending on the institution. There is no single national formula. Bokamoso currently calculates configured methods for CUT, CPUT, UFH, NMU, UCT, Wits, UP, UJ, UKZN, NWU, UWC, Stellenbosch, TUT, UL, Unisa, UFS, VUT, WSU, UNIVEN, Rhodes and UMP. Some use weighted subject formulas, some use six- or seven-subject percentage scales, and CPUT changes method by qualification. Five other public universities remain listed while their current formula is checked. Your course card shows its own required APS and subject rules.',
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
