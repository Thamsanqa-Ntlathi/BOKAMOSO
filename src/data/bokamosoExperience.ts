import { UNIVERSITIES } from './universities'
import { CAREERS } from './careers'

/** Confirmed BOKAMOSO story and spiral showcase content (Plan Part C). */

export interface BokamosoStoryPanel {
  key: string
  letter: string
  title: string
  story: string
  detail: string
  targetId: string
  ctaLabel: string
  image: string
  accent: string
}

export const BOKAMOSO_STORY: BokamosoStoryPanel[] = [
  {
    key: 'begin',
    letter: 'B',
    title: 'Begin with a Dream',
    story: 'Every great future starts with a dream.',
    detail: 'Picture the life you want to build — whether that means a university degree, a technical trade, or creating something of your own.',
    targetId: 'spiral',
    ctaLabel: 'Explore inspiring paths',
    image: 'https://images.unsplash.com/photo-1627556704290-2b1f5853ff78?auto=format&fit=crop&w=1400&q=80',
    accent: '#C7D5EA',
  },
  {
    key: 'open',
    letter: 'O',
    title: 'Open Your Mind',
    story: 'Discover possibilities you may never have considered.',
    detail: 'Look beyond the handful of careers you already know. Browse 46 career profiles, 519 university programme records and thousands of TVET routes.',
    targetId: 'careers',
    ctaLabel: 'Open the Career Explorer',
    image: 'https://images.unsplash.com/photo-1427504494785-3a9ca7044f45?auto=format&fit=crop&w=1400&q=80',
    accent: '#9FB4D4',
  },
  {
    key: 'know',
    letter: 'K',
    title: 'Know Your Potential',
    story: 'Understand your strengths, subjects and academic results.',
    detail: 'Enter your Grade 11 or matric marks once and see what they unlock using tested NSC patterns and 26 configured university scoring methods.',
    targetId: 'wizard',
    ctaLabel: 'Calculate my APS and NSC',
    image: 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=1400&q=80',
    accent: '#718DB9',
  },
  {
    key: 'access',
    letter: 'A',
    title: 'Access Opportunities',
    story: 'Explore universities, TVET colleges and qualifications.',
    detail: 'Compare all 26 public universities and 50 public TVET colleges, with official source links and clear distinction between listings and open intakes.',
    targetId: 'tvet',
    ctaLabel: 'Browse TVET colleges',
    image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=1400&q=80',
    accent: '#C7D5EA',
  },
  {
    key: 'make',
    letter: 'M',
    title: 'Make Informed Choices',
    story: 'Compare courses, requirements and career pathways.',
    detail: 'Compare up to four qualifications side by side, check subject minimums and Life Orientation rules, and see alternative routes when a threshold is not met yet.',
    targetId: 'planner',
    ctaLabel: 'Compare qualifications',
    image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=1400&q=80',
    accent: '#9FB4D4',
  },
  {
    key: 'organise',
    letter: 'O',
    title: 'Organise Your Future',
    story: 'Build a personalised study and application plan.',
    detail: 'Keep your shortlist, application progress stages, personal milestones and closing-date calendar together in one private planner stored on your device.',
    targetId: 'planner',
    ctaLabel: 'Build my plan',
    image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1400&q=80',
    accent: '#718DB9',
  },
  {
    key: 'step',
    letter: 'S',
    title: 'Step Forward',
    story: 'Take action towards your educational and career goals.',
    detail: 'Follow official application links, check NSFAS funding dates, and ask the Guide to explain requirements in plain language — never guarantees.',
    targetId: 'wizard',
    ctaLabel: 'Start with my subjects',
    image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80',
    accent: '#C7D5EA',
  },
  {
    key: 'own',
    letter: 'O',
    title: 'Own Your Future',
    story: 'Turn your ambitions into opportunities.',
    detail: 'You are more than a single score. Walk into the next chapter with clear information, verified sources and a plan you built yourself.',
    targetId: 'planner',
    ctaLabel: 'Review my action plan',
    image: 'https://images.unsplash.com/photo-1523240795612-9a054b0db644?auto=format&fit=crop&w=1400&q=80',
    accent: '#9FB4D4',
  },
]


