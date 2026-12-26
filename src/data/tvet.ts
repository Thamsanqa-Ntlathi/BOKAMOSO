import type { TvetCollege, TvetProgramme, TvetCollegeOffering } from '@/types'

// Public TVET college directory, based on DHET/NSFAS public-college listings.
// Programme availability varies by campus and intake; confirm with each college.
export const TVET_COLLEGES: TvetCollege[] = [
  { name: "Buffalo City TVET College", province: "Eastern Cape" , website: 'https://www.bccollege.co.za' },
  { name: "Eastcape Midlands TVET College", province: "Eastern Cape" , website: 'https://www.emcol.co.za' },
  { name: "Ikhala TVET College", province: "Eastern Cape" , website: 'https://www.ikhalacollege.co.za' },
  { name: "Ingwe TVET College", province: "Eastern Cape" , website: 'https://www.ingwecollege.co.za' },
  { name: "King Hintsa TVET College", province: "Eastern Cape" , website: 'https://www.kinghintsacollege.edu.za' },
  { name: "King Sabata Dalindyebo TVET College", province: "Eastern Cape" , website: 'https://www.ksdcollege.edu.za' },
  { name: "Lovedale TVET College", province: "Eastern Cape" , website: 'https://www.lovedalecollege.co.za' },
  { name: "Port Elizabeth TVET College", province: "Eastern Cape" , website: 'https://www.pecollege.edu.za' },
  { name: "Flavius Mareka TVET College", province: "Free State" , website: 'https://flaviusmareka.net' },
  { name: "Goldfields TVET College", province: "Free State" , website: 'https://www.goldfieldsfet.edu.za' },
  { name: "Maluti TVET College", province: "Free State" , website: 'https://www.malutifet.org.za' },
  { name: "Motheo TVET College", province: "Free State" , website: 'https://www.motheotvet.co.za' },
  { name: "Central Johannesburg TVET College", province: "Gauteng" , website: 'https://cjc.edu.za' },
  { name: "Ekurhuleni East TVET College", province: "Gauteng" , website: 'https://www.eec.edu.za' },
  { name: "Ekurhuleni West TVET College", province: "Gauteng" , website: 'https://www.ewc.edu.za' },
  { name: "Sedibeng TVET College", province: "Gauteng" , website: 'https://www.sedcol.co.za' },
  { name: "South West Gauteng TVET College", province: "Gauteng" , website: 'https://www.swgc.co.za' },
  { name: "Tshwane North TVET College", province: "Gauteng" , website: 'https://www.tnc.edu.za' },
  { name: "Tshwane South TVET College", province: "Gauteng" , website: 'https://www.tsc.edu.za' },
  { name: "Western TVET College", province: "Gauteng" , website: 'https://www.westcol.co.za' },
  { name: "Capricorn TVET College", province: "Limpopo" , website: 'https://capricornonline.co.za' },
  { name: "Lephalale TVET College", province: "Limpopo", website: 'https://www.dhet.gov.za/SitePages/L.aspx', websiteLabel: 'DHET college contact listing ↗' },
  { name: "Letaba TVET College", province: "Limpopo" , website: 'https://www.letcol.co.za' },
  { name: "Mopani South East TVET College", province: "Limpopo", aliases: ["Mopani South East TVET College", "Mopani TVET College"] , website: 'https://www.mopanicollege.edu.za' },
  { name: "Sekhukhune TVET College", province: "Limpopo" , website: 'https://www.sekhukhunetvet.edu.za' },
  { name: "Vhembe TVET College", province: "Limpopo" , website: 'https://www.vhembecollege.edu.za' },
  { name: "Waterberg TVET College", province: "Limpopo" , website: 'https://www.waterbergcollege.co.za' },
  { name: "Ehlanzeni TVET College", province: "Mpumalanga" , website: 'https://www.ehlanzenicollege.co.za' },
  { name: "Gert Sibande TVET College", province: "Mpumalanga" , website: 'https://www.gscollege.co.za' },
  { name: "Nkangala TVET College", province: "Mpumalanga" , website: 'https://www.nkangalafet.edu.za' },
  { name: "Orbit TVET College", province: "North West" , website: 'https://www.orbitcollege.co.za' },
  { name: "Taletso TVET College", province: "North West" , website: 'https://www.taletsofetcollege.co.za' },
  { name: "Vuselela TVET College", province: "North West" , website: 'https://www.vuselelacollege.co.za' },
  { name: "Northern Cape Rural TVET College", province: "Northern Cape" , website: 'https://www.ncrfet.edu.za' },
  { name: "Northern Cape Urban TVET College", province: "Northern Cape" , website: 'https://www.ncufetcollege.edu.za' },
  { name: "Boland TVET College", province: "Western Cape" , website: 'https://www.bolandcollege.com' },
  { name: "College of Cape Town", province: "Western Cape" , website: 'https://www.cct.edu.za' },
  { name: "False Bay TVET College", province: "Western Cape" , website: 'https://www.falsebaycollege.co.za' },
  { name: "Northlink TVET College", province: "Western Cape" , website: 'https://www.northlink.co.za' },
  { name: "South Cape TVET College", province: "Western Cape" , website: 'https://www.sccollege.co.za' },
  { name: "West Coast TVET College", province: "Western Cape" , website: 'https://www.westcoastcollege.co.za' },
  { name: "Coastal KZN TVET College", province: "KwaZulu-Natal" , website: 'https://www.coastalkzn.co.za' },
  { name: "Elangeni TVET College", province: "KwaZulu-Natal" , website: 'https://www.elangeni.edu.za' },
  { name: "Esayidi TVET College", province: "KwaZulu-Natal" , website: 'https://www.esayidifet.co.za' },
  { name: "Majuba TVET College", province: "KwaZulu-Natal" , website: 'https://www.majuba.edu.za' },
  { name: "Mnambithi TVET College", province: "KwaZulu-Natal" , website: 'https://www.mnambithicollege.co.za' },
  { name: "Mthashana TVET College", province: "KwaZulu-Natal" , website: 'https://www.mthashanacollege.co.za' },
  { name: "Thekwini TVET College", province: "KwaZulu-Natal" , website: 'https://www.thekwinicollege.co.za' },
  { name: "Umgungundlovu TVET College", province: "KwaZulu-Natal" , website: 'https://www.ufetc.edu.za' },
  { name: "Umfolozi TVET College", province: "KwaZulu-Natal" , website: 'https://www.umfolozicollege.co.za' }
]

/**
 * DHET's published 2026 list of occupational qualifications and participating
 * public TVET colleges. This is a dated provider list, not a promise that a
 * programme is open at every campus or in the next intake.
 */
export const TVET_SOURCE_URL =
  'https://www.dhet.gov.za/Technical%20and%20Vocational%20Education%20and%20Training%20Co/List%20of%20Occupational%20Programmes%20updated%20for%202026%20for%20website.pdf'

// DHET's national TVET links directory is the source for official college sites.
// Current college-owned domains are used where the older DHET page is stale.
export const TVET_COLLEGE_DIRECTORY_SOURCE_URL = 'https://www.dhet.gov.za/SitePages/TVETlinks.aspx'

const trade = (id: string, name: string, saqaId: string, programmeCode: string, colleges: string[]) => ({
  id, name: `Occupational Certificate: ${name}`, saqaId, programmeCode,
  field: 'Engineering & trades', nsfasAllowances: 'No' as const, colleges,
  sourceSection: 'DHET occupational qualifications' as const, sourceYear: 2026 as const,
})

const supported = (id: string, name: string, saqaId: string, programmeCode: string, field: string, nsfasAllowances: 'Yes' | 'No', colleges: string[], nqfLevel?: number) => ({
  id, name, saqaId, programmeCode, field, nsfasAllowances, colleges, nqfLevel,
  sourceSection: 'DHET occupational qualifications' as const, sourceYear: 2026 as const,
})

