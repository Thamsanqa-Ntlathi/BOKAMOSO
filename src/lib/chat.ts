import type { ChatMessage, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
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
    if (pending.length) {
      return `I cannot safely confirm course eligibility for ${pending.map((u) => u.short).join(', ')} yet because their current APS and course rules have not been verified in this app. That does not mean you do not qualify. Open the official prospectus and check the exact programme requirements. I can still calculate your score for institutions whose method is currently configured.`
    }
    return (
      'Based on the course requirements currently in the app, I could not find a programme where all listed minimums are met. This is not a rejection or a final admission decision. Let’s check the exact subject gaps and compare other routes. Ask me "what are my alternatives" or "how do I improve my APS".'
    )
  }
  const lines = matches.slice(0, limit).map((m) => {
    const uni = UNIVERSITY_MAP[m.course.uni]
    const flag = m.status === 'qualify' ? '✓' : m.status === 'close' ? '~' : 'i'
    const status = m.status === 'qualify' ? 'published minimums currently met' : m.status === 'close' ? 'close to the published minimum' : 'requirements or source verification incomplete'
    return `${flag} ${m.course.name} — ${uni.short} (APS ${m.course.minAps} ${uni.scaleLabel}; ${status})`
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
    }
  }
  return (
    'General APS strategy:\n' +
    '• Standard-scale universities (UP, UJ): hunt the band boundaries — 49→50%, 59→60%, 69→70%, 79→80% each buy a full point.\n' +
    '• UKZN & NWU: same, plus 89→90% earns an 8th point.\n' +
    '• Wits: 60% in English or Maths jumps 4→7 points; LO counts too (up to 4).\n' +
    '• UCT: every % counts, but below 40% a subject scores zero — rescue your weakest subject first.\n' +
    '• Stellenbosch: no boundaries — raise your average; LO never counts.'
  )
}

function alternatives(input: string, ctx: ChatContext): string {
  const field = FIELD_WORDS.find((f) => input.includes(f)) ?? ''
  const familyAliases: Record<string, string> = {
    engineering: 'engineer',
    nursing: 'nurse',
    accounting: 'account',
    chartered: 'ca',
    'computer': 'computer',
    'software': 'software',
    'information technology': 'computer',
    'doctor': 'doctor',
    medicine: 'medicine',
  }
  const family = familyAliases[field] ?? field
  const alts = field ? findAlternatives(family, ctx.profile, ctx.selectedUnis, 4) : []

  const encouragement =
    'Missing one course’s minimum does not close your future — it may mean comparing a different route. The options below are planning leads, not admission offers:\n'

  if (alts.length > 0) {
    const lines = alts.map((m) => {
      const uni = UNIVERSITY_MAP[m.course.uni]
      const flag = m.status === 'qualify' ? '✓ published minimums currently met' : m.status === 'close' ? '~ close to the published minimum' : 'i requirements/source verification incomplete'
      return `• ${m.course.name} — ${uni.short} (${flag})${m.course.note ? ` — ${m.course.note}` : ''}`
    })
    return (
      encouragement +
      lines.join('\n') +
      '\n\nYou can also investigate subject upgrades, extended programmes or diplomas. Transfer routes are institution- and programme-specific, so confirm articulation rules before relying on them. Ask me about TVET routes too.'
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
        '• NC(V) is offered at Levels 2–4; the entry level depends on the college and programme.\n' +
        '• NATED/Report 191 and occupational qualifications have their own entry rules, levels and phase-out or intake conditions.\n' +
        '• Artisan pathways may involve occupational training, workplace experience and trade testing.\n' +
        'BOKAMOSO has a growing source-linked TVET catalogue, but not every college or intake is covered yet. Check the exact campus and current prospectus before applying.',
    }

  if (has(input, ['nsfas', 'bursary', 'bursaries', 'fund', 'money', 'loan', 'fees', 'afford']))
    return {
      role: 'assistant',
      text:
        'Funding rules and application windows can change. Check NSFAS and the institution’s official funding pages for the current cycle:\n' +
        '• NSFAS eligibility, allowances and required documents depend on the current rules and your circumstances.\n' +
        '• Universities, SETAs, employers and private organisations may offer bursaries or learnerships with separate criteria.\n' +
        '• Never pay an unofficial person who promises to secure funding or admission.',
    }

  if (has(input, ['apply', 'application', 'deadline', 'when do', 'open', 'closing']))
    return {
      role: 'assistant',
      text:
        'Application timing is institution-, programme- and intake-specific. Use the current official admissions page as the source of truth:\n' +
        '• Some programmes close earlier than the general institutional deadline.\n' +
        '• Fees, required documents and application steps differ; confirm them before paying or submitting.\n' +
        '• Some institutions consider Grade 11 results for provisional decisions, but this is not a universal rule.\n' +
        '• Write the NBTs only when your chosen institution or programme requires them, and check the current booking guidance.',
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
      text: `You do not need to choose your whole future in one moment. Let's narrow it down using evidence.\n\nYour interests: ${interests}.\nYour strongest entered subjects: ${strongText}.\n\nA useful starting point is to compare three things: what you enjoy, what subjects you are strongest in, and what kind of work you can imagine doing. Explore 2–3 fields before choosing a qualification.\n\nI can help compare options, but I will explain the trade-offs rather than decide your future for you. Ask me about a field (for example engineering, health, business, teaching or ICT), or tell me what you enjoy doing.`,
      chips: ['What do my marks suggest?', 'Explore engineering careers', 'Explore ICT careers', 'What can I study?'],
    }
  }

  if (has(input, ['electrical engineering', 'mechanical engineering', 'civil engineering'])) {
    const matches = findAlternatives('engineer', ctx.profile, ctx.selectedUnis, 6)
    const lines = matches.length
      ? matches.map((m) => `• ${m.course.name} — ${UNIVERSITY_MAP[m.course.uni].short}: ${m.status === 'qualify' ? 'published minimums currently met' : m.status === 'close' ? 'close to the published minimum' : 'requirements/source verification incomplete'}`)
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

  if (has(input, ['aps', 'how is it calculated', 'how does', 'points score', 'what is aps', 'explain']))
    return {
      role: 'assistant',
      text:
        'APS means Admission Point Score — the mark-based score universities use to rank applicants. There is no single national formula, which is exactly why Bokamoso exists: UCT adds your actual percentages (max 600, below 40% = 0), Wits and UWC weight English and Maths and count all 7 subjects, UP and UJ use the classic 7-point scale on your best 6 (max 42), UKZN and NWU add an 8th point for 90%+ (max 48), and Stellenbosch simply averages your best 6 subjects. Your results below show all of them side by side.',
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
