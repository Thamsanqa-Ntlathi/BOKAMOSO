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
    unisa: 'unisa', 'university of south africa': 'unisa',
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
    const flag = m.status === 'qualify' ? '✓' : m.status === 'close' ? '~' : '!'
    const assessment = m.status === 'review'
      ? 'listed minimums met; further selection checks remain'
      : m.status === 'close'
        ? 'close to listed minimum'
        : 'listed minimums met'
    const score = m.course.minAps > 0 ? `; APS minimum ${m.course.minAps} ${uni.scaleLabel}` : ''
    return `${flag} ${m.course.name} — ${uni.short} (${assessment}${score})`
  })
  const more = matches.length > limit ? `\n…plus ${matches.length - limit} more in your results below.` : ''
  const pending = ctx.selectedUnis.filter((u) => u.method === 'pending')
  const pendingNote = pending.length ? `\n\nNot yet scored: ${pending.map((u) => u.short).join(', ')}. BOKAMOSO is withholding these estimates until their current official formulas are fully verified.` : ''
  return `Here’s where you currently stand:\n${lines.join('\n')}${more}${pendingNote}`
}

function improveTips(ctx: ChatContext, input: string): string {
  const uni = uniMentioned(' ' + input.toLowerCase() + ' ') ?? ctx.selectedUnis[0]
  if (uni) {
    switch (uni.method) {
      case 'pending':
        return `${uni.short} is in the institution directory, but its current APS formula has not been verified in this app. I will not guess how your marks are counted. Check the official prospectus and share the exact course requirements if you want help interpreting them.`
      case 'standard7':
        return `${uni.short} uses the standard NSC 1–7 scale on six recognised 20-credit subjects, excluding Life Orientation. Programme-specific compulsory subjects and minimum marks are checked separately, so use the exact qualification page as well as the general APS.`
      case 'standard8':
        return `${uni.short} has no currently verified institution-specific 8-point calculation enabled in BOKAMOSO. I will not display a score until its current official formula and required subject set are confirmed.`
      case 'uj':
        return 'UJ’s 2027 prospectus calculates APS from the six NSC/IEB school-subject achievement ratings and excludes Life Orientation. The score uses the standard NSC 1–7 scale. English, Mathematics/Mathematical Literacy, Physical Sciences and other minimum marks are course-specific entry rules, so they are checked separately from the general APS.'
      case 'nwu':
        return 'NWU’s Council-approved Admissions Policy uses two official language subjects (one must be your language of education at Home Language or First Additional Language level) and Mathematics or Mathematical Literacy, followed by the next best three 20-credit subjects. Life Orientation is excluded and the eight-level points scale gives a maximum of 48. Set your school language in the profile to complete this calculation; NWU also requires at least 50% in the language of education at HL/FAL level, and programme-specific requirements still apply.'
      case 'wits':
        return 'Wits uses the best seven subjects, including Life Orientation. English and pure Mathematics receive the weighted points column, with a two-point bonus from 60%; Mathematical Literacy is scored in the other-subject column. Life Orientation contributes up to four points. Faculty-specific compulsory subjects must also be included.'
      case 'uwc':
        return 'UWC uses a fixed seven-subject set: English, an additional language, Mathematics or Mathematical Literacy, Life Orientation, and the best three other subjects. English and Mathematics use the higher points columns (up to 15); Mathematical Literacy is scored with other subjects, and Life Orientation contributes up to 3.'
      case 'uct':
        return 'UCT uses six subjects, with English and the programme-required subjects included. Life Orientation and Advanced Programme subjects are excluded, and a mark below 40% contributes zero. A course-specific APS can differ from the general six-subject estimate, so check the exact qualification rules and NBT requirements.'
      case 'unisa':
        return 'UNISA uses six recognised 20-credit NSC subjects and the standard 1–7 achievement scale. Life Orientation is excluded. The qualification may add its own required subjects, APS threshold or selection conditions, so check the exact programme entry page.'
      case 'ukzn':
        return 'UKZN’s 2027 prospectus says Life Orientation and Mathematics Paper 3 do not count, but its 90–100% prose conflicts with the adjacent table, which assigns 7 points through 100%. The official CAES calculator describes English, a second language, Mathematics/Maths Literacy and the best three others, but warns that it is still in testing. BOKAMOSO therefore keeps UKZN scoring disabled until the university confirms the final formula and band table.'
      case 'maties':
        return 'Stellenbosch selection scores are qualification-specific. The BEng formula, for example, is not the same as a general six-subject average. BOKAMOSO keeps the universal score disabled until the relevant programme formula is modelled.'
    }
  }
  return (
    'APS strategy depends on the institution:\n' +
    '• UP and UNISA: six recognised 20-credit subjects, excluding Life Orientation, on the NSC 1–7 scale.\n' +
    '• Wits: best seven including Life Orientation; English and pure Mathematics use a weighted points column, while Maths Literacy uses the other-subject column.\n' +
    '• UWC: a fixed seven-subject set, not simply the seven highest marks.\n' +
    '• UCT: six subjects including English and programme-required subjects; below 40% contributes zero.\n' +
    '• UJ: six NSC/IEB school subjects, excluding Life Orientation, on the standard 1–7 scale.\n' +
    '• NWU: two official languages (one the school language of education at HL/FAL level), Mathematics/Maths Literacy and the next best three; Life Orientation is excluded.\n' +
    '• UKZN and Stellenbosch remain pending where scoring conflicts or programme-specific formulas prevent safe general scoring.'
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
        ? '✓ listed minimums met'
        : m.status === 'close'
          ? '~ within reach'
          : '! further selection checks required'
      return `• ${m.course.name} — ${uni.short} (${flag})${m.course.note ? ` — ${m.course.note}` : ''}`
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
      ? matches.map((m) => `• ${m.course.name} — ${UNIVERSITY_MAP[m.course.uni].short}: ${m.status === 'qualify' ? 'listed minimums met' : m.status === 'close' ? 'close to the listed minimum' : 'additional selection checks required'}`)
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
        'APS means Admission Point Score. There is no single national formula. BOKAMOSO currently calculates the verified methods for UCT, Wits, UP, UWC and UNISA. UCT uses six percentage-based subjects with course-required subjects included; Wits uses a weighted seven-subject calculation including Life Orientation; UP and UNISA use six recognised subjects on the NSC 1–7 scale excluding Life Orientation; and UWC uses a fixed seven-subject set. UJ, UKZN, NWU and Stellenbosch remain visibly pending until the current rules or qualification-specific formulas are fully verified. An APS estimate is not an admission guarantee.',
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