export interface SpiralItem {
  id: string
  kind: 'University' | 'Career' | 'TVET route' | 'Planner tool'
  title: string
  subtitle: string
  metric: string
  metricLabel: string
  image: string
  logo?: string
  targetId: string
  actionLabel: string
  accent: string
}

export const SPIRAL_ITEMS: SpiralItem[] = [
  {
    id: 'spiral-uct', kind: 'University', title: 'University of Cape Town', subtitle: 'Faculty of Science, Engineering & Built Environment routes',
    metric: '26', metricLabel: 'public universities to compare', image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=75',
    targetId: 'wizard', actionLabel: 'Calculate university APS', accent: '#C7D5EA',
  },
  {
    id: 'spiral-software', kind: 'Career', title: 'Software Developer', subtitle: 'Design, build and test the systems people rely on',
    metric: '46', metricLabel: 'career profiles to explore', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Explore software & IT careers', accent: '#9FB4D4',
  },
  {
    id: 'spiral-engineering', kind: 'Career', title: 'Engineering & Trades', subtitle: 'From professional degrees to artisan trades',
    metric: '50', metricLabel: 'public TVET colleges listed', image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Compare engineering paths', accent: '#718DB9',
  },
  {
    id: 'spiral-health', kind: 'Career', title: 'Nursing & Health Sciences', subtitle: 'Care, clinical science and community health routes',
    metric: '519', metricLabel: 'university programme records', image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Explore health careers', accent: '#C7D5EA',
  },
  {
    id: 'spiral-tvet', kind: 'TVET route', title: 'NC(V) & NATED Routes', subtitle: 'Technical and vocational study with workplace progression',
    metric: '3,106', metricLabel: 'source-linked TVET rows', image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=75',
    targetId: 'tvet', actionLabel: 'Find TVET programmes', accent: '#9FB4D4',
  },
  {
    id: 'spiral-wits', kind: 'University', title: 'University of the Witwatersrand', subtitle: 'Science, commerce, engineering and humanities pathways',
    metric: '26', metricLabel: 'configured APS/AP methods', image: 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=800&q=75',
    targetId: 'wizard', actionLabel: 'Test my marks against Wits', accent: '#718DB9',
  },
  {
    id: 'spiral-design', kind: 'Career', title: 'Architecture & Design', subtitle: 'Shape spaces, products and sustainable environments',
    metric: '2+', metricLabel: 'pathways per career (uni + TVET)', image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Explore design careers', accent: '#C7D5EA',
  },
  {
    id: 'spiral-nsc', kind: 'Planner tool', title: 'NSC Results Estimator', subtitle: 'Higher Certificate, Diploma and Bachelor’s patterns',
    metric: '7', metricLabel: 'package subjects + LOIT', image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=75',
    targetId: 'nsc-planner', actionLabel: 'Open the NSC estimator', accent: '#9FB4D4',
  },
  {
    id: 'spiral-construction', kind: 'TVET route', title: 'Artisan & Trade Pathways', subtitle: 'Electrical, mechanical and construction opportunities',
    metric: '45', metricLabel: 'colleges with current listings', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=85',
    targetId: 'tvet', actionLabel: 'Browse trade routes', accent: '#718DB9',
  },
  {
    id: 'spiral-data', kind: 'Career', title: 'Data & Digital Careers', subtitle: 'Analytics, geospatial systems and digital innovation',
    metric: '0', metricLabel: 'scores shared without consent', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Discover digital careers', accent: '#C7D5EA',
  },
  {
    id: 'spiral-plan', kind: 'Planner tool', title: 'My Personal Planner', subtitle: 'Shortlist, compare, track deadlines and milestones',
    metric: '4', metricLabel: 'qualifications side by side', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=75',
    targetId: 'planner', actionLabel: 'Open my planner', accent: '#9FB4D4',
  },
  {
    id: 'spiral-community', kind: 'University', title: 'Every Public University', subtitle: 'From UNISA to Rhodes, UJ, UKZN, UFS and beyond',
    metric: '100%', metricLabel: 'official-source linked data', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=75',
    targetId: 'wizard', actionLabel: 'Choose my universities', accent: '#718DB9',
  },
]


