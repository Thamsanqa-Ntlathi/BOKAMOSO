/** Canonical CAPS subject keys used across the app */
export const SUBJECTS: { key: string; label: string }[] = [
  // DBE FET subject options: all 11 languages at Home Language / First Additional Language level, plus listed non-language subjects.
  { key: 'english-hl', label: 'English Home Language' },
  { key: 'english-fal', label: 'English First Additional Language' },
  { key: 'afrikaans-hl', label: 'Afrikaans Home Language' },
  { key: 'afrikaans-fal', label: 'Afrikaans First Additional Language' },
  { key: 'isindebele-hl', label: 'isiNdebele Home Language' },
  { key: 'isindebele-fal', label: 'isiNdebele First Additional Language' },
  { key: 'isixhosa-hl', label: 'isiXhosa Home Language' },
  { key: 'isixhosa-fal', label: 'isiXhosa First Additional Language' },
  { key: 'isizulu-hl', label: 'isiZulu Home Language' },
  { key: 'isizulu-fal', label: 'isiZulu First Additional Language' },
  { key: 'sepedi-hl', label: 'Sepedi Home Language' },
  { key: 'sepedi-fal', label: 'Sepedi First Additional Language' },
  { key: 'sesotho-hl', label: 'Sesotho Home Language' },
  { key: 'sesotho-fal', label: 'Sesotho First Additional Language' },
  { key: 'setswana-hl', label: 'Setswana Home Language' },
  { key: 'setswana-fal', label: 'Setswana First Additional Language' },
  { key: 'siswati-hl', label: 'SiSwati Home Language' },
  { key: 'siswati-fal', label: 'SiSwati First Additional Language' },
  { key: 'tshivenda-hl', label: 'Tshivenda Home Language' },
  { key: 'tshivenda-fal', label: 'Tshivenda First Additional Language' },
  { key: 'itsonga-hl', label: 'Xitsonga Home Language' },
  { key: 'itsonga-fal', label: 'Xitsonga First Additional Language' },
  { key: 'maths', label: 'Mathematics' },
  { key: 'maths-lit', label: 'Mathematical Literacy' },
  { key: 'tech-maths', label: 'Technical Mathematics' },
  { key: 'physical-sciences', label: 'Physical Sciences' },
  { key: 'tech-sciences', label: 'Technical Sciences' },
  { key: 'life-sciences', label: 'Life Sciences' },
  { key: 'agricultural-sciences', label: 'Agricultural Sciences' },
  { key: 'agricultural-management-practices', label: 'Agricultural Management Practices' },
  { key: 'agricultural-technology', label: 'Agricultural Technology' },
  { key: 'dance-studies', label: 'Dance Studies' },
  { key: 'design-studies', label: 'Design Studies' },
  { key: 'equine-studies', label: 'Equine Studies' },
  { key: 'hospitality-studies', label: 'Hospitality Studies' },
  { key: 'marine-sciences', label: 'Marine Sciences' },
  { key: 'maritime-economics', label: 'Maritime Economics' },
  { key: 'nautical-science', label: 'Nautical Science' },
  { key: 'sport-exercise-science', label: 'Sport and Exercise Science' },
  { key: 'accounting', label: 'Accounting' },
  { key: 'business-studies', label: 'Business Studies' },
  { key: 'economics', label: 'Economics' },
  { key: 'geography', label: 'Geography' },
  { key: 'history', label: 'History' },
  { key: 'tourism', label: 'Tourism' },
  { key: 'cat', label: 'Computer Applications Technology' },
  { key: 'it', label: 'Information Technology' },
  { key: 'egd', label: 'Engineering Graphics & Design' },
  { key: 'life-orientation', label: 'Life Orientation' },
  { key: 'dramatic-arts', label: 'Dramatic Arts' },
  { key: 'visual-arts', label: 'Visual Arts' },
  { key: 'music', label: 'Music' },
  { key: 'consumer-studies', label: 'Consumer Studies' },
  { key: 'religion-studies', label: 'Religion Studies' },
  { key: 'civil-tech', label: 'Civil Technology' },
  { key: 'mechanical-tech', label: 'Mechanical Technology' },
  { key: 'electrical-tech', label: 'Electrical Technology' },
  { key: 'technical-civil-tech', label: 'Technical: Civil Technology' },
  { key: 'technical-electrical-tech', label: 'Technical: Electrical Technology' },
  { key: 'technical-mechanical-tech', label: 'Technical: Mechanical Technology' },
]

export const subjectLabel = (key: string): string =>
  SUBJECTS.find((s) => s.key === key)?.label ?? key

/** Subject groups used by requirement matching */
export const ENGLISH = ['english-hl', 'english-fal']
export const MATHS_ANY = ['maths', 'maths-lit']
export const MATHS_PURE = ['maths']
export const SCIENCE_ANY = ['physical-sciences', 'tech-sciences']
export const LIFE_SCIENCE = ['life-sciences', 'agricultural-sciences']
export const LANGUAGES = SUBJECTS.filter((s) => s.key.endsWith('-hl') || s.key.endsWith('-fal')).map((s) => s.key)

export const PROVINCES = [
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'Northern Cape',
  'North West',
  'Western Cape',
]

export const INTERESTS = [
  'Engineering & Technology',
  'Medicine & Health',
  'Law',
  'Business & Finance',
  'IT & Computers',
  'Teaching',
  'Science',
  'Arts & Design',
  'Media & Communication',
  'Agriculture & Environment',
]
