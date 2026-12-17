import type { ChatMessage, LearnerProfile, University } from '@/types'
import { UNIVERSITY_MAP } from '@/data/universities'
import { TVET_COLLEGES, TVET_PROGRAMMES } from '@/data/tvet'
import { allMatches, findAlternatives } from './matching'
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
    const hasPublishedApsFloor = m.course.minAps > 0 ||
      Object.values(m.course.minApsBySubject ?? {}).some((minimum) => minimum > 0)
    if (!hasPublishedApsFloor && m.course.scoreType !== 'not-calculated' && m.course.thresholdDescription) {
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
      case 'standard7':
        return `${uni.short} uses the standard 7-point scale on your best 6 subjects (excluding LO). Band boundaries are everything: 49→50%, 59→60%, 69→70% and 79→80% each buy a full point for far less effort than raising a 71% to 78%. Hunt the marks sitting just below a boundary.`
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
      default:
        return `${uni.short}: ${uni.methodNote} Check the exact programme page as well, because individual qualifications can have additional subject thresholds or selection rules.`
    }
  }
  return [
    'General APS strategy:',
    '• Standard-scale universities (UP, UJ and NWU for its 2027 prospectus): 49→50%, 59→60%, 69→70% and 79→80% each add a point.',
    '• UKZN uses an 8-point scale: 89→90% adds an eighth point.',
    '• Wits counts the best seven including LO. English and pure Maths get bonus points from 60%; Maths Literacy does not get the pure-Maths bonus.',
    '• UWC uses seven fixed components. English and pure Maths get the higher points column; Maths Literacy is scored as an other subject.',
    '• UCT adds percentages for the six counted subjects, but any subject below 40% scores zero. English and course-required subjects must be included.',
    '• WSU counts the best Home Language and First Additional Language, then the best four remaining subjects; required programme subjects must be in those four.',
    '• UNIVEN counts the best seven subjects, excludes LO and scores eligible percentages as mark ÷ 10; bachelor entry also needs four subjects at 50% or higher.',
    '• Stellenbosch shows a general average, but some faculties use a separate selection mark.',
  ].join('\\n')
}

function alternatives(input: string, ctx: ChatContext): string {
  const field = FIELD_WORDS.find((f) => input.includes(f)) ?? ''
  const alts = findAlternatives(field || 'engineering', ctx.profile, ctx.selectedUnis, 4)

  const encouragement =
    'Missing one course’s minimum does not close your future — it reroutes it. Here are routes that keep the same door open or open a neighbouring one:\n'

  if (alts.length > 0) {
    const lines = alts.map((m) => {
      const uni = UNIVERSITY_MAP[m.course.uni]
      const flag = m.status === 'qualify' ? '✓ listed minimums met' : '~ close to the listed minimum'
      return `• ${m.course.name} — ${uni.short} (${flag}; APS ${m.requiredAps} ${uni.scaleLabel})${m.course.note ? ` — ${m.course.note}` : ''}`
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

  if (has(input, ['tvet', 'college', 'artisan', 'vocational', 'nc(v)', 'n4', 'n6'])) {
    const fieldTerms = ['electrician', 'plumber', 'welder', 'millwright', 'boilermaker', 'diesel mechanic', 'fitter', 'bricklayer', 'carpenter', 'computer technician', 'cybersecurity', 'solar', 'chef', 'hairdressing', 'bookkeeper', 'early childhood']
    const requestedTerm = fieldTerms.find((term) => input.includes(term))
    const matches = TVET_PROGRAMMES.filter((programme) =>
      !requestedTerm || `${programme.name} ${programme.field}`.toLowerCase().includes(requestedTerm),
    )
    const provinceColleges = ctx.profile.province
      ? TVET_COLLEGES.filter((college) => college.province === ctx.profile.province)
      : TVET_COLLEGES
    const localMatches = matches
      .filter((programme) => programme.colleges.some((college) => provinceColleges.some((local) => local.name === college)))
      .slice(0, 6)
    const localLines = localMatches.map((programme) => {
      const providers = programme.colleges.filter((name) => provinceColleges.some((college) => college.name === name))
      return `• ${programme.name}: ${providers.join(', ')}`
    })
    const noLocal = ctx.profile.province
      ? `I did not find a provider for that search term in ${ctx.profile.province} in the selected 2026 DHET occupational list. This does not mean no college in the province offers a related NC(V), NATED or other programme.`
      : 'Choose your province in the profile section to narrow the 2026 provider list to colleges near you.'
    return {
      role: 'assistant',
      text:
        `TVET is a practical post-school route, and it does not use university APS. The directory currently contains ${TVET_COLLEGES.length} public colleges and ${TVET_PROGRAMMES.length} qualification/provider entries from DHET's 2026 occupational programme register.\\n\\n` +
        (localLines.length ? `Possible matches${ctx.profile.province ? ` in ${ctx.profile.province}` : ''}:\\n${localLines.join('\\n')}\\n\\n` : `${noLocal}\\n\\n`) +
        'The register is not a full catalogue of every NC(V), NATED/Report 191 or short course. A provider listing does not guarantee a current intake, a campus opening or a place. Check the college prospectus and contact the campus about entry requirements, applications, workplace placement and current NSFAS rules.\\n\\n' +
        'Common qualification routes include NC(V), NATED/Report 191 and occupational or artisan programmes. The correct route depends on the qualification and your previous studies.',
      chips: ['Find engineering TVET routes', 'Find IT TVET routes', 'How does NSFAS work?'],
    }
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

  if (has(input, ['aps', 'how is it calculated', 'how does', 'points score', 'what is aps', 'explain']))
    return {
      role: 'assistant',
      text:
        `APS means Admission Point Score, but each university defines its own calculation. Bokamoso currently models: UCT's six-subject percentage score (maximum 600); Wits' best seven including LO, with English and Mathematics weighting (maximum 56); UWC's seven specified components, including English, an additional language, Maths or Maths Literacy, LO and the best three other subjects (maximum 65); UP, UJ and NWU's six-subject, 7-point scale (maximum 42); UKZN's six-subject scale with 8 points for 90%+ (maximum 48); UFS's six academic subjects plus a Life Orientation bonus (maximum 49); Rhodes University's six-subject percentage/10 score, excluding LO (maximum 60); and a general Stellenbosch six-subject average. Some faculties use different selection scores or additional tests, so always check the current prospectus.`,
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