/**
 * Two focused showcases for the homepage:
 * - every structured career profile is represented in the Career Options spiral;
 * - every public university is represented in the Universities spiral.
 */
const CAREER_GALLERY_IMAGES: Record<string, string> = {
  'IT & Digital': 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=75',
  'Engineering & Industrial': 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=800&q=75',
  'Artisan & Technical Trades': 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=800&q=75',
  'Health & Medicine': 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=75',
  'Nursing, Allied & Mental Health': 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=75',
  'Business, Finance & Law': 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=800&q=75',
  'Education & Social Services': 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=800&q=75',
  'Built Environment & Design': 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=800&q=75',
  'Media, Design & Hospitality': 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?auto=format&fit=crop&w=800&q=75',
  'Agriculture, Environment & Life Sciences': 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=75',
  'Hospitality & Tourism': 'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=75',
}


const UNIVERSITY_GALLERY_IMAGES = [
  'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1564981797816-1043664bf78d?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=800&q=75',
  'https://images.unsplash.com/photo-1498243691581-b145c3f54a5a?auto=format&fit=crop&w=800&q=75',
]

export const CAREER_SPIRAL_ITEMS: SpiralItem[] = CAREERS.map((career, index) => ({
  id: `career-${career.id}`,
  kind: 'Career',
  title: career.title,
  subtitle: career.summary,
  metric: String(index + 1).padStart(2, '0'),
  metricLabel: `of ${CAREERS.length} career options`,
  image: CAREER_GALLERY_IMAGES[career.category] || 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?auto=format&fit=crop&w=800&q=75',
  targetId: 'careers',
  actionLabel: 'Explore this career',
  accent: '#C7D5EA',
}))

// Public university logo references from the 26-institution directory:
// https://www.universityandcollegeapp.co.za/List_of_Universities.html
const UNIVERSITY_LOGOS: Record<string, string> = {
  "uct": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/uct_icon.png",
  "wits": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/wits_icon.png",
  "up": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/up_icon.jpg",
  "uj": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/uj_icon.png",
  "ukzn": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/ukzn_icon.png",
  "nwu": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/nwu_icon.png",
  "uwc": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/uwc_icon.jpg",
  "maties": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/stellies_icon.png",
  "cput": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/cput_icon.png",
  "cut": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/cut.jpg",
  "dut": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/dut_icon.png",
  "mut": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/mut_icon.png",
  "nmu": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/nmu_icon.png",
  "ru": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/rhodes_icon.png",
  "smu": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/smu_icon.png",
  "spu": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/spu_icon.png",
  "tut": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/tut_icon.png",
  "unisa": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/unisa_icon.png",
  "ufs": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/ufs_icon.png",
  "ufh": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/ufh_icon.png",
  "ul": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/ul_icon.png",
  "ump": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/ump_icon.png",
  "univen": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/univen_icon.png",
  "uzulu": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/uzl_icon.png",
  "vut": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/vut_icon.png",
  "wsu": "https://www.universityandcollegeapp.co.za/Icons/University%20logos/wsu_icon.png"
}

export const UNIVERSITY_SPIRAL_ITEMS: SpiralItem[] = UNIVERSITIES.map((university, index) => ({
  id: `university-${university.id}`,
  kind: 'University',
  title: university.name,
  subtitle: university.vibe || `Explore programmes and admission requirements at ${university.name}.`,
  metric: university.short,
  metricLabel: [university.city, university.province].filter(Boolean).join(' · '),
  image: UNIVERSITY_GALLERY_IMAGES[index % UNIVERSITY_GALLERY_IMAGES.length],
  logo: UNIVERSITY_LOGOS[university.id],
  targetId: 'wizard',
  actionLabel: 'Explore university options',
  accent: '#C7D5EA',
}))
