// Verified APS/course-source adjustments for the seven formerly pending institutions (28 December 2026).
// Applied purely via active-courses.ts so consumers receive the adjusted catalogue with official 2027/2026 sources.
import type { Course } from '@/types'

export interface VerifiedCoursePatch {
  id: string
  remove?: Array<keyof Course>
  set: Partial<Course>
}

export const VERIFIED_COURSE_PATCHES: VerifiedCoursePatch[] = [
  {
    "id": "ump-higher-certificate-ict-user-support",
    "set": {
      "admissionReview": "The current official UMP page publishes an NSC route with APS 20 when Mathematics is at Level 2, or APS 22 when Mathematical Literacy is at Level 4, plus English at Level 4 and three other content subjects at Level 2 or higher. The page does not state the intake year, give a percentage-to-points conversion, or define the general subject basket and Life Orientation treatment. Bokamoso displays an estimated seven-subject score on its general basket for reference, but keeps this Higher Certificate route in review to confirm its basket and Life Orientation treatment."
    }
  },
  {
    "id": "ufh-badmin-public-administration",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-economics",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-economics-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-industrial-psychology",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-industrial-psychology-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-information-systems",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-information-systems-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-llb",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-nursing",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-human-movement-science",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-speech-language-pathology",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-soil-science",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-soil-science-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-horticulture",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-horticulture-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-animal-production",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-animal-production-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-pasture-science",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-pasture-science-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-agricultural-economics",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-agricultural-economics-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-agriculture",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-agriculture-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-of-arts",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-of-arts-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-of-social-science",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-of-social-science-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-social-work",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-diploma-fine-art",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-llb-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-crops",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bsc-agriculture-crops-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-agriculture-agricultural-extension",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-agriculture-agricultural-extension-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-fine-art",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-library-information-science",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-music",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-social-science-communication",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bachelor-arts-philosophy-politics-law",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "mut-diploma-office-management-technology",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-agriculture-animal-production",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-agriculture-animal-production-ecp",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-agriculture-crop-production",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-agriculture-crop-production-ecp",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-community-extension",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-nature-conservation",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-bachelor-applied-science-nature-conservation",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-chemical-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-civil-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-civil-engineering-ecp",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-surveying",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-electrical-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-electrical-engineering-ecp",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-mechanical-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-mechanical-engineering-ecp",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-accounting",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-public-finance-accounting",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-public-finance-accounting-ecp",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-diploma-human-resource-management-current-page",
    "set": {
      "admissionReview": "This record comes from a current MUT departmental webpage that does not identify an intake year. Bokamoso shows an estimated MUT best-five points score for reference, but the undated programme conditions and MUT’s general basket/below-40% omissions keep this programme in review — confirm current 2027 requirements directly with MUT and the CAO handbook."
    }
  },
  {
    "id": "mut-diploma-marketing-current-page",
    "set": {
      "admissionReview": "This record comes from a current MUT departmental webpage that does not identify an intake year. Bokamoso shows an estimated MUT best-five points score for reference, but the undated programme conditions and MUT’s general basket/below-40% omissions keep this programme in review — confirm current 2027 requirements directly with MUT and the CAO handbook."
    }
  },
  {
    "id": "mut-diploma-public-management-current-page",
    "set": {
      "admissionReview": "This record comes from a current MUT departmental webpage that does not identify an intake year. Bokamoso shows an estimated MUT best-five points score for reference, but the undated programme conditions and MUT’s general basket/below-40% omissions keep this programme in review — confirm current 2027 requirements directly with MUT and the CAO handbook."
    }
  },
  {
    "id": "mut-access-analytical-chemistry",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-access-building",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-access-chemical-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-access-civil-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-access-electrical-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-access-mechanical-engineering",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "mut-access-surveying",
    "set": {
      "admissionReview": "MUT’s verified published points table covers 40–100% on a best-five basis; Bokamoso calculates an estimated MUT points score excluding Life Orientation (consistent with CAO 2027 excluding-LO wording) and flags any counted mark below 40% because MUT’s table omits 0–39%. This programme’s CAO/official minimum and subject conditions are checked alongside that estimate, but MUT programme matches remain review-only until MUT confirms the institution-wide lower-band and basket rules."
    }
  },
  {
    "id": "uzulu-bcom-accounting",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "uzulu-bcom-augmented-banking-business-management",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "uzulu-bcom-augmented-accounting-economics",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "uzulu-bcom-augmented-accounting-auditing",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "uzulu-bcom-augmented-economics-human-resources",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "uzulu-bsc-human-movement-science-physics",
    "set": {
      "apsMethod": "uzulu-six-band7",
      "admissionReview": "FSAE 2026 handbook uses the best six subjects excluding Life Orientation on a 1–7 scale and writes Level 7 as >80%; Bokamoso applies that basket and flags exact 80% marks. Confirm current subject and points conditions with FSAE."
    }
  },
  {
    "id": "uzulu-bsc-hydrology-microbiology",
    "set": {
      "apsMethod": "uzulu-six-band7",
      "admissionReview": "FSAE 2026 handbook uses the best six subjects excluding Life Orientation on a 1–7 scale and writes Level 7 as >80%; Bokamoso applies that basket and flags exact 80% marks. Confirm current subject and points conditions with FSAE."
    }
  },
  {
    "id": "uzulu-bsc-hydrology-physics",
    "set": {
      "apsMethod": "uzulu-six-band7",
      "admissionReview": "FSAE 2026 handbook uses the best six subjects excluding Life Orientation on a 1–7 scale and writes Level 7 as >80%; Bokamoso applies that basket and flags exact 80% marks. Confirm current subject and points conditions with FSAE."
    }
  },
  {
    "id": "uzulu-hcert-accountancy",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "uzulu-bed-ems-accounting-business-studies",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-ems-accounting-economics",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-ems-economics-business-studies",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-isizulu-geography",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-english-history",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-english-tourism",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-english-geography-history",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-english-geography-tourism-ilf",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-english-geography-tourism-ili",
    "set": {
      "admissionReview": "The official CAO additional-programmes index lists this UNIZULU Education route for 2027 entry, but the index does not display its detailed minimum entry requirements or a numeric points floor. Bokamoso shows an estimated six-subject UNIZULU APS for context only; no programme eligibility decision is made where CAO publishes no numeric threshold."
    }
  },
  {
    "id": "uzulu-bed-english-history-tourism",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "uzulu-bsc-computer-science-mathematics-current-page",
    "set": {
      "apsMethod": "uzulu-six-band7",
      "admissionReview": "Computer Science thresholds conflict across UNIZULU sources (parent pages state 30 points with Mathematics 50%, dated individually coded pages state 30 points with Mathematics 60%, and FSAE’s 2026 handbook lists 28 NSC points with 60% Mathematics for some combinations). Bokamoso shows the FSAE 1–7 six-subject score estimate but keeps this route review-only without a single confirmed minimum."
    }
  },
  {
    "id": "uzulu-bsc-computer-science-physics-current-page",
    "set": {
      "apsMethod": "uzulu-six-band7",
      "admissionReview": "Computer Science thresholds conflict across UNIZULU sources (parent pages state 30 points with Mathematics 50%, dated individually coded pages state 30 points with Mathematics 60%, and FSAE’s 2026 handbook lists 28 NSC points with 60% Mathematics for some combinations). Bokamoso shows the FSAE 1–7 six-subject score estimate but keeps this route review-only without a single confirmed minimum."
    }
  },
  {
    "id": "uzulu-bsc-computer-science-statistics-current-page",
    "set": {
      "apsMethod": "uzulu-six-band7",
      "admissionReview": "Computer Science thresholds conflict across UNIZULU sources (parent pages state 30 points with Mathematics 50%, dated individually coded pages state 30 points with Mathematics 60%, and FSAE’s 2026 handbook lists 28 NSC points with 60% Mathematics for some combinations). Bokamoso shows the FSAE 1–7 six-subject score estimate but keeps this route review-only without a single confirmed minimum."
    }
  },
  {
    "id": "smu-mbchb",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-mbchb-ecp",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "admissionReview": "The SMU Prospectus 2026/2027 (p. 14) prints an MBChB-ECP subject-points table summing to APS 32 (Mathematics, Physical Sciences, Life Sciences and English at 5 points; Life Orientation and two additional subjects at 4 points each), whereas the bullet list directly above it states minimum rating level 3 for six subjects. Bokamoso estimates APS on the verified 1–7 scale using the table basket, but keeps this programme in review until SMU confirms which level condition applies. Medicine selection also uses phased criteria beyond the APS."
    },
    "remove": [
      "pathway"
    ]
  },
  {
    "id": "smu-diagnostic-radiography",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bds",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-dental-therapy",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-oral-hygiene",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "admissionReview": "SMU’s Oral Hygiene table publishes two routes: APS 28 with Mathematics at Level 4 (50%) or APS 31 with Mathematical Literacy at 7 points (80%+) alongside the other listed 4-point subjects (2026/2027 Prospectus p. 17 and live Dentistry page). Bokamoso scores the named seven subjects on the verified 1–7 scale and applies the subject-specific minimums, but keeps this dual-table route in review for confirmation with the School of Dentistry."
    }
  },
  {
    "id": "smu-dietetics",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English (language of learning)"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "life-orientation"
          ],
          "min": 40,
          "label": "Life Orientation"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 40,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Two additional NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-nursing-midwifery",
    "set": {
      "thresholdDescription": "Current official SMU pages publish two different NSC constructions: APS 25 (or a combined first-four score of 16) on the admissions page, versus a 21-point route plus Computer Literacy NQF Level 3 on the programme page. No single conflicting route is auto-selected; any displayed score is an estimate on the listed subject basket.",
      "admissionAlternatives": [
        {
          "label": "Admissions page — APS 25 or first-four combined score 16",
          "description": "The live admissions page requires bachelor-degree NSC endorsement and states APS at least 25 OR a combined score of at least 16 on Life Sciences, Mathematics, Physical Sciences and English. Its same table lists two additional subjects at 3 points each and Life Orientation at 3. The page does not identify an intake year; Bokamoso scores the named basket on the verified 1–7 scale for reference while keeping route selection under review.",
          "sourceUrl": "https://www.smu.ac.za/schools/health-care-sciences/health-care-sciences-undergraduate-admission-requirements/"
        },
        {
          "label": "Programme page — 21-point NSC route plus Computer Literacy",
          "description": "The separate programme page states 21 NSC points: any two of Life Sciences/Biology, Mathematics and Physical Sciences (8 points total), English as language of learning at NQF Level 4 (4), and three additional subjects at 3 points each (9). Computer Literacy at NQF Level 3 is also required. This conflicts with the admissions page; the score shown on the card is an estimate on the selected basket and does not choose between these routes.",
          "sourceUrl": "https://www.smu.ac.za/schools/health-care-sciences/school-of-health-care-sciences-academic-programmes/"
        }
      ],
      "admissionReview": "Official SMU sources publish different Nursing constructions: the live Health Care Sciences admissions page states APS 25 (or first-four combined score 16), the live programme page states a 21-point route plus Computer Literacy at NQF Level 3, and the 2026/2027 Prospectus (p. 24) subject-points table totals 26 while body text says Total Combined APS of 18. Bokamoso calculates the named-subject score on the verified 1–7 scale for reference, but keeps this programme in review so learners confirm the applicable route directly with SMU.",
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English (language of learning)"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "life-orientation"
          ],
          "min": 40,
          "label": "Life Orientation"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 40,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Two additional NSC subjects"
        }
      ]
    }
  },
  {
    "id": "smu-occupational-therapy",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English (language of learning)"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "life-orientation"
          ],
          "min": 40,
          "label": "Life Orientation"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 40,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Two additional NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-physiotherapy",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English (language of learning)"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "life-orientation"
          ],
          "min": 50,
          "label": "Life Orientation"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Two additional NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-speech-language-pathology",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal"
          ],
          "min": 50,
          "label": "Another home or first additional language"
        },
        {
          "anyOf": [
            "life-orientation"
          ],
          "min": 40,
          "label": "Life Orientation"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "physical-sciences",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 40,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Two additional NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-audiology",
    "set": {
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal"
          ],
          "min": 50,
          "label": "Another home or first additional language"
        },
        {
          "anyOf": [
            "life-orientation"
          ],
          "min": 40,
          "label": "Life Orientation"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "physical-sciences",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 40,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Two additional NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bpharm",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bsc-extended-life-sciences",
    "set": {
      "apsMethod": "smu-six-excl-lo",
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Any two other NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bsc-extended-mathematical-sciences",
    "set": {
      "apsMethod": "smu-six-excl-lo",
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Any two other NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bsc-extended-physical-sciences",
    "set": {
      "apsMethod": "smu-six-excl-lo",
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 50,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Any two other NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bsc-life-sciences",
    "set": {
      "apsMethod": "smu-six-excl-lo",
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 60,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 60,
          "label": "Life Sciences (stream selection minimum)"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Any two other NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bsc-mathematical-sciences",
    "set": {
      "apsMethod": "smu-six-excl-lo",
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 60,
          "label": "Mathematics (stream selection minimum)"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Any two other NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bsc-physical-sciences",
    "set": {
      "apsMethod": "smu-six-excl-lo",
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 60,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 50,
          "label": "Life Sciences"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 60,
          "label": "Physical Sciences (stream selection minimum)"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Any two other NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "smu-bsc-occupational-environmental-health-sciences",
    "set": {
      "apsMethod": "smu-six-excl-lo",
      "supportingSources": [
        {
          "label": "SMU Prospectus 2026/2027 — official 2027-intake prospectus PDF",
          "url": "https://www.smu.ac.za/wp-content/uploads/2026/04/Prospectus-2027-for-web.pdf"
        }
      ],
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "label": "English"
        },
        {
          "anyOf": [
            "maths"
          ],
          "min": 60,
          "label": "Mathematics"
        },
        {
          "anyOf": [
            "life-sciences"
          ],
          "min": 60,
          "label": "Life Sciences (stream selection minimum)"
        },
        {
          "anyOf": [
            "physical-sciences"
          ],
          "min": 50,
          "label": "Physical Sciences"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "isizulu-hl",
            "isizulu-fal",
            "isixhosa-hl",
            "isixhosa-fal",
            "sesotho-hl",
            "sesotho-fal",
            "sepedi-hl",
            "sepedi-fal",
            "setswana-hl",
            "setswana-fal",
            "siswati-hl",
            "siswati-fal",
            "tshivenda-hl",
            "tshivenda-fal",
            "isindebele-hl",
            "isindebele-fal",
            "xitsonga-hl",
            "xitsonga-fal",
            "maths-lit",
            "tech-maths",
            "tech-sciences",
            "agricultural-sciences",
            "accounting",
            "business-studies",
            "hospitality-studies",
            "economics",
            "geography",
            "history",
            "tourism",
            "cat",
            "it",
            "egd",
            "dramatic-arts",
            "visual-arts",
            "music",
            "consumer-studies",
            "religion-studies",
            "civil-tech",
            "mechanical-tech",
            "electrical-tech"
          ],
          "min": 50,
          "minSubjects": 2,
          "distinctFromPrevious": true,
          "label": "Any two other NSC subjects"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "vut-dip-analytical-chemistry",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-biotechnology",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-agricultural-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-environmental-science",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-information-technology",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-information-technology-extended",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-non-destructive-testing",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-bhsc-medical-laboratory-science",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-financial-information-systems",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-cost-and-management-accounting",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-internal-auditing",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-human-resource-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-logistics-and-supply-chain-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-marketing",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-retail-business-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-sport-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-fashion-photography-graphic-design-fine-art",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-food-service-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-tourism-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-public-relations-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-ecotourism-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-legal-assistance",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-labour-law",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-safety-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-policing",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-bed-senior-phase-fet",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-bachelor-communication-studies",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-operations-management",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-chemical",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-civil",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-industrial",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-mechanical",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-metallurgical",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-electronic",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-power",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-process-control",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-computer-systems",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-chemical",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-civil",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-industrial",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-mechanical",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-metallurgical",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-electronic",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-power",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-process-control",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "vut-dip-engineering-extended-computer-systems",
    "set": {
      "admissionReview": "VUT’s 2027 tables verify the six-subject 8-point base APS excluding Life Orientation used for this estimate. Faculty and programme bonus points are not added because VUT applies bonus rules to programme-named subjects and publishes different bonus notes across faculties. This base score is shown for reference; confirm the applicable bonus rules and selection band with VUT before treating any programme outcome as final."
    }
  },
  {
    "id": "spu-bachelor-of-arts-2026",
    "set": {
      "sourceYear": 2027,
      "supportingSources": [
        {
          "label": "SPU 2027 Undergraduate Prospectus — official InDesign publication",
          "url": "https://indd.adobe.com/view/57eda609-9efc-43e8-b806-791d2e347328"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-bcom-accounting-2026",
    "set": {
      "admissionReview": "SPU’s official 2027 Undergraduate Prospectus confirms minimum APS 30 and English HL Level 4 (or FAL Level 5), with Mathematics at Level 5 (60%) OR Mathematics at Level 4 (50%) together with Accounting at Level 3 (40%). Because this compound Mathematics-plus-Accounting alternative is not a single fixed subject list, Bokamoso displays the calculated SPU APS score but keeps this course in review for confirmation of the alternative subject combination."
    }
  },
  {
    "id": "spu-bcom-economics-2026",
    "set": {
      "admissionReview": "SPU’s official 2027 Undergraduate Prospectus (p. 16) confirms minimum APS 30 and publishes the Mathematics alternative as Level 5 (60%) OR Level 4 (50%) together with Economics or Business Studies at Level 3 (40%). Bokamoso displays the calculated SPU APS score but keeps this compound alternative route in review to confirm the combined subject condition."
    }
  },
  {
    "id": "spu-bed-foundation-phase-2026",
    "set": {
      "sourceYear": 2027
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-bed-intermediate-edu723-2026",
    "set": {
      "sourceYear": 2027
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-bed-intermediate-edu724-2026",
    "set": {
      "sourceYear": 2027,
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "minimumBySubject": {
            "english-hl": 50,
            "english-fal": 60
          },
          "label": "English Home Language Level 4 (50%) or English First Additional Language Level 5 (60%)"
        },
        {
          "anyOf": [
            "afrikaans-hl",
            "afrikaans-fal",
            "setswana-hl",
            "setswana-fal",
            "isixhosa-hl",
            "isixhosa-fal"
          ],
          "min": 50,
          "label": "One of Afrikaans, Setswana or isiXhosa (Home or First Additional Language), Level 4"
        },
        {
          "anyOf": [
            "geography",
            "history"
          ],
          "min": 50,
          "label": "Geography or History at Level 4 (50%)"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-diploma-ict-applications-development-2026",
    "set": {
      "sourceYear": 2027
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-diploma-agriculture-2026",
    "set": {
      "sourceYear": 2027
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-bachelor-of-science-data-science-2026",
    "set": {
      "sourceYear": 2027,
      "programmeSourceLabel": "SPU 2027 Undergraduate Prospectus — official university edition"
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-bachelor-of-environmental-science-2026",
    "set": {
      "sourceYear": 2027,
      "programmeSourceLabel": "SPU 2027 Undergraduate Prospectus — official university edition"
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-bcom-tourism-management-current-page",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-bachelor-of-public-administration-current-page",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "spu-diploma-retail-business-management-current-page",
    "set": {
      "sourceYear": 2027,
      "requirements": [
        {
          "anyOf": [
            "english-hl",
            "english-fal"
          ],
          "min": 50,
          "minimumBySubject": {
            "english-hl": 50,
            "english-fal": 60
          },
          "label": "English Home Language Level 4 (50%) or English First Additional Language Level 5 (60%)"
        },
        {
          "anyOf": [
            "maths",
            "maths-lit"
          ],
          "min": 40,
          "minimumBySubject": {
            "maths": 40,
            "maths-lit": 60
          },
          "label": "Mathematics Level 3 (40%) or Mathematical Literacy Level 5 (60%)"
        },
        {
          "anyOf": [
            "accounting",
            "business-studies",
            "economics"
          ],
          "min": 50,
          "label": "Accounting, Business Studies or Economics at Level 4 (50%)"
        }
      ]
    },
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-accounting",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  },
  {
    "id": "ufh-bcom-accounting-extended",
    "set": {},
    "remove": [
      "admissionReview"
    ]
  }
]

export function applyVerifiedCourseUpdates(baseCourses: Course[]): Course[] {
  const patchMap = new Map(VERIFIED_COURSE_PATCHES.map((patch) => [patch.id, patch]))
  return baseCourses.map((course) => {
    const patch = patchMap.get(course.id)
    if (!patch) return course
    const next: Course = { ...course, ...patch.set }
    for (const key of patch.remove ?? []) delete next[key]
    return next
  })
}