export const TVET_PROGRAMMES: TvetProgramme[] = [
  trade('bricklayer', 'Bricklayer', '93627', '60420001', [
    'Vuselela TVET College', 'Northern Cape Urban TVET College', 'South Cape TVET College',
    'Northlink TVET College', 'Gert Sibande TVET College', 'Motheo TVET College',
    'Tshwane South TVET College', 'Mopani South East TVET College', 'Maluti TVET College', 'College of Cape Town',
    'Eastcape Midlands TVET College', 'Ingwe TVET College', 'Majuba TVET College',
    'Elangeni TVET College', 'Letaba TVET College', 'Vhembe TVET College',
    'Boland TVET College', 'Nkangala TVET College', 'Coastal KZN TVET College',
    'Esayidi TVET College',
  ]),
  trade('electrician', 'Electrician', '91761', '60420002', [
    'Flavius Mareka TVET College', 'False Bay TVET College', 'Sekhukhune TVET College',
    'Motheo TVET College', 'Orbit TVET College', 'Tshwane South TVET College',
    'Northlink TVET College', 'Gert Sibande TVET College', 'South West Gauteng TVET College',
    'Northern Cape Rural TVET College',
  ]),
  trade('millwright', 'Millwright', '97585', '60420003', [
    'Elangeni TVET College', 'Ekurhuleni West TVET College', 'Ekurhuleni East TVET College',
    'Port Elizabeth TVET College', 'Eastcape Midlands TVET College', 'Goldfields TVET College',
    'Capricorn TVET College', 'Umgungundlovu TVET College', 'Vhembe TVET College', 'Mopani South East TVET College',
    'Vuselela TVET College', 'College of Cape Town', 'Tshwane North TVET College',
    'Sedibeng TVET College', 'Western TVET College', 'Mthashana TVET College',
    'Umfolozi TVET College', 'Ingwe TVET College', 'Boland TVET College',
    'Nkangala TVET College', 'Coastal KZN TVET College', 'Esayidi TVET College',
    'South Cape TVET College', 'Ehlanzeni TVET College', 'Maluti TVET College',
    'Tshwane South TVET College', 'Gert Sibande TVET College', 'Majuba TVET College',
    'Northlink TVET College', 'False Bay TVET College',
  ]),
  trade('boilermaker', 'Boilermaker', '93626', '60420004', [
    'Majuba TVET College', 'Umfolozi TVET College', 'Northlink TVET College',
    'Ekurhuleni East TVET College', 'Tshwane South TVET College', 'West Coast TVET College',
    'Lephalale TVET College', 'Mopani South East TVET College', 'Goldfields TVET College',
  ]),
  trade('rigger', 'Rigger', '102856', '60420005', [
    'Motheo TVET College', 'Vuselela TVET College', 'Ekurhuleni West TVET College',
    'Sedibeng TVET College', 'False Bay TVET College', 'Nkangala TVET College',
    'Flavius Mareka TVET College', 'Coastal KZN TVET College', 'South Cape TVET College',
    'Umfolozi TVET College',
  ]),
  trade('pipe-fitter', 'Pipe Fitter', '99255', '60420006', [
    'West Coast TVET College', 'Mopani South East TVET College',
  ]),
  trade('plumber', 'Plumber', '91782', '60420007', [
    'Flavius Mareka TVET College', 'College of Cape Town', 'Goldfields TVET College',
    'Motheo TVET College', 'Tshwane South TVET College', 'Majuba TVET College',
    'Umgungundlovu TVET College', 'Gert Sibande TVET College', 'Mopani South East TVET College',
    'Northern Cape Urban TVET College', 'Central Johannesburg TVET College',
    'Tshwane North TVET College', 'Northlink TVET College', 'Vhembe TVET College',
    'Nkangala TVET College', 'Coastal KZN TVET College', 'Esayidi TVET College',
    'Port Elizabeth TVET College',
  ]),
  trade('diesel-mechanic', 'Diesel Mechanic', '97592', '60420008', [
    'Orbit TVET College', 'Tshwane South TVET College', 'Mopani South East TVET College',
    'College of Cape Town', 'Sekhukhune TVET College', 'Northlink TVET College',
    'Majuba TVET College', 'Umgungundlovu TVET College', 'Waterberg TVET College',
    'Boland TVET College', 'Coastal KZN TVET College', 'Esayidi TVET College',
  ]),
  trade('welder', 'Welder', '94100', '60420009', [
    'Boland TVET College', 'Eastcape Midlands TVET College', 'Northlink TVET College',
    'Lephalale TVET College', 'South West Gauteng TVET College', 'Elangeni TVET College',
    'Goldfields TVET College', 'Flavius Mareka TVET College', 'Motheo TVET College',
    'Tshwane South TVET College', 'Vhembe TVET College', 'Gert Sibande TVET College', 'Mopani South East TVET College',
    'Vuselela TVET College', 'College of Cape Town', 'Central Johannesburg TVET College',
    'Tshwane North TVET College', 'Sedibeng TVET College', 'Western TVET College',
    'Ingwe TVET College', 'Majuba TVET College', 'Sekhukhune TVET College',
    'False Bay TVET College', 'Nkangala TVET College', 'Coastal KZN TVET College',
    'Ehlanzeni TVET College', 'Waterberg TVET College',
  ]),
  trade('mechanical-fitter', 'Mechanical Fitter', '94021', '60420010', [
    'Tshwane South TVET College', 'Majuba TVET College', 'Gert Sibande TVET College',
    'False Bay TVET College', 'Northlink TVET College', 'Eastcape Midlands TVET College',
    'Vuselela TVET College', 'College of Cape Town', 'Umfolozi TVET College',
    'Sekhukhune TVET College', 'Nkangala TVET College', 'Coastal KZN TVET College',
  ]),
  trade('automotive-motor-mechanic', 'Automotive Motor Mechanic', '97990', '60420011', [
    'College of Cape Town', 'Motheo TVET College', 'Port Elizabeth TVET College',
    'Eastcape Midlands TVET College', 'Northlink TVET College', 'Buffalo City TVET College',
    'Ekurhuleni West TVET College', 'Sedibeng TVET College', 'Elangeni TVET College',
    'Letaba TVET College', 'Boland TVET College', 'False Bay TVET College',
    'Nkangala TVET College', 'Esayidi TVET College', 'South Cape TVET College',
    'Tshwane North TVET College',
  ]),
  trade('carpenter', 'Carpenter', '96236', '60420012', [
    'Sekhukhune TVET College', 'Tshwane North TVET College',
  ]),
  trade('fitter-and-turner', 'Fitter and Turner', '94020', '60420013', [
    'Northern Cape Urban TVET College', 'Northlink TVET College', 'Motheo TVET College',
    'Tshwane South TVET College', 'Gert Sibande TVET College', 'Vuselela TVET College',
    'College of Cape Town', 'Ekurhuleni West TVET College', 'Vhembe TVET College',
    'Nkangala TVET College', 'Coastal KZN TVET College', 'Majuba TVET College',
    'Elangeni TVET College', 'False Bay TVET College',
  ]),
  supported('hairdressing', 'Occupational Certificate: Hairdressing', '102497', '60420014', 'Beauty & personal services', 'Yes', [
    'Northern Cape Urban TVET College', 'Flavius Mareka TVET College', 'Northlink TVET College',
    'College of Cape Town', 'Goldfields TVET College', 'Motheo TVET College',
    'Port Elizabeth TVET College', 'Coastal KZN TVET College', 'Thekwini TVET College',
    'Gert Sibande TVET College', 'Vhembe TVET College', 'Mopani South East TVET College', 'Tshwane North TVET College',
    'Ekurhuleni West TVET College', 'Central Johannesburg TVET College',
    'Western TVET College', 'Sedibeng TVET College', 'Orbit TVET College',
    'Umgungundlovu TVET College', 'Elangeni TVET College', 'Sekhukhune TVET College',
    'Esayidi TVET College',
  ]),
  supported('early-childhood', 'Occupational Certificate: Early Childhood', '97542', '23420100', 'Education & care', 'Yes', [
    'Buffalo City TVET College', 'Eastcape Midlands TVET College', 'Motheo TVET College',
    'Tshwane North TVET College', 'Vhembe TVET College', 'Gert Sibande TVET College',
    'Waterberg TVET College', 'Maluti TVET College', 'Ekurhuleni West TVET College',
    'Umgungundlovu TVET College', 'Elangeni TVET College', 'Capricorn TVET College',
    'Sekhukhune TVET College', 'Boland TVET College', 'South West Gauteng TVET College',
    'Goldfields TVET College', 'Coastal KZN TVET College', 'South Cape TVET College',
    'False Bay TVET College', 'Northlink TVET College', 'College of Cape Town',
  ]),
  supported('chef', 'Occupational Certificate: Chef', '101697', '343401100', 'Hospitality & food', 'Yes', [
    'Motheo TVET College', 'Tshwane North TVET College', 'Majuba TVET College',
    'Umgungundlovu TVET College', 'Vhembe TVET College', 'Waterberg TVET College', 'Mopani South East TVET College',
    'Tshwane South TVET College', 'Ekurhuleni West TVET College', 'Western TVET College',
    'Ikhala TVET College', 'Elangeni TVET College', 'Boland TVET College',
    'South West Gauteng TVET College', 'Goldfields TVET College',
    'Coastal KZN TVET College', 'Esayidi TVET College', 'False Bay TVET College',
    'College of Cape Town', 'Sedibeng TVET College',
  ]),
  supported('computer-technician', 'Occupational Certificate: Computer Technician', '101408', '351201001', 'Digital technology', 'Yes', [
    'College of Cape Town', 'False Bay TVET College', 'Motheo TVET College',
    'Tshwane South TVET College', 'Ekurhuleni West TVET College',
    'Eastcape Midlands TVET College', 'Ikhala TVET College', 'Majuba TVET College',
    'Elangeni TVET College', 'Coastal KZN TVET College', 'South Cape TVET College',
    'Maluti TVET College',
  ]),
  supported('solar-pv-technician', 'Occupational Certificate: Solar Photovoltaic Service Technician', '99447', '313109000', 'Renewable energy', 'Yes', [
    'Goldfields TVET College', 'Umgungundlovu TVET College', 'Maluti TVET College',
    'Vuselela TVET College', 'Tshwane North TVET College', 'Eastcape Midlands TVET College',
    'False Bay TVET College', 'Northlink TVET College', 'Esayidi TVET College',
  ]),
  supported('beauty-therapist', 'National Occupational Certificate: Beauty Therapist', '121607', '514201001', 'Beauty & personal services', 'Yes', [
    'Motheo TVET College', 'Sekhukhune TVET College', 'Northlink TVET College',
  ], 4),
  supported('cook', 'Occupational Certificate: Cook', '102296', '512101000', 'Hospitality & food', 'Yes', [
    'Tshwane South TVET College', 'Ikhala TVET College', 'Esayidi TVET College',
    'South Cape TVET College',
  ], 4),
  supported('bookkeeper', 'Occupational Certificate: Bookkeeper (Year 1)', '98959', '331301000', 'Business & administration', 'Yes', [
    'Tshwane South TVET College', 'Eastcape Midlands TVET College',
    'Elangeni TVET College', 'False Bay TVET College', 'Goldfields TVET College',
  ], 5),
  supported('office-administrator', 'Occupational Certificate: Office Administrator', '102161', '334102002', 'Business & administration', 'Yes', [
    'Maluti TVET College', 'Coastal KZN TVET College',
  ], 5),
  supported('aircraft-maintenance-mechanic', 'Occupational Certificate: Aircraft Maintenance Mechanic', '103219', '653201000', 'Engineering & trades', 'No', [
    'Elangeni TVET College',
  ], 5),
  supported('cnc-milling-machinist', 'Occupational Certificate: CNC Milling Machinist (Toolmaker)', '102996', '652201100', 'Engineering & trades', 'Yes', [
    'Elangeni TVET College',
  ], 4),
  supported('cnc-turning-machinist', 'Occupational Certificate: CNC Turning Machinist (Toolmaker)', '103099', '652201100', 'Engineering & trades', 'Yes', [
    'Elangeni TVET College',
  ], 4),
  supported('vehicle-painter', 'Occupational Certificate: Vehicle Painter (Automobile and Marine Paint)', '94182', '643202001', 'Automotive & manufacturing', 'No', [
    'False Bay TVET College',
  ], 4),
  supported('panel-beater', 'Occupational Certificate: Panel Beater', '96364', '684904000', 'Automotive & manufacturing', 'No', [
    'False Bay TVET College',
  ], 4),
  supported('management-assistant', 'Occupational Certificate: Management Assistant', '101876', '334302001', 'Business & administration', 'Yes', [
    'Mthashana TVET College', 'Eastcape Midlands TVET College', 'Majuba TVET College',
    'False Bay TVET College', 'Coastal KZN TVET College',
  ], 5),
  supported('iot-developer', 'Occupational Certificate: Internet of Things Developer', '119262', '251201003', 'Digital technology', 'Yes', [
    'Motheo TVET College', 'Eastcape Midlands TVET College',
  ], 4),
  supported('ai-software-developer', 'Occupational Certificate: Artificial Intelligence Software Developer', '118792', '251201002', 'Digital technology', 'Yes', [
    'Motheo TVET College', 'Umfolozi TVET College',
  ], 5),
  supported('cloud-administration', 'Occupational Certificate: Cloud Administration', '118699', '252301001', 'Digital technology', 'Yes', [
    'Motheo TVET College',
  ], 4),
  supported('cybersecurity-analyst', 'Occupational Certificate: Cybersecurity Analyst', '118986', '252901001', 'Digital technology', 'Yes', [
    'Motheo TVET College', 'Tshwane South TVET College',
  ], 5),
  supported('marketing-coordinator', 'Occupational Certificate: Marketing Coordinator', '118706', '333908001', 'Business & administration', 'Yes', [
    'Motheo TVET College', 'Eastcape Midlands TVET College', 'Coastal KZN TVET College',
  ], 5),
  supported('fitness-instructor', 'National Occupational Certificate: Fitness Instructor', '118689', '342301000', 'Sport & recreation', 'Yes', [
    'Motheo TVET College',
  ], 4),
  supported('clearing-forwarding-agent', 'Occupational Certificate: Clearing and Forwarding Agent', '96368', '333101000', 'Transport & logistics', 'Yes', [
    'Motheo TVET College',
  ], 5),
  supported('freight-handler', 'Occupational Certificate: Freight Handler', '96396', '833301000', 'Transport & logistics', 'Yes', [
    'Motheo TVET College',
  ], 3),
  supported('transport-clerk', 'Occupational Certificate: Transport Clerk', '94025', '432301000', 'Transport & logistics', 'Yes', [
    'Maluti TVET College',
  ], 4),
  supported('tourism-information-officer', 'Occupational Certificate: Tourism Information Officer', '101865', '422101000', 'Tourism & hospitality', 'Yes', [
    'Umfolozi TVET College', 'Eastcape Midlands TVET College',
    'False Bay TVET College', 'Goldfields TVET College',
    'Coastal KZN TVET College', 'Esayidi TVET College',
  ], 5),
  supported('supply-chain-practitioner', 'Occupational Certificate: Supply Chain Practitioner', '110942', '333905000', 'Transport & logistics', 'Yes', [
    'Tshwane South TVET College', 'Thekwini TVET College',
  ], 5),
  {
    id: 'conference-events-organiser',
    name: 'Occupational Certificate: Conference and Events Organiser',
    saqaId: '102944',
    programmeCode: '333201000',
    field: 'Hospitality & events',
    nsfasAllowances: 'Yes',
    colleges: [],
    sourceSection: 'DHET occupational qualifications',
    sourceYear: 2026,
  },
  supported('retail-buyer', 'Occupational Certificate: Retail Buyer', '103145', '332301000', 'Business & administration', 'Yes', [
    'Tshwane South TVET College', 'Eastcape Midlands TVET College',
  ], 5),
  {
    id: 'dsp-electrician',
    name: 'Occupational Certificate: Electrician (Dual System Pilot)',
    saqaId: '91761',
    programmeCode: '60420002',
    field: 'Engineering & trades',
    nsfasAllowances: 'Not stated',
    colleges: ['Port Elizabeth TVET College', 'Eastcape Midlands TVET College', 'Ekurhuleni East TVET College', 'Ekurhuleni West TVET College'],
    sourceSection: 'Dual System Pilot Project',
    sourceYear: 2026,
  },
  {
    id: 'dsp-plumber',
    name: 'Occupational Certificate: Plumber (Dual System Pilot)',
    saqaId: '91782',
    programmeCode: '60420007',
    field: 'Engineering & trades',
    nsfasAllowances: 'Not stated',
    colleges: ['Umfolozi TVET College', 'Port Elizabeth TVET College', 'Ekurhuleni East TVET College'],
    sourceSection: 'Dual System Pilot Project',
    sourceYear: 2026,
  },
]


