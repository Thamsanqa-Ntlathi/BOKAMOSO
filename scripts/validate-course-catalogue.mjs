import { readFileSync } from 'node:fs'

const root = new URL('../', import.meta.url)
const courseSource = readFileSync(new URL('../src/data/courses.ts', import.meta.url), 'utf8')
const universitySource = readFileSync(new URL('../src/data/universities.ts', import.meta.url), 'utf8')
const readmeSource = readFileSync(new URL('../README.md', import.meta.url), 'utf8')
const completionSource = readFileSync(new URL('../docs/PROJECT_COMPLETION_REGISTER.md', import.meta.url), 'utf8')
const errors = []

const universityIds = new Set(
  [...universitySource.matchAll(/\bid:\s*'([^']+)'/g)].map(([, id]) => id),
)

// Each course starts with an id at four spaces and ends at the next two-space
// object close. Nested requirement objects are kept inside that outer block.
const starts = [...courseSource.matchAll(/^[ \t]{2}\{\r?\n[ \t]{4}id:\s*'([^']+)'/gm)]
const courses = starts.map((match, index) => {
  const start = match.index
  const close = courseSource.slice(start).match(/^  \},?[ \t]*$/m)
  if (!close || close.index === undefined) {
    errors.push(`Could not find closing boundary for course ${match[1]}`)
    return null
  }
  const body = courseSource.slice(start, start + close.index + close[0].length)
  const readString = (field) => body.match(new RegExp(`^[ \\t]{4}${field}:\\s*'([^']*)'`, 'm'))?.[1] ?? ''
  const readNumber = (field) => {
    const value = body.match(new RegExp(`^[ \\t]{4}${field}:\\s*(\\d+(?:\\.\\d+)?)`, 'm'))?.[1]
    return value === undefined ? Number.NaN : Number(value)
  }
  const hasField = field => new RegExp(`^[ \\t]{4}${field}:`, 'm').test(body)
  return {
    id: match[1],
    uni: readString('uni'),
    name: readString('name'),
    faculty: readString('faculty'),
    minAps: readNumber('minAps'),
    needsVerification: /^    needsVerification:\s*true\s*$/m.test(body),
    note: readString('note'),
    officialSourceUrl: readString('officialSourceUrl'),
    sourceTitle: readString('sourceTitle'),
    lastCheckedAt: readString('lastCheckedAt'),
    hasRequirements: hasField('requirements'),
    hasCareers: hasField('careers'),
    hasAnySourceMetadata: ['officialSourceUrl', 'sourceTitle', 'lastCheckedAt'].some(hasField),
  }
}).filter(Boolean)

const unique = values => new Set(values).size === values.length
const checkedDate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value))
const courseIds = courses.map(course => course.id)
if (!courses.length) errors.push('No course records were parsed')
if (!unique(courseIds)) errors.push('Duplicate course IDs found')

for (const course of courses) {
  if (!course.id) errors.push('Course has an empty ID')
  if (!universityIds.has(course.uni)) errors.push(`Course ${course.id} references unknown university ${course.uni}`)
  if (!course.name || !course.faculty) errors.push(`Course ${course.id} is missing a name or faculty`)
  if (!Number.isFinite(course.minAps) || course.minAps < 0) errors.push(`Course ${course.id} has an invalid APS minimum`)
  if (!course.hasRequirements || !course.hasCareers) errors.push(`Course ${course.id} is missing requirements or career metadata`)
  if (course.needsVerification && !course.note) errors.push(`Unverified course ${course.id} must explain why verification is outstanding`)
  if (course.hasAnySourceMetadata) {
    if (!course.officialSourceUrl.startsWith('https://')) errors.push(`Course ${course.id} has incomplete or non-HTTPS source metadata`)
    if (!course.sourceTitle) errors.push(`Course ${course.id} has no source title`)
    if (!checkedDate(course.lastCheckedAt)) errors.push(`Course ${course.id} has an invalid source-check date`)
  }
}

const universityCount = new Set(courses.map(course => course.uni)).size
const needsVerificationCount = courses.filter(course => course.needsVerification).length
const readmeCourse = readmeSource.match(/\|\s*University course catalogue\s*\|\s*(\d+) programme records across (\d+) universities\s*\|/)
const readmeReview = readmeSource.match(/\|\s*Course records needing further verification\s*\|\s*(\d+)\s*\|/)
const registerCourse = completionSource.match(/\|\s*University course records\s*\|\s*(\d+) across (\d+) universities\s*\|/)
const registerReview = completionSource.match(/\|\s*Course records flagged for verification\s*\|\s*(\d+)\s*\|/)

if (!readmeCourse || Number(readmeCourse[1]) !== courses.length || Number(readmeCourse[2]) !== universityCount) {
  errors.push(`README course coverage is stale: expected ${courses.length} records across ${universityCount} universities`)
}
if (!readmeReview || Number(readmeReview[1]) !== needsVerificationCount) {
  errors.push(`README verification count is stale: expected ${needsVerificationCount}`)
}
if (!registerCourse || Number(registerCourse[1]) !== courses.length || Number(registerCourse[2]) !== universityCount) {
  errors.push(`Completion register course coverage is stale: expected ${courses.length} records across ${universityCount} universities`)
}
if (!registerReview || Number(registerReview[1]) !== needsVerificationCount) {
  errors.push(`Completion register verification count is stale: expected ${needsVerificationCount}`)
}

if (errors.length) {
  console.error('University course catalogue validation failed:')
  errors.forEach(error => console.error(`- ${error}`))
  process.exitCode = 1
} else {
  console.log(`University course catalogue validation passed: ${courses.length} unique records across ${universityCount} universities; ${needsVerificationCount} records explicitly held for verification.`)
}
