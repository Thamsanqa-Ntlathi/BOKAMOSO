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
    accent: '#E5B34C',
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
    accent: '#C65A77',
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
    accent: '#287C70',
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
    accent: '#E5B34C',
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
    accent: '#C65A77',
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
    accent: '#287C70',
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
    accent: '#E5B34C',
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
    accent: '#C65A77',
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
  imageAlt?: string
  imageSourceUrl?: string
  logo?: string
  targetId: string
  actionLabel: string
  accent: string
}

export const SPIRAL_ITEMS: SpiralItem[] = [
  {
    id: 'spiral-uct', kind: 'University', title: 'University of Cape Town', subtitle: 'Faculty of Science, Engineering & Built Environment routes',
    metric: '26', metricLabel: 'public universities to compare', image: 'https://images.unsplash.com/photo-1562774053-701939374585?auto=format&fit=crop&w=800&q=75',
    targetId: 'wizard', actionLabel: 'Calculate university APS', accent: '#E5B34C',
  },
  {
    id: 'spiral-software', kind: 'Career', title: 'Software Developer', subtitle: 'Design, build and test the systems people rely on',
    metric: '46', metricLabel: 'career profiles to explore', image: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Explore software & IT careers', accent: '#C65A77',
  },
  {
    id: 'spiral-engineering', kind: 'Career', title: 'Engineering & Trades', subtitle: 'From professional degrees to artisan trades',
    metric: '50', metricLabel: 'public TVET colleges listed', image: 'https://images.unsplash.com/photo-1581092160562-40aa08e78837?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Compare engineering paths', accent: '#287C70',
  },
  {
    id: 'spiral-health', kind: 'Career', title: 'Nursing & Health Sciences', subtitle: 'Care, clinical science and community health routes',
    metric: '519', metricLabel: 'university programme records', image: 'https://images.unsplash.com/photo-1559757148-5c350d0d3c56?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Explore health careers', accent: '#E5B34C',
  },
  {
    id: 'spiral-tvet', kind: 'TVET route', title: 'NC(V) & NATED Routes', subtitle: 'Technical and vocational study with workplace progression',
    metric: '3,106', metricLabel: 'source-linked TVET rows', image: 'https://images.unsplash.com/photo-1580582932707-520aed937b7b?auto=format&fit=crop&w=800&q=75',
    targetId: 'tvet', actionLabel: 'Find TVET programmes', accent: '#C65A77',
  },
  {
    id: 'spiral-wits', kind: 'University', title: 'University of the Witwatersrand', subtitle: 'Science, commerce, engineering and humanities pathways',
    metric: '26', metricLabel: 'configured APS/AP methods', image: 'https://images.unsplash.com/photo-1571260899304-425eee4c7efc?auto=format&fit=crop&w=800&q=75',
    targetId: 'wizard', actionLabel: 'Test my marks against Wits', accent: '#287C70',
  },
  {
    id: 'spiral-design', kind: 'Career', title: 'Architecture & Design', subtitle: 'Shape spaces, products and sustainable environments',
    metric: '2+', metricLabel: 'pathways per career (uni + TVET)', image: 'https://images.unsplash.com/photo-1487958449943-2429e8be8625?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Explore design careers', accent: '#E5B34C',
  },
  {
    id: 'spiral-nsc', kind: 'Planner tool', title: 'NSC Results Estimator', subtitle: 'Higher Certificate, Diploma and Bachelor’s patterns',
    metric: '7', metricLabel: 'package subjects + LOIT', image: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=800&q=75',
    targetId: 'nsc-planner', actionLabel: 'Open the NSC estimator', accent: '#C65A77',
  },
  {
    id: 'spiral-construction', kind: 'TVET route', title: 'Artisan & Trade Pathways', subtitle: 'Electrical, mechanical and construction opportunities',
    metric: '45', metricLabel: 'colleges with current listings', image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=85',
    targetId: 'tvet', actionLabel: 'Browse trade routes', accent: '#287C70',
  },
  {
    id: 'spiral-data', kind: 'Career', title: 'Data & Digital Careers', subtitle: 'Analytics, geospatial systems and digital innovation',
    metric: '0', metricLabel: 'scores shared without consent', image: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1000&q=85',
    targetId: 'careers', actionLabel: 'Discover digital careers', accent: '#E5B34C',
  },
  {
    id: 'spiral-plan', kind: 'Planner tool', title: 'My Personal Planner', subtitle: 'Shortlist, compare, track deadlines and milestones',
    metric: '4', metricLabel: 'qualifications side by side', image: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=75',
    targetId: 'planner', actionLabel: 'Open my planner', accent: '#C65A77',
  },
  {
    id: 'spiral-community', kind: 'University', title: 'Every Public University', subtitle: 'From UNISA to Rhodes, UJ, UKZN, UFS and beyond',
    metric: '100%', metricLabel: 'official-source linked data', image: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=75',
    targetId: 'wizard', actionLabel: 'Choose my universities', accent: '#287C70',
  },
]