const MOPANI_NATED_TRANSITION_SOURCE_URL =
  'https://mopanicollege.edu.za/wp-content/uploads/2026/04/2026-2027-PROSPECTUS.pdf#page=15'
const MOPANI_BUSINESS_NATED_LEVEL =
  'NATED N5–N6 new-entrant stages; N4 teach-out only for 2026 repeaters'
const MOPANI_BUSINESS_NATED_NOTE =
  'Mopani’s 2026/2027 prospectus says Business Studies N4 was not offered to new students in 2026; N4 was available only for repeating modules during the transition. The prospectus lists the first N5 opportunity in Semester 2, 2027 and the first N6 opportunity in Semester 2, 2028. N5 entry requires the prior N4 stage; confirm the current registration window with the college.'
const MOPANI_ENGINEERING_NATED_LEVEL =
  'NATED N5–N6 progression; N4 final national examination in 2026'
const MOPANI_ENGINEERING_NATED_NOTE =
  'Mopani’s 2026/2027 prospectus lists the Engineering N4 final national examination in Trimester 3, 2026, followed by N5 first opportunity in Trimester 1, 2027 and N6 first opportunity in Trimester 3, 2027. N5/N6 progression requires the preceding N-level. This is a published transition schedule, not confirmation that a particular 2027 campus intake is open.'

const COLLEGE_OFFERING_SOURCE_CHECK_DATE = '2026-12-14'
const EEC_SOURCE_CHECK_DATE = '2026-12-15'
const CJC_SOURCE_CHECK_DATE = '2026-12-15'
const CCT_SOURCE_CHECK_DATE = '2026-12-15'
const FALSE_BAY_SOURCE_CHECK_DATE = '2026-12-15'
const NORTHLINK_SOURCE_CHECK_DATE = '2026-12-15'
const SEDIBENG_SOURCE_CHECK_DATE = '2026-12-16'
const EWC_SOURCE_CHECK_DATE = '2026-12-19'
const TNC_SOURCE_CHECK_DATE = '2026-12-19'
const ORBIT_SOURCE_CHECK_DATE = '2026-12-26'

const collegeOffering = (
  id: string,
  college: string,
  programme: string,
  system: 'NC(V)' | 'NATED / Report 191' | 'Occupational qualification',
  levelLabel: string,
  sourceUrl: string,
  campus?: string,
  statusNote?: string,
  statusSourceUrl?: string,
  sourceCheckedAt = COLLEGE_OFFERING_SOURCE_CHECK_DATE,
  sourceYear?: number,
  saqaId?: string,
  durationLabel?: string,
  entryRequirements?: string,
): TvetCollegeOffering => ({
  id, college, programme, system, levelLabel, sourceUrl, campus,
  ...(statusNote ? { statusNote } : {}),
  ...(statusSourceUrl ? { statusSourceUrl } : {}),
  ...(sourceYear !== undefined ? { sourceYear } : {}),
  ...(saqaId ? { saqaId } : {}),
  ...(durationLabel ? { durationLabel } : {}),
  ...(entryRequirements ? { entryRequirements } : {}),
  sourceCheckedAt,
})


const eecOffering = (
  id: string,
  college: string,
  programme: string,
  system: 'NC(V)' | 'NATED / Report 191' | 'Occupational qualification',
  levelLabel: string,
  sourceUrl: string,
  campus?: string,
): TvetCollegeOffering => collegeOffering(
  id, college, programme, system, levelLabel, sourceUrl, campus,
  undefined, undefined, EEC_SOURCE_CHECK_DATE,
)

/**
 * Initial college-page catalogue tranche. These are programme titles shown
 * on college-owned public pages, not a national or live intake feed. A source
 * may not state the level or the delivery campus; those omissions are kept
 * visible instead of being inferred.
 */
