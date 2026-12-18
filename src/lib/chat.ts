import type { ChatMessage, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { allMatches, findAlternatives } from './matching'
import { computeAps } from './aps'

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
  const paused = ctx.selectedUnis
    .map((uni) => ({ uni, result: computeAps(uni, ctx.profile) }))
    .filter(({ result }) => result.readiness !== 'ready')

  if (matches.length === 0) {
    if (paused.length > 0) {
      const names = paused.map(({ uni }) => uni.short).join(', ')
      const reason = paused[0].result.notes[0] ?? 'required profile or official-source checks are incomplete'
      return 'I cannot confirm course eligibility for ' + names + ' yet because BOKAMOSO has paused those calculations: ' + reason + ' This does not mean you do not qualify or have been rejected. Check the exact programme requirements in the institution’s official prospectus; the app will not turn an incomplete or unverified check into a negative decision.'
    }
    return 'There are no confirmed course matches in the programme records currently available. This is not a rejection or a final admission decision, and the catalogue may not contain every programme. Let’s check the exact subject requirements and compare other routes. Ask me "what are my alternatives" or "how do I improve my APS".'
  }
  const lines = matches.slice(0, limit).map((m) => {
    const uni = UNIVERSITY_MAP[m.course.uni]
    const flag = m.status === 'qualify' ? '✓' : '~'
    return flag + ' ' + m.course.name + ' — ' + uni.short + ' (APS ' + m.course.minAps + ' ' + uni.scaleLabel + ')'
  })
  const more = matches.length > limit ? '\n…plus ' + (matches.length - limit) + ' more in your results below.' : ''
  const pausedNote = paused.length > 0
    ? '\n\nI could not confirm results for ' + paused.map(({ uni }) => uni.short).join(', ') + ' because their calculations are paused for profile or official-source checks. That does not mean you do not qualify there.'
    : ''
  return 'Here’s where you currently stand:\n' + lines.join('\n') + more + pausedNote
}
function improveTips(ctx: ChatContext, input: string): string {
  const uni = uniMentioned(' ' + input.toLowerCase() + ' ') ?? ctx.selectedUnis[0]
  if (uni) {
    const aps = computeAps(uni, ctx.profile)
    if (aps.readiness !== 'ready') {
      return 'I cannot safely give institution-specific APS band advice for ' + uni.short + ' yet. BOKAMOSO has paused this calculation because ' + (aps.notes[0] ?? 'the method or programme rules are not verified for your selected intake') + '. I can still help you review your marks and interpret an official prospectus, but I will not guess how that institution counts them.'
    }
    switch (uni.method) {
      case 'up':
      case 'nwu':
        return uni.short + '’s verified 2027 method counts the six highest eligible subjects, excluding Life Orientation, on the NSC 1–7 scale. A mark crossing 30%, 40%, 50%, 60%, 70% or 80% moves up one subject point. Programme-specific subject minimums are separate, so use this score as a calculation—not an admission guarantee.'
      case 'pending':
        return uni.short + ' is in the institution directory, but its current APS formula has not been verified in this app. I will not guess how your marks are counted. Check the official prospectus and share the exact course requirements if you want help interpreting them.'
      case 'standard7':
        return uni.short + ' uses a verified standard 7-point scale on its best six subjects. Review the official subject-slot rules for your programme before relying on a band strategy; marks at 49%, 59%, 69% and 79% are close to the next band.'
      case 'standard8':
        return uni.short + ' uses a verified eight-point scale for this intake. Check the official rules to confirm which six subjects are counted and how 90%+ is treated before using a band strategy.'
      default:
        return 'The formula for ' + uni.short + ' is ready for this intake, but detailed subject-by-subject advice still depends on the exact programme requirements. Share the official prospectus requirement and I can help interpret it.'
    }
  }
  return 'APS rules differ by institution and intake year, so do not assume one band strategy applies everywhere. For UP and NWU, whose 2027 six-subject NSC 1–7 methods are verified in this version, the subject-point boundaries are 30%, 40%, 50%, 60%, 70% and 80%; Life Orientation is excluded. Programme-specific subject minimums still apply. For another university, check its current official prospectus before relying on a particular formula.'
}
function alternatives(input: string, ctx: ChatContext): string {
  const field = FIELD_WORDS.find((f) => input.includes(f)) ?? ''
  const alts = findAlternatives(field || 'engineering', ctx.profile, ctx.selectedUnis, 4)

  const encouragement =
    'Missing one course’s minimum does not close your future — it reroutes it. Here are routes that keep the same door open or open a neighbouring one:\n'

  if (alts.length > 0) {
    const lines = alts.map((m) => {
      const uni = UNIVERSITY_MAP[m.course.uni]
      const flag = m.status === 'qualify' ? '✓ you already qualify' : '~ within reach'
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
        'Funding rules and application windows can change, and eligibility depends on your circumstances and chosen institution. NSFAS provides financial assistance to eligible students at public universities and TVET colleges; check the current eligibility criteria, allowance rules and application status on the official NSFAS website. Also check the official bursary and financial-aid page for each institution and relevant SETA opportunities. Do not rely on an agent who promises guaranteed funding or admission.',
    }

  if (has(input, ['apply', 'application', 'deadline', 'when do', 'open', 'closing']))
    return {
      role: 'assistant',
      text:
        'Application dates and fees are not the same across South African institutions. They can differ by intake year, qualification, campus and programme, and selection programmes may close earlier than the general application period. For each course, check the institution’s current official admissions portal and prospectus for: the opening and closing dates, campus, required documents, application fee, any fee waiver rules, and extra selection steps. Some institutions use Grade 11 results for provisional assessment, but the current programme rules decide this and final selection normally depends on final results. Do not use a date or fee quoted for another university as a substitute.',
    }

  if (has(input, ['nbt']))
    return {
      role: 'assistant',
      text:
        'The National Benchmark Tests assess academic readiness. The AQL assesses academic and quantitative literacy, while MAT assesses mathematics. Whether you need one or both depends on the exact institution and programme. Check the current official course requirements and NBT registration information for the applicable test, dates, result-sharing rules and fees before booking. BOKAMOSO will not assume that every programme requires an NBT.',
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
      ? matches.map((m) => `• ${m.course.name} — ${UNIVERSITY_MAP[m.course.uni].short}: ${m.status === 'qualify' ? 'published minimums currently met' : 'close to the published minimum'}`)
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

  if (has(input, ['aps', 'how is it calculated', 'how does', 'points score', 'what is aps', 'explain'])) {
    if (ctx.selectedUnis.length === 0) {
      return {
        role: 'assistant',
        text: 'APS means Admission Point Score. South African institutions do not all use the same formula. Select the institutions you want to compare, then BOKAMOSO will either show a score from a method verified for your intake year or explain why the calculation is paused. Programme subject minimums and selection steps are checked separately.',
      }
    }

    const institutionLines = ctx.selectedUnis.map((uni) => {
      const result = computeAps(uni, ctx.profile)
      if (result.readiness === 'ready') {
        return `• ${uni.short}: ${result.total} ${uni.scaleLabel} (method source checked for the ${ctx.profile.admissionYear} intake)`
      }
      const reason = result.notes[0] ?? 'The profile or official source check is incomplete.'
      return `• ${uni.short}: no score shown — ${reason}`
    })

    return {
      role: 'assistant',
      text:
        'APS is a university-specific score, not a national formula. Here is the current status for the institutions you selected:\\n' +
        institutionLines.join('\\n') +
        '\\n\\nA ready APS calculation is not a programme admission decision. Each course can have its own subject minimums, campus/language rules, NBTs, portfolios, selection steps and capacity limits. A paused calculation does not mean you do not qualify.',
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