/**
 * Two focused showcases for the homepage:
 * - every structured career profile is represented in the Career Options spiral;
 * - every public university is represented in the Universities spiral.
 */
interface CareerGalleryPhoto {
  image: string
  imageAlt: string
  imageSourceUrl: string
}

const pexelsImage = (photoId: string) =>
  `https://images.pexels.com/photos/${photoId}/pexels-photo-${photoId}.jpeg?auto=compress&cs=tinysrgb&w=1200`

/** One individually selected, career-specific photograph per profile.
 * Photo source pages are retained for attribution and verification.
 * Keep every photo ID unique so no two careers can share an image.
 */
const CAREER_GALLERY_PHOTOS: Record<string, CareerGalleryPhoto> = {
  'software-developer': {
    image: pexelsImage('35184837'),
    imageAlt: 'Software developer writing code at a laptop in a modern office',
    imageSourceUrl: 'https://www.pexels.com/photo/professional-web-developer-at-work-in-office-35184837/',
  },
  'data-scientist': {
    image: pexelsImage('36950633'),
    imageAlt: 'Data analyst studying charts and data visualisations on a tablet',
    imageSourceUrl: 'https://www.pexels.com/photo/analyst-using-tablet-for-data-visualization-36950633/',
  },
  'cybersecurity-analyst': {
    image: pexelsImage('5380655'),
    imageAlt: 'Cybersecurity analysts examining a computer system together',
    imageSourceUrl: 'https://www.pexels.com/photo/man-and-woman-hacking-a-computer-system-5380655/',
  },
  'network-cloud-engineer': {
    image: pexelsImage('442150'),
    imageAlt: 'Network engineer connecting and maintaining server rack cables',
    imageSourceUrl: 'https://www.pexels.com/photo/electronics-engineer-fixing-cables-on-server-442150/',
  },
  'electrical-engineer': {
    image: pexelsImage('9242271'),
    imageAlt: 'Electrical engineer assembling and testing an electronic circuit board',
    imageSourceUrl: 'https://www.pexels.com/photo/an-electrical-engineer-working-on-a-circuit-board-9242271/',
  },
  'mechatronic-engineer': {
    image: pexelsImage('34194567'),
    imageAlt: 'Mechatronics engineer working with an automated industrial robotic arm',
    imageSourceUrl: 'https://www.pexels.com/photo/industrial-robotic-arm-in-automated-setup-34194567/',
  },
  'mechanical-engineer': {
    image: pexelsImage('9242202'),
    imageAlt: 'Mechanical engineer operating precision workshop machinery',
    imageSourceUrl: 'https://www.pexels.com/photo/a-machine-in-a-workshop-9242202/',
  },
  'civil-engineer': {
    image: pexelsImage('8961153'),
    imageAlt: 'Civil engineers inspecting a construction site in hard hats',
    imageSourceUrl: 'https://www.pexels.com/photo/men-wearing-hard-hats-8961153/',
  },
  'chemical-engineer': {
    image: pexelsImage('8326470'),
    imageAlt: 'Chemical laboratory professional carrying out an experiment with glassware',
    imageSourceUrl: 'https://www.pexels.com/photo/man-in-white-coat-doing-an-experiment-8326470/',
  },
  'electrician': {
    image: pexelsImage('27928762'),
    imageAlt: 'Electrician inspecting and working inside an electrical distribution panel',
    imageSourceUrl: 'https://www.pexels.com/photo/a-man-is-working-on-an-electrical-panel-27928762/',
  },
  'boilermaker-welder': {
    image: pexelsImage('7650512'),
    imageAlt: 'Welder joining metal components in a fabrication workshop',
    imageSourceUrl: 'https://www.pexels.com/photo/a-welder-working-7650512/',
  },
  'millwright': {
    image: pexelsImage('7568415'),
    imageAlt: 'Millwright dismantling and inspecting industrial mechanical equipment',
    imageSourceUrl: 'https://www.pexels.com/photo/a-mechanic-working-on-a-dismantle-engine-7568415/',
  },
  'plumber': {
    image: pexelsImage('32588548'),
    imageAlt: 'Plumber repairing a water pipe with a wrench',
    imageSourceUrl: 'https://www.pexels.com/photo/plumber-repairing-pipe-with-wrench-indoors-32588548/',
  },
  'automotive-technician': {
    image: pexelsImage('8985725'),
    imageAlt: 'Automotive technician inspecting a vehicle engine in a workshop',
    imageSourceUrl: 'https://www.pexels.com/photo/mechanic-looking-at-an-engine-8985725/',
  },
  'solar-energy-technician': {
    image: pexelsImage('8853502'),
    imageAlt: 'Solar PV technician installing a rooftop solar panel',
    imageSourceUrl: 'https://www.pexels.com/photo/solar-technician-installing-solar-panel-8853502/',
  },
  'medical-doctor': {
    image: pexelsImage('8460100'),
    imageAlt: 'Doctor consulting with and examining a patient',
    imageSourceUrl: 'https://www.pexels.com/photo/a-doctor-checking-a-man-8460100/',
  },
  'professional-nurse': {
    image: pexelsImage('6129680'),
    imageAlt: 'Nurse taking a clinical sample from a patient',
    imageSourceUrl: 'https://www.pexels.com/photo/nurse-taking-sample-from-a-patient-6129680/',
  },
  'pharmacist': {
    image: pexelsImage('8657301'),
    imageAlt: 'Pharmacist reviewing and preparing medicines in a pharmacy',
    imageSourceUrl: 'https://www.pexels.com/photo/pharmacist-with-medicament-8657301/',
  },
  'physiotherapist': {
    image: pexelsImage('20860593'),
    imageAlt: 'Physiotherapist guiding a patient through a rehabilitation exercise',
    imageSourceUrl: 'https://www.pexels.com/photo/physiotherapist-instructing-a-patient-on-how-to-exercise-20860593/',
  },
  'biomedical-technologist': {
    image: pexelsImage('4149040'),
    imageAlt: 'Biomedical laboratory technologist examining a sample under a microscope',
    imageSourceUrl: 'https://www.pexels.com/photo/person-using-microscope-while-holding-test-tube-4149040/',
  },
  'dentist': {
    image: pexelsImage('3845736'),
    imageAlt: 'Dentist conducting a patient's dental check-up',
    imageSourceUrl: 'https://www.pexels.com/photo/dental-check-up-3845736/',
  },
  'chartered-accountant': {
    image: pexelsImage('8297220'),
    imageAlt: 'Chartered accountant reviewing financial statements and calculations',
    imageSourceUrl: 'https://www.pexels.com/photo/a-person-working-on-the-documents-using-a-calculator-8297220/',
  },
  'financial-analyst': {
    image: pexelsImage('38808472'),
    imageAlt: 'Financial analyst studying market charts on computer monitors',
    imageSourceUrl: 'https://www.pexels.com/photo/financial-trading-chart-on-a-monitor-screen-38808472/',
  },
  'tax-practitioner': {
    image: pexelsImage('6964119'),
    imageAlt: 'Tax practitioner preparing and checking tax documentation at a desk',
    imageSourceUrl: 'https://www.pexels.com/photo/preparing-documents-inside-the-office-6964119/',
  },
  'actuary': {
    image: pexelsImage('6779344'),
    imageAlt: 'Actuary modelling financial risk using calculations and data',
    imageSourceUrl: 'https://www.pexels.com/photo/a-person-using-calculator-6779344/',
  },
  'economist': {
    image: pexelsImage('36598869'),
    imageAlt: 'Economist analysing economic and market data at a workstation',
    imageSourceUrl: 'https://www.pexels.com/photo/detailed-stock-market-analysis-workspace-36598869/',
  },
  'business-manager': {
    image: pexelsImage('36765719'),
    imageAlt: 'Business manager leading a team strategy meeting',
    imageSourceUrl: 'https://www.pexels.com/photo/business-meeting-with-professional-team-in-office-36765719/',
  },
  'human-resources-practitioner': {
    image: pexelsImage('36733328'),
    imageAlt: 'Human resources practitioner conducting a professional job interview',
    imageSourceUrl: 'https://www.pexels.com/photo/professional-job-interview-in-modern-office-setting-36733328/',
  },
  'marketing-manager': {
    image: pexelsImage('17724742'),
    imageAlt: 'Marketing team planning a campaign using a strategy board',
    imageSourceUrl: 'https://www.pexels.com/photo/people-making-a-plan-on-a-board-17724742/',
  },
  'lawyer': {
    image: pexelsImage('7841443'),
    imageAlt: 'Lawyer reviewing a legal document in a professional office',
    imageSourceUrl: 'https://www.pexels.com/photo/an-attorney-in-blue-suit-holding-a-document-7841443/',
  },
  'teacher-primary': {
    image: pexelsImage('8923154'),
    imageAlt: 'Primary school teacher teaching learners in a classroom',
    imageSourceUrl: 'https://www.pexels.com/photo/a-teacher-teaching-in-the-classroom-8923154/',
  },
  'teacher-stem': {
    image: pexelsImage('8923042'),
    imageAlt: 'Mathematics and science teacher explaining a lesson to learners',
    imageSourceUrl: 'https://www.pexels.com/photo/a-teacher-teaching-the-students-in-the-classroom-8923042/',
  },
  'architect': {
    image: pexelsImage('9618126'),
    imageAlt: 'Architect building a detailed architectural scale model',
    imageSourceUrl: 'https://www.pexels.com/photo/architect-building-architectural-model-at-home-9618126/',
  },
  'town-planner': {
    image: pexelsImage('19000417'),
    imageAlt: 'Aerial view of an urban area used for town and regional planning',
    imageSourceUrl: 'https://www.pexels.com/photo/aerial-view-of-a-town-19000417/',
  },
  'quantity-surveyor': {
    image: pexelsImage('7937752'),
    imageAlt: 'Quantity surveyor reviewing building plans and construction measurements',
    imageSourceUrl: 'https://www.pexels.com/photo/architect-looking-at-the-floor-plan-7937752/',
  },
  'journalist-media-producer': {
    image: pexelsImage('10464798'),
    imageAlt: 'Journalist reporting on location with a microphone',
    imageSourceUrl: 'https://www.pexels.com/photo/a-reporter-holding-a-microphone-near-a-red-van-10464798/',
  },
  'graphic-ux-designer': {
    image: pexelsImage('9414330'),
    imageAlt: 'Graphic and UX designer creating a digital design using a pen tablet',
    imageSourceUrl: 'https://www.pexels.com/photo/a-person-drawing-on-a-graphics-tablet-9414330/',
  },
  'social-worker': {
    image: pexelsImage('9870154'),
    imageAlt: 'Social worker meeting with and supporting a client',
    imageSourceUrl: 'https://www.pexels.com/photo/social-worker-shaking-mans-hand-9870154/',
  },
  'agricultural-scientist': {
    image: pexelsImage('34411658'),
    imageAlt: 'Agricultural scientist examining crops during fieldwork',
    imageSourceUrl: 'https://www.pexels.com/photo/nigerian-farmer-examining-crops-in-field-34411658/',
  },
  'veterinarian': {
    image: pexelsImage('7469233'),
    imageAlt: 'Veterinarian examining a dog during an animal health consultation',
    imageSourceUrl: 'https://www.pexels.com/photo/doctor-checking-on-a-dog-7469233/',
  },
  'environmental-scientist': {
    image: pexelsImage('30824856'),
    imageAlt: 'Environmental scientist collecting and examining water samples in the field',
    imageSourceUrl: 'https://www.pexels.com/photo/hydrology-fieldwork-in-leningrad-oblast-swamp-30824856/',
  },
  'chef-hospitality': {
    image: pexelsImage('36242484'),
    imageAlt: 'Professional chef preparing food in a restaurant kitchen',
    imageSourceUrl: 'https://www.pexels.com/photo/professional-chefs-cooking-in-a-restaurant-kitchen-36242484/',
  },
  'psychologist': {
    image: pexelsImage('7579315'),
    imageAlt: 'Psychologist conducting a counselling session with a client',
    imageSourceUrl: 'https://www.pexels.com/photo/a-psychologist-giving-psychotherapy-session-7579315/',
  },
  'industrial-engineer': {
    image: pexelsImage('36692505'),
    imageAlt: 'Industrial engineer supervising automated machinery on a factory floor',
    imageSourceUrl: 'https://www.pexels.com/photo/engineer-supervises-robotic-machinery-in-factory-36692505/',
  },
  'supply-chain-logistics': {
    image: pexelsImage('6170405'),
    imageAlt: 'Supply chain professional inspecting parcels and warehouse inventory',
    imageSourceUrl: 'https://www.pexels.com/photo/a-man-inspecting-parcels-on-a-shelves-6170405/',
  },
  'cartographer-gis': {
    image: pexelsImage('10349587'),
    imageAlt: 'Field mapping professional using a laptop for geospatial surveying and navigation',
    imageSourceUrl: 'https://www.pexels.com/photo/volunteer-search-party-10349587/',
  },
}

export const CAREER_SPIRAL_ITEMS: SpiralItem[] = CAREERS.map((career, index) => {
  const photo = CAREER_GALLERY_PHOTOS[career.id]
  if (!photo) throw new Error(`Missing career-specific gallery photo for ${career.id}`)
  return {
    id: `career-${career.id}`,
    kind: 'Career',
    title: career.title,
    subtitle: career.summary,
    metric: String(index + 1).padStart(2, '0'),
    metricLabel: `of ${CAREERS.length} career options`,
    ...photo,
    targetId: 'careers',
    actionLabel: 'Explore this career',
    accent: '#E5B34C',
  }
})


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
  accent: '#E5B34C',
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
  accent: '#E5B34C',
}))
