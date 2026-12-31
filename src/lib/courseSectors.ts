import type { Course, CourseMatch } from '@/types'

export interface CourseSector {
  key: string
  label: string
  description: string
  order: number
}

export interface CourseSectorGroup extends CourseSector {
  matches: CourseMatch[]
}

const SECTORS: Array<CourseSector & { pattern: RegExp }> = [
  {
    key: 'business-finance',
    label: 'Business & Finance',
    description: 'Accounting, finance, economics, commerce and management.',
    order: 1,
    pattern: /\\b(business|commerce|finance|accounting|economics|actuarial|management|marketing|taxation|auditing|banking|investment|entrepreneurship|human resources|supply chain|logistics)\\b/i,
  },
  {
    key: 'technology-computing',
    label: 'Technology & Computing',
    description: 'Computer science, software, information systems, data and ICT.',
    order: 2,
    pattern: /computer|computing|information technology|\\binformation systems\\b|informatics|software|data science|cyber ?security|network engineering|artificial intelligence|\\bICT\\b/i,
  },
  {
    key: 'law-governance',
    label: 'Law & Governance',
    description: 'Law degrees, legal studies, public governance and justice.',
    order: 3,
    pattern: /\\blaw\\b|\\blegal\\b|\\bLLB\\b|jurisprudence|criminology|public governance|public administration/i,
  },
  {
    key: 'engineering-built-environment',
    label: 'Engineering & Built Environment',
    description: 'Engineering, architecture, construction, planning and surveying.',
    order: 4,
    pattern: /engineer|built environment|architecture|quantity survey|construction|urban planning|town planning|geomatics|surveying/i,
  },
  {
    key: 'health-medicine',
    label: 'Health & Medicine',
    description: 'Medicine, nursing, pharmacy, rehabilitation and health professions.',
    order: 5,
    pattern: /medicine|medical|health|nurs|pharmacy|pharmaceutical|dentistry|dental|physiotherap|occupational therap|radiograph|optometr|emergency care|biomedical|clinical/i,
  },
  {
    key: 'science-agriculture',
    label: 'Science & Agriculture',
    description: 'Natural sciences, mathematics, agriculture, food and the environment.',
    order: 6,
    pattern: /agricultur|agronom|veterinar|animal science|environment|forestry|geology|natural science|biology|chemistry|physics|mathematics|biochemistry|microbiology|zoology|botany|food science|ecology/i,
  },
  {
    key: 'education-teaching',
    label: 'Education & Teaching',
    description: 'Teacher education, foundation phase and education studies.',
    order: 7,
    pattern: /education|teaching|teacher|pedagog/i,
  },
  {
    key: 'arts-media-design',
    label: 'Arts, Media & Design',
    description: 'Creative arts, design, music, film, communication and media.',
    order: 8,
    pattern: /fine arts|visual arts|music|drama|film|media|journalism|communication|graphic design|fashion|performing arts|theatre|theater|creative|animation|multimedia/i,
  },
  {
    key: 'hospitality-tourism',
    label: 'Hospitality & Tourism',
    description: 'Tourism, hospitality, travel, events and hotel management.',
    order: 9,
    pattern: /hospitality|tourism|hotel|travel|event management|culinary/i,
  },
  {
    key: 'humanities-social-sciences',
    label: 'Humanities & Social Sciences',
    description: 'Psychology, languages, history, social work and human sciences.',
    order: 10,
    pattern: /humanit|psychology|social work|sociolog|anthropolog|history|language|linguistic|politics|philosophy|international relations|development studies|social science|religious studies/i,
  },
]

const OTHER_SECTOR: CourseSector = {
  key: 'other-study-areas',
  label: 'Other Study Areas',
  description: 'Other programmes listed in the university catalogue.',
  order: 99,
}

function findSector(text: string): CourseSector | undefined {
  const match = SECTORS.find((sector) => sector.pattern.test(text))
  if (!match) return undefined
  return { key: match.key, label: match.label, description: match.description, order: match.order }
}

/**
 * Assign a programme to a broad browse sector using its title and career
 * pathways first, then its faculty as a fallback. This is navigation only:
 * it never changes the admission calculation or match status.
 */
export function getCourseSector(course: Course): CourseSector {
  const programmeText = `${course.name} ${course.careers.join(' ')}`
  return findSector(programmeText) ?? findSector(course.faculty) ?? OTHER_SECTOR
}

export function groupCourseMatchesBySector(matches: CourseMatch[]): CourseSectorGroup[] {
  const groups = new Map<string, CourseSectorGroup>()

  for (const match of matches) {
    const sector = getCourseSector(match.course)
    const current = groups.get(sector.key)
    if (current) {
      current.matches.push(match)
    } else {
      groups.set(sector.key, { ...sector, matches: [match] })
    }
  }

  return [...groups.values()].sort((a, b) => a.order - b.order || a.label.localeCompare(b.label))
}