export const TVET_COLLEGE_OFFERINGS: TvetCollegeOffering[] = [
  collegeOffering("cap-nated-business-1", "Capricorn TVET College", "Management Assistant", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-business-2", "Capricorn TVET College", "Business Management", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-business-3", "Capricorn TVET College", "Human Resource Management", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-business-4", "Capricorn TVET College", "Marketing Management", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-business-5", "Capricorn TVET College", "Financial Management", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-business-6", "Capricorn TVET College", "Tourism Management", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-business-7", "Capricorn TVET College", "Hospitality Management", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-business-8", "Capricorn TVET College", "Public Management", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-1", "Capricorn TVET College", "Office Administration", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-2", "Capricorn TVET College", "Marketing", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-3", "Capricorn TVET College", "Finance, Economics and Accounting", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-4", "Capricorn TVET College", "Generic Management", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-5", "Capricorn TVET College", "Transport & Logistics", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-6", "Capricorn TVET College", "Hospitality Management", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-7", "Capricorn TVET College", "IT & Computer Science", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-ncv-business-8", "Capricorn TVET College", "Safety & Security", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/business-courses/"),
  collegeOffering("cap-nated-engineering-1", "Capricorn TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-nated-engineering-2", "Capricorn TVET College", "Electrical Engineering", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-nated-engineering-3", "Capricorn TVET College", "Civil Engineering", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-nated-engineering-4", "Capricorn TVET College", "Chemical Engineering", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-nated-engineering-5", "Capricorn TVET College", "Mechanical Engineering: Fitting and Turning", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-nated-engineering-6", "Capricorn TVET College", "Mechanical Engineering: Motor and Diesel", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-nated-engineering-7", "Capricorn TVET College", "Civil Engineering: Bricklaying", "NATED / Report 191", "NATED level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-ncv-engineering-1", "Capricorn TVET College", "Civil and Building", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-ncv-engineering-2", "Capricorn TVET College", "Engineering and Related Design", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-ncv-engineering-3", "Capricorn TVET College", "Mechatronics", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-ncv-engineering-4", "Capricorn TVET College", "Electrical Infrastructure and Construction", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-ncv-engineering-5", "Capricorn TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-ncv-engineering-6", "Capricorn TVET College", "Process Plant Operations", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("cap-ncv-engineering-7", "Capricorn TVET College", "Drawing Office Practice", "NC(V)", "NC(V) level not specified on the programme page", "https://capricornonline.co.za/engineering-courses/"),
  collegeOffering("water-it-ncv-1", "Waterberg TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "IT and Computer Science Centre"),
  collegeOffering("water-it-ncv-2", "Waterberg TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "IT and Computer Science Centre"),
  collegeOffering("water-it-ncv-3", "Waterberg TVET College", "Primary Agriculture", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "IT and Computer Science Centre"),
  collegeOffering("water-it-ncv-4", "Waterberg TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "IT and Computer Science Centre"),
  collegeOffering("water-it-nated-tourism", "Waterberg TVET College", "Tourism", "NATED / Report 191", "NATED N4–N6", "https://www.waterbergcollege.co.za/study_materials.php", "IT and Computer Science Centre"),
  collegeOffering("water-business-ncv-1", "Waterberg TVET College", "Finance, Economics and Accounting", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Business Studies Centre"),
  collegeOffering("water-business-ncv-2", "Waterberg TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Business Studies Centre"),
  collegeOffering("water-business-ncv-3", "Waterberg TVET College", "Primary Health", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Business Studies Centre"),
  collegeOffering("water-business-ncv-4", "Waterberg TVET College", "Safety in Society", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Business Studies Centre"),
  collegeOffering("water-business-nated-management", "Waterberg TVET College", "Business Management", "NATED / Report 191", "NATED N4–N6", "https://www.waterbergcollege.co.za/study_materials.php", "Business Studies Centre"),
  collegeOffering("water-business-nated-assistant", "Waterberg TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6", "https://www.waterbergcollege.co.za/study_materials.php", "Business Studies Centre"),
  collegeOffering("water-engineering-ncv-1", "Waterberg TVET College", "Civil Engineering and Building Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Engineering and Skills Training Centre"),
  collegeOffering("water-engineering-ncv-2", "Waterberg TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Engineering and Skills Training Centre"),
  collegeOffering("water-engineering-ncv-3", "Waterberg TVET College", "Engineering and Related Design", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Engineering and Skills Training Centre"),
  collegeOffering("water-engineering-nated-civil", "Waterberg TVET College", "Civil Engineering", "NATED / Report 191", "NATED N4 (only level shown on page)", "https://www.waterbergcollege.co.za/study_materials.php", "Engineering and Skills Training Centre"),
  collegeOffering("water-thabazimbi-ncv-1", "Waterberg TVET College", "Education and Development", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Thabazimbi Campus"),
  collegeOffering("water-thabazimbi-ncv-2", "Waterberg TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Thabazimbi Campus"),
  collegeOffering("water-thabazimbi-ncv-3", "Waterberg TVET College", "Engineering and Related Design", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Thabazimbi Campus"),
  collegeOffering("water-thabazimbi-ncv-4", "Waterberg TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Thabazimbi Campus"),
  collegeOffering("water-thabazimbi-ncv-5", "Waterberg TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.waterbergcollege.co.za/study_materials.php", "Thabazimbi Campus"),
  collegeOffering("water-thabazimbi-nated-millwright", "Waterberg TVET College", "Millwright", "NATED / Report 191", "NATED N1–N3", "https://www.waterbergcollege.co.za/study_materials.php", "Thabazimbi Campus"),
  collegeOffering("water-thabazimbi-nated-assistant", "Waterberg TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6", "https://www.waterbergcollege.co.za/study_materials.php", "Thabazimbi Campus"),
  collegeOffering("sek-ncv-1", "Sekhukhune TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CS Barlow Campus"),
  collegeOffering("sek-ncv-2", "Sekhukhune TVET College", "Engineering and Related Design (Fabrication, Fitting and Turning; Automotive Repairs and Maintenance)", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CS Barlow Campus"),
  collegeOffering("sek-ncv-3", "Sekhukhune TVET College", "Civil Engineering and Building Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CS Barlow Campus"),
  collegeOffering("sek-ncv-4", "Sekhukhune TVET College", "IT and Computer Science (Programming and Robotics)", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CS Barlow Campus"),
  collegeOffering("sek-ncv-5", "Sekhukhune TVET College", "Primary Agriculture", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CS Barlow Campus"),
  collegeOffering("sek-ncv-6", "Sekhukhune TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CN Phatudi Campus"),
  collegeOffering("sek-ncv-7", "Sekhukhune TVET College", "Engineering and Related Design (Boilermaking, Automotive Repairs and Maintenance; Fitting and Turning)", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CN Phatudi Campus"),
  collegeOffering("sek-ncv-8", "Sekhukhune TVET College", "Renewable Energy", "NC(V)", "NC(V) Levels 2–4", "https://www.sekhukhunetvet.edu.za/courses/ncv-programmes.html", "CN Phatudi Campus"),
  collegeOffering("sek-nated-1", "Sekhukhune TVET College", "Civil Engineering", "NATED / Report 191", "NATED N3", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-2", "Sekhukhune TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N3", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-3", "Sekhukhune TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N3", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-4", "Sekhukhune TVET College", "Mining Engineering", "NATED / Report 191", "NATED N3", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-5", "Sekhukhune TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-6", "Sekhukhune TVET College", "Human Resource Management", "NATED / Report 191", "NATED N4–N6", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-7", "Sekhukhune TVET College", "Marketing Management", "NATED / Report 191", "NATED N4–N6", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-8", "Sekhukhune TVET College", "Travel and Tourism Management", "NATED / Report 191", "NATED N4–N6", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-9", "Sekhukhune TVET College", "Civil Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-10", "Sekhukhune TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("sek-nated-11", "Sekhukhune TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.sekhukhunetvet.edu.za/forms/enrollment/courses-full-time/nated-programmes.html"),
  collegeOffering("letaba-ncv-office-admin", "Letaba TVET College", "NCV Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://dev.letcol.co.za/programs/ncv-office-administration-l2-l4", "Giyani Campus / Tzaneen Campus"),
  collegeOffering("letaba-ncv-tourism", "Letaba TVET College", "NCV Tourism", "NC(V)", "NC(V) Levels 2–4", "https://dev.letcol.co.za/programs/ncv-tourism-l2-l4", "Tzaneen Campus"),
  collegeOffering("letaba-ncv-fea", "Letaba TVET College", "NCV Finance, Economics and Accounting", "NC(V)", "NC(V) Levels 2–4", "https://www.dev.letcol.co.za/programs/ncv-finance-economics-and-accounting-l2-l4", "Tzaneen Campus"),
  collegeOffering("letaba-ncv-itcs", "Letaba TVET College", "NCV Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://dev.letcol.co.za/programs/ncv-information-technology-computer-science-l2-l4", "Tzaneen Campus"),
  collegeOffering("letaba-ncv-hospitality", "Letaba TVET College", "NCV Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://dev.letcol.co.za/programs/ncv-hospitality-l2-l4", "Tzaneen Campus"),
  collegeOffering("letaba-ncv-management-generic", "Letaba TVET College", "NCV Management (Generic)", "NC(V)", "NC(V) Levels 2–4", "https://www.dev.letcol.co.za/programs/ncv-management-generic-l2-l4", "Giyani Campus"),
  collegeOffering("letaba-nated-business-management", "Letaba TVET College", "Business Management", "NATED / Report 191", "NATED N4–N6", "https://www.dev.letcol.co.za/programs/business-management-nated", "Tzaneen / Maake / Modjadji Campuses"),
  collegeOffering("letaba-nated-management-assistant", "Letaba TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6", "https://dev.letcol.co.za/programs/management-assistant-nated", "Tzaneen Campus"),
  collegeOffering("letaba-nated-financial-management", "Letaba TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6", "https://www.dev.letcol.co.za/programs/financial-management-nated", "Tzaneen Campus"),
  collegeOffering("letaba-nated-electrical-engineering", "Letaba TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N4–N6", "https://dev.letcol.co.za/programs/electrical-engineering-nated", "Giyani / Maake Campuses"),
  collegeOffering("letaba-nated-civil-engineering", "Letaba TVET College", "Civil Engineering", "NATED / Report 191", "NATED N4–N6", "https://dev.letcol.co.za/programs/civil-engineering-nated", "Modjadji Campus"),
  collegeOffering("letaba-nated-farming-management", "Letaba TVET College", "Farming Management and Mechanisation", "NATED / Report 191", "NATED N4–N6", "https://www.dev.letcol.co.za/programs/farming-management-mechanisation-nated", "Maake Campus"),
  collegeOffering("letaba-nated-mechanical-engineering", "Letaba TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.dev.letcol.co.za/programs/mechanical-engineering-nated", "Maake Campus"),
  collegeOffering("vhembe-makwarela-ncv-1", "Vhembe TVET College", "Management", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-2", "Vhembe TVET College", "Marketing", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-3", "Vhembe TVET College", "Finance, Economics and Accounting", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-4", "Vhembe TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-5", "Vhembe TVET College", "Hospitality Management", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-6", "Vhembe TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-7", "Vhembe TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-8", "Vhembe TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-9", "Vhembe TVET College", "Civil Engineering", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-10", "Vhembe TVET College", "Engineering and Related Design", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-ncv-11", "Vhembe TVET College", "Process Plant Operations", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-1", "Vhembe TVET College", "Human Resource Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-2", "Vhembe TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-3", "Vhembe TVET College", "Marketing Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-4", "Vhembe TVET College", "Business Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-5", "Vhembe TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-6", "Vhembe TVET College", "Public Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-7", "Vhembe TVET College", "Clothing Production", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-business-8", "Vhembe TVET College", "Hospitality Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-engineering-1", "Vhembe TVET College", "Chemical Management", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-engineering-2", "Vhembe TVET College", "Civil Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-engineering-3", "Vhembe TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-makwarela-nated-engineering-4", "Vhembe TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/makwarela/", "Makwarela Campus"),
  collegeOffering("vhembe-thengwe-ncv-office-admin", "Vhembe TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/thengwe-campus/", "Thengwe Campus"),
  collegeOffering("vhembe-thengwe-ncv-civil-plumbing", "Vhembe TVET College", "Civil Engineering – Plumbing", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/thengwe-campus/", "Thengwe Campus"),
  collegeOffering("vhembe-thengwe-nated-farming-management", "Vhembe TVET College", "Farming Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/thengwe-campus/", "Thengwe Campus"),
  collegeOffering("vhembe-thengwe-nated-clothing-production", "Vhembe TVET College", "Clothing Production", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/thengwe-campus/", "Thengwe Campus"),
  collegeOffering("vhembe-tshisimani-ncv-1", "Vhembe TVET College", "Management", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-ncv-2", "Vhembe TVET College", "Marketing", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-ncv-3", "Vhembe TVET College", "Finance, Economics and Accounting", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-ncv-4", "Vhembe TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-ncv-5", "Vhembe TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-ncv-6", "Vhembe TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-ncv-7", "Vhembe TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-ncv-8", "Vhembe TVET College", "Engineering and Related Design", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-business-1", "Vhembe TVET College", "Human Resource Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-business-2", "Vhembe TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-business-3", "Vhembe TVET College", "Marketing Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-business-4", "Vhembe TVET College", "Business Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-business-5", "Vhembe TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-business-6", "Vhembe TVET College", "Public Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-engineering-1", "Vhembe TVET College", "Chemical Management", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-tshisimani-nated-engineering-2", "Vhembe TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/tshisimani-campus/", "Tshisimani Campus"),
  collegeOffering("vhembe-mavhoi-ncv-1", "Vhembe TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/mavhoi-campus/", "Mavhoi Campus"),
  collegeOffering("vhembe-mavhoi-ncv-2", "Vhembe TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/mavhoi-campus/", "Mavhoi Campus"),
  collegeOffering("vhembe-mavhoi-ncv-3", "Vhembe TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/mavhoi-campus/", "Mavhoi Campus"),
  collegeOffering("vhembe-mavhoi-ncv-4", "Vhembe TVET College", "Civil Engineering", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/mavhoi-campus/", "Mavhoi Campus"),
  collegeOffering("vhembe-mavhoi-nated-engineering-1", "Vhembe TVET College", "Civil Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/mavhoi-campus/", "Mavhoi Campus"),
  collegeOffering("vhembe-mavhoi-nated-engineering-2", "Vhembe TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/mavhoi-campus/", "Mavhoi Campus"),
  collegeOffering("vhembe-mashamba-ncv-1", "Vhembe TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/mashamba-campus/", "Mashamba Campus"),
  collegeOffering("vhembe-mashamba-ncv-2", "Vhembe TVET College", "Primary Agriculture", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/mashamba-campus/", "Mashamba Campus"),
  collegeOffering("vhembe-mashamba-ncv-3", "Vhembe TVET College", "Travel and Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.vhembecollege.edu.za/mashamba-campus/", "Mashamba Campus"),
  collegeOffering("vhembe-mashamba-nated-business-1", "Vhembe TVET College", "Farming Management", "NATED / Report 191", "NATED N4–N6", "https://www.vhembecollege.edu.za/mashamba-campus/", "Mashamba Campus"),
  collegeOffering("vhembe-musina-nated-chemical", "Vhembe TVET College", "Chemical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/musina-campus/", "Musina Campus"),
  collegeOffering("vhembe-musina-nated-civil", "Vhembe TVET College", "Civil Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/musina-campus/", "Musina Campus"),
  collegeOffering("vhembe-musina-nated-electrical", "Vhembe TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.vhembecollege.edu.za/musina-campus/", "Musina Campus"),
  collegeOffering("mopani-ncv-phal-fea", "Mopani South East TVET College", "Finance, Economics and Accounting", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Phalaborwa Campus"),
  collegeOffering("mopani-ncv-phal-hospitality", "Mopani South East TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Phalaborwa Campus"),
  collegeOffering("mopani-ncv-phal-management", "Mopani South East TVET College", "Management", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Phalaborwa Campus"),
  collegeOffering("mopani-ncv-phal-office-admin", "Mopani South East TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Phalaborwa Campus"),
  collegeOffering("mopani-ncv-phal-tourism", "Mopani South East TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Phalaborwa Campus"),
  collegeOffering("mopani-ncv-svd-civil", "Mopani South East TVET College", "Civil Engineering and Construction", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Sir Val Duncan Campus"),
  collegeOffering("mopani-ncv-svd-eic", "Mopani South East TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Sir Val Duncan Campus"),
  collegeOffering("mopani-ncv-svd-erd", "Mopani South East TVET College", "Engineering and Related Design", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Sir Val Duncan Campus"),
  collegeOffering("mopani-ncv-svd-itcs", "Mopani South East TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Sir Val Duncan Campus"),
  collegeOffering("mopani-ncv-svd-itcs-robotics", "Mopani South East TVET College", "Information Technology and Computer Science (Programming and Robotics)", "NC(V)", "NC(V) Levels 2–4", "https://mopanicollege.edu.za/national-certificate-vocational/", "Sir Val Duncan Campus"),
  collegeOffering("mopani-nated-phal-business", "Mopani South East TVET College", "Business Management", "NATED / Report 191", MOPANI_BUSINESS_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Phalaborwa Campus", MOPANI_BUSINESS_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-phal-financial", "Mopani South East TVET College", "Financial Management", "NATED / Report 191", MOPANI_BUSINESS_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Phalaborwa Campus", MOPANI_BUSINESS_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-phal-management-assistant", "Mopani South East TVET College", "Management Assistant", "NATED / Report 191", MOPANI_BUSINESS_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Phalaborwa Campus", MOPANI_BUSINESS_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-phal-hr", "Mopani South East TVET College", "Human Resource Management", "NATED / Report 191", MOPANI_BUSINESS_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Phalaborwa Campus", MOPANI_BUSINESS_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-phal-public", "Mopani South East TVET College", "Public Management", "NATED / Report 191", MOPANI_BUSINESS_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Phalaborwa Campus", MOPANI_BUSINESS_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-phal-tourism", "Mopani South East TVET College", "Tourism", "NATED / Report 191", MOPANI_BUSINESS_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Phalaborwa Campus", MOPANI_BUSINESS_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-svd-electrical-heavy", "Mopani South East TVET College", "Electrical Engineering: Heavy Current", "NATED / Report 191", MOPANI_ENGINEERING_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Sir Val Duncan Campus", MOPANI_ENGINEERING_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-svd-mechanical", "Mopani South East TVET College", "Mechanical Engineering", "NATED / Report 191", MOPANI_ENGINEERING_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Sir Val Duncan Campus", MOPANI_ENGINEERING_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("mopani-nated-svd-civil", "Mopani South East TVET College", "Civil Engineering", "NATED / Report 191", MOPANI_ENGINEERING_NATED_LEVEL, "https://mopanicollege.edu.za/nated-report-191-programmes/", "Sir Val Duncan Campus", MOPANI_ENGINEERING_NATED_NOTE, MOPANI_NATED_TRANSITION_SOURCE_URL),
  collegeOffering("ewc-ncv-transport-logistics", "Ekurhuleni West TVET College", "Transport & Logistics", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Kempton Park Campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-civil", "Ekurhuleni West TVET College", "Civil Engineering and Building Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Tembisa Campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-electrical-infrastructure", "Ekurhuleni West TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Boksburg, Germiston, Kathorus, Kempton and Tembisa campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-engineering-design", "Ekurhuleni West TVET College", "Engineering and Related Design", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Boksburg, Germiston, Kathorus, Kempton and Tembisa campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-it-computer-science", "Ekurhuleni West TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Boksburg, Germiston, Kathorus, Kempton and Tembisa campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-mechatronics", "Ekurhuleni West TVET College", "Mechatronics", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Germiston Campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-hospitality", "Ekurhuleni West TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Germiston, Kathorus, Alberton and Kempton campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-tourism", "Ekurhuleni West TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Kempton Park Campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-finance-economics-accounting", "Ekurhuleni West TVET College", "Finance, Economics & Accounting", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "All campuses (college source wording)", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-marketing", "Ekurhuleni West TVET College", "Marketing", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Alberton, Boksburg and Germiston campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-office-administration", "Ekurhuleni West TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "All campuses (college source wording)", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-management", "Ekurhuleni West TVET College", "Management", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Alberton, Germiston and Tembisa campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-ncv-education-development", "Ekurhuleni West TVET College", "Education & Development", "NC(V)", "NC(V) Levels 2–4", "https://www.ewc.edu.za/programmes.html", "Kempton campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-electronic-light-current", "Ekurhuleni West TVET College", "Electronic Engineering (Light Current)", "NATED / Report 191", "NATED N3–N6", "https://www.ewc.edu.za/programmes.html", "Kempton campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-electrical-heavy-current", "Ekurhuleni West TVET College", "Electrical Engineering (Heavy Current)", "NATED / Report 191", "NATED N3–N6", "https://www.ewc.edu.za/programmes.html", "Germiston, Kathorus and Kempton campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-mechanical-engineering", "Ekurhuleni West TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.ewc.edu.za/programmes.html", "Germiston, Kempton Park and Kathorus campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-part-time-engineering", "Ekurhuleni West TVET College", "Part-Time Engineering", "NATED / Report 191", "NATED N4–N6 (programme index; linked stage selector lists N2–N6)", "https://www.ewc.edu.za/programmes.html", "Germiston, Kempton Park and Kathorus campuses", "The programmes index describes the National Certificate as N4–N6, but its linked stage selector lists N2–N6. Confirm the intended starting level and stage availability with EWC before applying.", "https://www.ewc.edu.za/programmes.html", EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-avionics", "Ekurhuleni West TVET College", "Avionics", "NATED / Report 191", "NATED N3–N6", "https://www.ewc.edu.za/programmes.html", "Kempton Park campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-business-management", "Ekurhuleni West TVET College", "Business Management", "NATED / Report 191", "NATED N4–N6", "https://www.ewc.edu.za/programmes.html", "Kempton Park campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-marketing-management", "Ekurhuleni West TVET College", "Marketing Management", "NATED / Report 191", "NATED N4–N6", "https://www.ewc.edu.za/programmes.html", "Kempton Park campus", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-human-resource-management", "Ekurhuleni West TVET College", "Human Resource Management", "NATED / Report 191", "NATED N4–N6", "https://www.ewc.edu.za/programmes.html", "Germiston, Kempton Park and Kathorus campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-financial-management", "Ekurhuleni West TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6", "https://www.ewc.edu.za/programmes.html", "Germiston, Kempton Park and Kathorus campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("ewc-nated-management-assistant", "Ekurhuleni West TVET College", "Management Assistant (Secretarial)", "NATED / Report 191", "NATED N4–N6", "https://www.ewc.edu.za/programmes.html", "Germiston and Kempton Park campuses", undefined, undefined, EWC_SOURCE_CHECK_DATE),
  collegeOffering("swgc-ncv-civil-engineering", "South West Gauteng TVET College", "Civil Engineering", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-education-development", "South West Gauteng TVET College", "Education and Development", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-electrical-infrastructure", "South West Gauteng TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-engineering-related-design", "South West Gauteng TVET College", "Engineering and Related Design", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-finance-economics-accounting", "South West Gauteng TVET College", "Finance, Economics and Accounting", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-hospitality", "South West Gauteng TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-ict", "South West Gauteng TVET College", "ICT", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-management", "South West Gauteng TVET College", "Management", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-marketing", "South West Gauteng TVET College", "Marketing", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-office-administration", "South West Gauteng TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-primary-agriculture", "South West Gauteng TVET College", "Primary Agriculture", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-primary-health", "South West Gauteng TVET College", "Primary Health", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-safety-in-society", "South West Gauteng TVET College", "Safety in Society", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-tourism", "South West Gauteng TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-transport-logistics", "South West Gauteng TVET College", "Transport and Logistics", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-ncv-fundamentals", "South West Gauteng TVET College", "Fundamentals", "NC(V)", "NC(V) Levels 2–4 (campus not specified on this programme page)", "https://www.swgc.co.za/ncv/"),
  collegeOffering("swgc-nated-business-management", "South West Gauteng TVET College", "Business Management", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-financial-management", "South West Gauteng TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-human-resource-management", "South West Gauteng TVET College", "Human Resource Management", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-management-assistant", "South West Gauteng TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-marketing-management", "South West Gauteng TVET College", "Marketing Management", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-public-management", "South West Gauteng TVET College", "Public Management", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-civil-engineering", "South West Gauteng TVET College", "Civil Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-electrical-engineering", "South West Gauteng TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-mechanical-engineering", "South West Gauteng TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N1–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-water-waste-treatment", "South West Gauteng TVET College", "Water and Waste – Water Treatment Practice", "NATED / Report 191", "NATED N1–N3", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-educare", "South West Gauteng TVET College", "Educare", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-hospitality-catering", "South West Gauteng TVET College", "Hospitality and Catering Services", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-popular-music", "South West Gauteng TVET College", "Popular Music (Composition, Performance and Studio Work)", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-clothing-production", "South West Gauteng TVET College", "Clothing Production", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  collegeOffering("swgc-nated-tourism", "South West Gauteng TVET College", "Tourism", "NATED / Report 191", "NATED N4–N6", "https://www.swgc.co.za/report-191-nated-n1-n6/"),
  // Coastal KZN TVET College — programme families transcribed from the
  // college's official NC(V), NATED and individual course pages.
  collegeOffering("coastal-ncv-finance-economics-accounting", "Coastal KZN TVET College", "Finance, Economics and Accounting", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_finance.html"),
  collegeOffering("coastal-ncv-marketing", "Coastal KZN TVET College", "Marketing", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_marketing.html"),
  collegeOffering("coastal-ncv-management", "Coastal KZN TVET College", "Management", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_management.html", "Durban Campus"),
  collegeOffering("coastal-ncv-office-administration", "Coastal KZN TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_office.html", "As-Salaam, Umlazi-BB, Appelsbosch and Ubuhle-Bogu Campuses"),
  collegeOffering("coastal-ncv-it-computer-science", "Coastal KZN TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_it.html", "Durban Campus"),
  collegeOffering("coastal-ncv-civil-engineering-building-construction", "Coastal KZN TVET College", "Civil Engineering and Building Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_civil.html", "Appelsbosch and Umlazi-V Campuses"),
  collegeOffering("coastal-ncv-electrical-infrastructure", "Coastal KZN TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_electrical.html", "As-Salaam, Appelsbosch and Swinton Campuses"),
  collegeOffering("coastal-ncv-engineering-related-design", "Coastal KZN TVET College", "Engineering and Related Design (Automotive, Fabrication, Fitting and Turning)", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_engineering_related.html"),
  collegeOffering("coastal-ncv-education-development", "Coastal KZN TVET College", "Education and Development", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_education.html"),
  collegeOffering("coastal-ncv-hospitality", "Coastal KZN TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_hospitality.html", "Appelsbosch, Swinton and Umbumbulu Campuses"),
  collegeOffering("coastal-ncv-primary-agriculture", "Coastal KZN TVET College", "Primary Agriculture", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_agriculture.html"),
  collegeOffering("coastal-ncv-tourism", "Coastal KZN TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.coastalkzn.co.za/ncv_tourism.html"),
  collegeOffering("coastal-nated-financial-management", "Coastal KZN TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_financial.html"),
  collegeOffering("coastal-nated-farming-management", "Coastal KZN TVET College", "Farming Management", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/programmes_nated.html"),
  collegeOffering("coastal-nated-management-assistant", "Coastal KZN TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_management.html", "Umlazi BB Campus"),
  collegeOffering("coastal-nated-marketing-management", "Coastal KZN TVET College", "Marketing Management", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_marketing.html", "Umlazi BB Campus"),
  collegeOffering("coastal-nated-public-management", "Coastal KZN TVET College", "Public Management", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_public.html", "Appelsbosch, Umbumbulu and As-Salaam Campuses"),
  collegeOffering("coastal-nated-tourism", "Coastal KZN TVET College", "Tourism", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_tourism.html"),
  collegeOffering("coastal-nated-civil-engineering-n1-n3", "Coastal KZN TVET College", "Civil Engineering", "NATED / Report 191", "NATED N1–N3", "https://www.coastalkzn.co.za/nated_civil.html", "Swinton and Umlazi-V Campuses"),
  collegeOffering("coastal-nated-civil-engineering-n4-n6", "Coastal KZN TVET College", "Civil Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_civil.html", "Umlazi-V Campus"),
  collegeOffering("coastal-nated-electrical-engineering-n1-n3", "Coastal KZN TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N1–N3", "https://www.coastalkzn.co.za/nated_electrical.html", "Appelsbosch, Durban, Swinton and Umlazi-V Campuses"),
  collegeOffering("coastal-nated-electrical-engineering-n4-n6", "Coastal KZN TVET College", "Electrical Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_electrical.html", "Appelsbosch, Durban, Swinton and Umlazi-V Campuses"),
  collegeOffering("coastal-nated-mechanical-engineering-n1-n3", "Coastal KZN TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N1–N3", "https://www.coastalkzn.co.za/nated_mechanical.html", "Durban, Swinton and Umlazi-V Campuses"),
  collegeOffering("coastal-nated-mechanical-engineering-n4-n6", "Coastal KZN TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED N4–N6", "https://www.coastalkzn.co.za/nated_mechanical.html", "Durban and Swinton Campuses"),
  collegeOffering("coastal-nated-mddop", "Coastal KZN TVET College", "Multi Disciplinary Drawing Office Practice / Draughting", "NATED / Report 191", "NATED N1–N6", "https://www.coastalkzn.co.za/nated_mddop.html"),
  eecOffering("eec-ncv-1", "Ekurhuleni East TVET College", "Finance Economics & Accounting", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-2", "Ekurhuleni East TVET College", "Information & Communication Technology", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-3", "Ekurhuleni East TVET College", "Management (Whole Sale & Retail)", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-4", "Ekurhuleni East TVET College", "Marketing", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-5", "Ekurhuleni East TVET College", "Office Administration", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-6", "Ekurhuleni East TVET College", "Safety In Society", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-7", "Ekurhuleni East TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-8", "Ekurhuleni East TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-9", "Ekurhuleni East TVET College", "Civil Engineering and Building Construction", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-10", "Ekurhuleni East TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-11", "Ekurhuleni East TVET College", "Engineering & Related Design", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-ncv-12", "Ekurhuleni East TVET College", "Process Plant Operations", "NC(V)", "NC(V) Levels 2–4 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-1", "Ekurhuleni East TVET College", "Financial Management", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-2", "Ekurhuleni East TVET College", "Marketing Management", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-3", "Ekurhuleni East TVET College", "Human Resources Management", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-4", "Ekurhuleni East TVET College", "Management Assistant", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-5", "Ekurhuleni East TVET College", "Tourism", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-6", "Ekurhuleni East TVET College", "Hospitality", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-7", "Ekurhuleni East TVET College", "Electrical Engineering (N1–N3)", "NATED / Report 191", "NATED N1–N3 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-8", "Ekurhuleni East TVET College", "Electrical Engineering – Light Current", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-9", "Ekurhuleni East TVET College", "Electrical Engineering – Heavy Current", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-10", "Ekurhuleni East TVET College", "Mechanical Engineering (N1–N3)", "NATED / Report 191", "NATED N1–N3 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-11", "Ekurhuleni East TVET College", "Mechanical Engineering (N4–N6)", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),
  eecOffering("eec-nated-12", "Ekurhuleni East TVET College", "Civil Engineering", "NATED / Report 191", "NATED N4–N6 (campus not assigned by the college courses page)", "https://eec.edu.za/courses/"),

  // Central Johannesburg TVET College: current public course index, checked 15 Dec 2026.
  // Stage labels are deliberately omitted where the index does not name a level.
  collegeOffering("cjc-nated-art-design", "Central Johannesburg TVET College", "Art & Design", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Smit Street Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-building-civil", "Central Johannesburg TVET College", "Building & Civil Engineering", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Ellis Park Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-business-management", "Central Johannesburg TVET College", "Business Management", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Parktown Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-mechanical-engineering", "Central Johannesburg TVET College", "Mechanical Engineering", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus, Ellis Park Campus, Riverlea Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-clothing-production", "Central Johannesburg TVET College", "Clothing Production", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-cosmetology", "Central Johannesburg TVET College", "Cosmetology", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-electrical-heavy-current", "Central Johannesburg TVET College", "Electrical Engineering (Heavy Current)", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus, Ellis Park Campus, Riverlea Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-electrical-light-current", "Central Johannesburg TVET College", "Electrical Engineering (Light Current)", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus, Ellis Park Campus, Riverlea Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-financial-management", "Central Johannesburg TVET College", "Financial Management", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Parktown Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-haircare", "Central Johannesburg TVET College", "Haircare", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-hospitality", "Central Johannesburg TVET College", "Hospitality", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Smit Street Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-human-resource-management", "Central Johannesburg TVET College", "Human Resource Management", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Parktown Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-studio-work", "Central Johannesburg TVET College", "Studio Work", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Smit Street Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-travel-tourism", "Central Johannesburg TVET College", "Travel & Tourism", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Riverlea Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-music-performance", "Central Johannesburg TVET College", "Music Performance", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Smit Street Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-nated-marketing-management", "Central Johannesburg TVET College", "Marketing Management", "NATED / Report 191", "NATED / Report 191 (stage not specified on the course index)", "https://cjc.edu.za/courses/", "Parktown Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-cosmetology", "Central Johannesburg TVET College", "Cosmetology", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-civil-engineering", "Central Johannesburg TVET College", "Civil Engineering & Building Construction", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Ellis Park Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-electrical-design", "Central Johannesburg TVET College", "Engineering & Related Design – Electrical", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Ellis Park Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-fitting-turning", "Central Johannesburg TVET College", "Engineering & Related Design – Fitting & Turning", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Ellis Park Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-motor-welding", "Central Johannesburg TVET College", "Engineering & Related Design – Motor or Welding", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Alexandra Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-fea", "Central Johannesburg TVET College", "Finance, Economics & Accounting", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Langlaagte Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-hospitality", "Central Johannesburg TVET College", "Hospitality", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Smit Street Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-ict", "Central Johannesburg TVET College", "Information & Communication Technology", "NC(V)", "NC(V) Levels 2–4", "https://cjc.edu.za/top-courses-3/", "Troyeville Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-business-management", "Central Johannesburg TVET College", "Business Management", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Langlaagte Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-marketing-management", "Central Johannesburg TVET College", "Marketing Management", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Langlaagte Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),
  collegeOffering("cjc-ncv-office-administration", "Central Johannesburg TVET College", "Office Administration", "NC(V)", "NC(V) (level not specified on the course index)", "https://cjc.edu.za/courses/", "Langlaagte Campus", undefined, undefined, CJC_SOURCE_CHECK_DATE),

  // College of Cape Town: current NC(V) qualification catalogue and programme pages, checked 15 Dec 2026.
  collegeOffering("cct-ncv-travel-tourism", "College of Cape Town", "Travel & Tourism", "NC(V)", "NC(V) Levels 2–4", "https://cct.edu.za/qualifications/vocational-studies/62-nc-v-travel-tourism", "City Campus", undefined, undefined, CCT_SOURCE_CHECK_DATE),
  collegeOffering("cct-ncv-hospitality-services", "College of Cape Town", "Hospitality Services", "NC(V)", "NC(V) Levels 2–4", "https://cct.edu.za/qualifications/vocational-studies/64-ncv-hospitality-services", "City Campus", undefined, undefined, CCT_SOURCE_CHECK_DATE),
  collegeOffering("cct-ncv-electrical-infrastructure", "College of Cape Town", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://cct.edu.za/qualifications/vocational-studies/113-nc-v-electrical-infrastructure", "Pinelands Campus", undefined, undefined, CCT_SOURCE_CHECK_DATE),
  collegeOffering("cct-ncv-ict", "College of Cape Town", "Information Technology & Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://cct.edu.za/qualifications/vocational-studies/114-nc-v-ict-and-computer-science-l2-4", "Crawford Campus", undefined, undefined, CCT_SOURCE_CHECK_DATE),
  collegeOffering("cct-ncv-primary-health", "College of Cape Town", "Primary Health", "NC(V)", "NC(V) Levels 2–4", "https://cct.edu.za/qualifications/vocational-studies/115-ncv-primary-health-l2-4", "Crawford Campus", "This NC(V) programme is not a professional nursing qualification and does not by itself authorise practice as a registered nurse or other regulated healthcare professional. Further-study and professional-registration requirements are separate.", "https://cct.edu.za/qualifications/vocational-studies/115-ncv-primary-health-l2-4", CCT_SOURCE_CHECK_DATE),
  collegeOffering("cct-ncv-programming-robotics", "College of Cape Town", "Programming and Robotics", "NC(V)", "NC(V) Levels 2–4", "https://cct.edu.za/qualifications/vocational-studies/116-ncv-robotics-l2-4", "Pinelands Campus", undefined, undefined, CCT_SOURCE_CHECK_DATE),
  collegeOffering("cct-ncv-transport-logistics", "College of Cape Town", "Transport and Logistics", "NC(V)", "NC(V) Levels 2–4", "https://cct.edu.za/qualifications/vocational-studies/117-ncv-transport-and-logistics", "City Campus", undefined, undefined, CCT_SOURCE_CHECK_DATE),

  // False Bay TVET College: current official course matrix and NC(V) detail pages, checked 15 Dec 2026.
  collegeOffering("falsebay-ncv-electrical-infrastructure", "False Bay TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/study-here/course-matrix/", undefined, "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),
  collegeOffering("falsebay-ncv-fitting-turning", "False Bay TVET College", "Engineering & Related Design: Fitting & Turning", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/engineering-studies/mechanical/ncv-engineering-related-design-fitting-turning/", "Westlake Campus", "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),
  collegeOffering("falsebay-ncv-transport-logistics", "False Bay TVET College", "Transport and Logistics", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/engineering-studies/maritime-studies/ncv-transport-and-logistics-nqf-level-2-4/", undefined, "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),
  collegeOffering("falsebay-ncv-hospitality", "False Bay TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/hospitality/ncv-hospitality-level-2-4/", "Muizenberg Campus", "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),
  collegeOffering("falsebay-ncv-tourism", "False Bay TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/tourism-courses/ncv-tourism-nqf-level-2-4/", "Muizenberg Campus", "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),
  collegeOffering("falsebay-ncv-ict", "False Bay TVET College", "Information Technology and Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/ict/ncv-information-technology-and-computer-science-level-2-4/", "Fish Hoek Campus", "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),
  collegeOffering("falsebay-ncv-programming-robotics", "False Bay TVET College", "Programming and Robotics", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/ict/ncv-programming-and-robotics-nqf-level-2-4/", "Fish Hoek Campus", "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),
  collegeOffering("falsebay-ncv-safety-society", "False Bay TVET College", "Safety in Society", "NC(V)", "NC(V) Levels 2–4", "https://falsebaycollege.co.za/ncv-safety-in-society-nqf-level-2-4/", "Westlake Campus", "False Bay's published Full-Time page says the next NC(V) intake opens in August 2027 for January 2028. This is a general college timetable, not confirmation that this particular programme or campus has places; confirm the current programme and campus before applying.", "https://falsebaycollege.co.za/study-here/modes-of-study/full-time/", FALSE_BAY_SOURCE_CHECK_DATE),

  // Northlink College: current college-owned NC(V) index and linked course pages, checked 15 Dec 2026.
  collegeOffering("northlink-ncv-civil-construction", "Northlink TVET College", "Civil Engineering and Building Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.northlink.co.za/course/civil-engineering-and-building-construction-level-2-4-national-certficate/", undefined, undefined, undefined, NORTHLINK_SOURCE_CHECK_DATE),
  collegeOffering("northlink-ncv-tourism", "Northlink TVET College", "Tourism", "NC(V)", "NC(V) Levels 2–4", "https://www.northlink.co.za/course/tourism-level-2-4/", undefined, undefined, undefined, NORTHLINK_SOURCE_CHECK_DATE),
  collegeOffering("northlink-ncv-safety-society", "Northlink TVET College", "Safety in Society", "NC(V)", "NC(V) Levels 2–4", "https://www.northlink.co.za/course/safety-in-society-level-2-4/", undefined, undefined, undefined, NORTHLINK_SOURCE_CHECK_DATE),
  collegeOffering("northlink-ncv-primary-health", "Northlink TVET College", "Primary Health", "NC(V)", "NC(V) Levels 2–4", "https://www.northlink.co.za/course/primary-health-level-2-4/", undefined, undefined, undefined, NORTHLINK_SOURCE_CHECK_DATE),
  collegeOffering("northlink-ncv-hospitality", "Northlink TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://www.northlink.co.za/course/hospitality-level-2-4/", undefined, undefined, undefined, NORTHLINK_SOURCE_CHECK_DATE),
  collegeOffering("northlink-ncv-engineering-related-design", "Northlink TVET College", "Engineering & Related Design", "NC(V)", "NC(V) Levels 2–4", "https://www.northlink.co.za/course/engineering-related-design-level-2-4-wingfield/", "Wingfield Campus", undefined, undefined, NORTHLINK_SOURCE_CHECK_DATE),

  // Sedibeng: current college-owned NC(V) and occupational programme pages, checked 16 Dec 2026.
  // The college does not publish a current NATED route list on these pages; do not infer one from the phase-out circular.
  collegeOffering("sedcol-ncv-civil-engineering-building-construction", "Sedibeng TVET College", "Civil Engineering & Building Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/sebokengcampus.aspx", "Sebokeng Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-electrical-infrastructure-construction", "Sedibeng TVET College", "Electrical Infrastructure Construction", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging, Sebokeng and Heidelberg Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-engineering-related-design", "Sedibeng TVET College", "Engineering & Related Design", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging, Sebokeng and Heidelberg Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-mechatronics", "Sedibeng TVET College", "Mechatronics", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/sebokengcampus.aspx", "Vereeniging and Sebokeng Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-information-technology-computer-science", "Sedibeng TVET College", "Information Technology & Computer Science", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/vereenigingcampus.aspx", "Vereeniging Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-hospitality", "Sedibeng TVET College", "Hospitality", "NC(V)", "NC(V) Levels 2–4", "https://sedcol.co.za/vanderbijlparkcampus.aspx", "Vanderbijlpark Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-office-admin", "Sedibeng TVET College", "Office Admin", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/sebokengcampus.aspx", "Sebokeng and Heidelberg Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-marketing", "Sedibeng TVET College", "Marketing", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/sebokengcampus.aspx", "Sebokeng Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-ncv-emanagement", "Sedibeng TVET College", "Emanagement", "NC(V)", "NC(V) Levels 2–4", "https://www.sedcol.co.za/sebokengcampus.aspx", "Sebokeng Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),

  collegeOffering("sedcol-occupational-hairdresser", "Sedibeng TVET College", "Occupational Certificate: Hairdresser", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-chef", "Sedibeng TVET College", "Occupational Certificate: Chef", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Vanderbijlpark Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-electrician", "Sedibeng TVET College", "Occupational Certificate: Electrician", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging, Sebokeng and Heidelberg Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-fitter-and-turner", "Sedibeng TVET College", "Occupational Certificate: Fitter and Turner", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging, Sebokeng and Heidelberg Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-automotive-motor-mechanics", "Sedibeng TVET College", "Occupational Certificate: Automotive Motor Mechanics", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging and Sebokeng Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-boilermaker", "Sedibeng TVET College", "Occupational Certificate: Boilermaker", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Sebokeng Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-welder", "Sedibeng TVET College", "Occupational Certificate: Welder", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Sebokeng Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-computer-technician", "Sedibeng TVET College", "Occupational Certificate: Computer Technician", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-bricklayer", "Sedibeng TVET College", "Occupational Certificate: Bricklayer", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Sebokeng Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-cnc-miling-machinist", "Sedibeng TVET College", "Occupational Certificate: CNC Miling Machinist", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-cnc-turning-machinist", "Sedibeng TVET College", "Occupational Certificate: CNC Turning Machinist", "Occupational qualification", "NQF Level 4", "https://www.sedcol.co.za/programmes.aspx", "Vereeniging Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-management-assistant", "Sedibeng TVET College", "Occupational Certificate: Management Assistant", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Vanderbijlpark and Heidelberg Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-bookkeeper", "Sedibeng TVET College", "Occupational Certificate: Bookkeeper", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Vanderbijlpark and Sebokeng Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-tourist-information-officer", "Sedibeng TVET College", "Occupational Certificate: Tourist Information Officer", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Vanderbijlpark Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-conference-event-organiser", "Sedibeng TVET College", "Occupational Certificate: Conference and Event Organiser", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Vanderbijlpark Campus", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-marketing-coordinator", "Sedibeng TVET College", "Occupational Certificate: Marketing Coordinator", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Vanderbijlpark and Sebokeng Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("sedcol-occupational-office-administrator", "Sedibeng TVET College", "Occupational Certificate: Office Administrator", "Occupational qualification", "NQF Level 5", "https://www.sedcol.co.za/programmes.aspx", "Sebokeng and Heidelberg Campuses", undefined, undefined, SEDIBENG_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-welder", "Tshwane North TVET College", "OC: Welder", "Occupational qualification", "NQF Level 4 · 373 credits", "https://www.tnc.edu.za/programmes", "Mamelodi Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-solar-photovoltaic", "Tshwane North TVET College", "OC: Solar PhotoVolTaic", "Occupational qualification", "NQF Level 4 · 344 credits", "https://www.tnc.edu.za/programmes", "Mamelodi Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-ecd-practitioner", "Tshwane North TVET College", "OC: ECDP", "Occupational qualification", "NQF Level 4 · 131 credits", "https://www.tnc.edu.za/programmes", "Pretoria Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-chef", "Tshwane North TVET College", "OC: CHEF", "Occupational qualification", "NQF Level 5 · 558 credits", "https://www.tnc.edu.za/programmes", "Pretoria Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-hairdresser", "Tshwane North TVET College", "OC: HAIRDRESSER", "Occupational qualification", "NQF Level 5 · 540 credits", "https://www.tnc.edu.za/programmes", "Pretoria Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-fitter-turner", "Tshwane North TVET College", "OC: FITTER & TURNER", "Occupational qualification", "NQF Level 4 · 548 credits", "https://www.tnc.edu.za/programmes", "Temba Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-electrician", "Tshwane North TVET College", "OC: Electrician", "Occupational qualification", "NQF Level 4 · 360 credits", "https://www.tnc.edu.za/programmes", "Rosslyn Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-automotive-motor-mechanics", "Tshwane North TVET College", "OC: Automotive Motor Mechanics", "Occupational qualification", "NQF Level 4 · 540 credits", "https://www.tnc.edu.za/programmes", "Rosslyn Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
  collegeOffering("tnc-2027-oc-plumbing", "Tshwane North TVET College", "OC: Plumbing", "Occupational qualification", "NQF Level 4 · 360 credits", "https://www.tnc.edu.za/programmes", "Soshanguve North Campus", undefined, undefined, TNC_SOURCE_CHECK_DATE),
]

function canonicalCollegeName(collegeName: string): string {
  return TVET_COLLEGES.find((college) =>
    college.name === collegeName || college.aliases?.includes(collegeName),
  )?.name ?? collegeName
}

export function offeringsForCollege(collegeName: string): TvetCollegeOffering[] {
  const canonicalName = canonicalCollegeName(collegeName)
  return TVET_COLLEGE_OFFERINGS
    .filter((offering) => offering.college === canonicalName)
    .sort((a, b) => a.programme.localeCompare(b.programme) || a.system.localeCompare(b.system))
}

export function programmesForCollege(collegeName: string): TvetProgramme[] {
  const canonicalName = canonicalCollegeName(collegeName)
  return TVET_PROGRAMMES
    .filter((programme) => programme.colleges.includes(canonicalName))
    .sort((a, b) => a.name.localeCompare(b.name))
}

/**
 * Search college-published NC(V), NATED and occupational listings while respecting the
 * selected province. Search covers programme, level, college, campus and
 * official transition notes so a learner can find a teach-out warning.
 */
export function searchCollegeOfferings(
  query: string,
  province = 'All provinces',
): TvetCollegeOffering[] {
  const search = query.trim().toLowerCase()
  if (!search) return []
  return TVET_COLLEGE_OFFERINGS
    .filter((offering) => {
      const college = TVET_COLLEGES.find((item) => item.name === offering.college)
      const matchesProvince = province === 'All provinces' || college?.province === province
      const searchable = [
        offering.programme,
        offering.system,
        offering.college,
        offering.levelLabel,
        offering.campus ?? '',
        offering.statusNote ?? '',
      ].join(' ').toLowerCase()
      return matchesProvince && searchable.includes(search)
    })
    .sort((a, b) => a.college.localeCompare(b.college) || a.programme.localeCompare(b.programme))
}

