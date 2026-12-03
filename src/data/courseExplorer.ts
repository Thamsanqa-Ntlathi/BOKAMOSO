export interface CourseExplorerItem { name: string; field: string; description: string; careers: string[] }
// Broad study areas for exploration; not institution-specific admission offers.
export const COURSE_EXPLORER: CourseExplorerItem[] = [
  { name: "Electrical Engineering", field: "Engineering & Technology", description: "Electrical engineering, power systems, electronics and renewable-energy technology.", careers: ["Electrical engineer", "power systems technician", "instrumentation technician"] },
  { name: "Mechanical Engineering", field: "Engineering & Technology", description: "Machines, manufacturing, energy systems and mechanical design.", careers: ["Mechanical engineer", "maintenance engineer", "design technician"] },
  { name: "Civil Engineering", field: "Engineering & Technology", description: "Infrastructure such as roads, bridges, buildings and water systems.", careers: ["Civil engineer", "construction manager", "technologist"] },
  { name: "Chemical Engineering", field: "Engineering & Technology", description: "Industrial processes, materials, energy and chemical production.", careers: ["Chemical engineer", "process technologist", "quality specialist"] },
  { name: "Mechatronics", field: "Engineering & Technology", description: "The combination of mechanical systems, electronics and automation.", careers: ["Mechatronics engineer", "automation technician", "robotics specialist"] },
  { name: "Computer Science", field: "ICT", description: "Programming, algorithms, software systems and computing theory.", careers: ["Software developer", "systems analyst", "data engineer"] },
  { name: "Information Technology", field: "ICT", description: "Networks, databases, cybersecurity foundations and business systems.", careers: ["IT support specialist", "network technician", "systems administrator"] },
  { name: "Data Science", field: "ICT & Mathematics", description: "Using statistics, computing and data to solve problems.", careers: ["Data analyst", "data scientist", "business intelligence analyst"] },
  { name: "Medicine", field: "Health Sciences", description: "Human health, diagnosis and treatment; highly competitive and programme-specific.", careers: ["Medical doctor", "clinical researcher"] },
  { name: "Nursing", field: "Health Sciences", description: "Patient care, clinical practice and community health.", careers: ["Professional nurse", "midwife", "nursing specialist"] },
  { name: "Physiotherapy", field: "Health Sciences", description: "Movement, rehabilitation and physical function.", careers: ["Physiotherapist", "rehabilitation practitioner"] },
  { name: "Occupational Therapy", field: "Health Sciences", description: "Helping people participate in everyday activities after illness or injury.", careers: ["Occupational therapist", "rehabilitation practitioner"] },
  { name: "Pharmacy", field: "Health Sciences", description: "Medicines, their safe use and patient support.", careers: ["Pharmacist", "pharmaceutical researcher"] },
  { name: "Law", field: "Law & Humanities", description: "Legal systems, rights, policy and dispute resolution.", careers: ["Attorney (after required training)", "legal adviser", "compliance officer"] },
  { name: "Accounting", field: "Commerce", description: "Financial reporting, auditing, tax and business finance.", careers: ["Accountant", "auditor", "tax practitioner"] },
  { name: "Economics", field: "Commerce & Social Sciences", description: "Markets, public policy, resources and economic decision-making.", careers: ["Economist", "policy analyst", "financial analyst"] },
  { name: "Education", field: "Education", description: "Teaching, curriculum, learner support and education leadership.", careers: ["Teacher", "education specialist", "school leader"] },
  { name: "Psychology", field: "Social Sciences", description: "Human behaviour, cognition and research; professional practice needs further study.", careers: ["Research assistant", "HR practitioner; psychologist after postgraduate and registration requirements"] },
  { name: "Agriculture", field: "Agriculture & Environment", description: "Crop and animal production, agribusiness and sustainable food systems.", careers: ["Agricultural scientist", "farm manager", "extension officer"] },
  { name: "Environmental Science", field: "Science & Environment", description: "Ecosystems, conservation, pollution and environmental management.", careers: ["Environmental consultant", "conservation officer", "environmental scientist"] },
  { name: "Architecture", field: "Built Environment & Design", description: "Designing buildings and spaces; portfolio and professional requirements may apply.", careers: ["Architect after accredited study and professional registration", "architectural technologist"] },
  { name: "Quantity Surveying", field: "Built Environment", description: "Construction costs, contracts, procurement and project finance.", careers: ["Quantity surveyor", "cost consultant", "contracts manager"] },
  { name: "Hospitality Management", field: "Hospitality & Tourism", description: "Accommodation, food services, events and guest experience.", careers: ["Hotel manager", "events coordinator", "food services manager"] },
  { name: "Marketing", field: "Commerce & Creative Industries", description: "Customer research, branding, communication and digital campaigns.", careers: ["Marketing coordinator", "brand strategist", "market researcher"] },
  { name: "Social Work", field: "Social Sciences", description: "Supporting individuals, families and communities through social services.", careers: ["Social worker after accredited study and professional registration"] }
]
