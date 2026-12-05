import { expandedHospitals } from "./hospitals.js";
/** Curated public directory. These are research records, not provider partnerships. */
export interface Source {
  url: string;
  label: string;
  checkedAt: string;
}
export interface Hospital {
  hospitalGroup: string;
  state: string;
  aliases?: string[];
  verificationBasis?: "facility-page" | "official-network";
  id: string;
  name: string;
  city: string;
  area: string;
  specialties: string[];
  summary: string;
  services: string[];
  source: Source;
  internationalUrl: string;
  image?: string;
}
export interface Doctor {
  id: string;
  name: string;
  hospitalId: string;
  specialty: string;
  title: string;
  source: Source;
  image?: string;
}
export interface Treatment {
  id: string;
  name: string;
  specialty: string;
  summary: string;
  questions: string[];
  source: Source;
}
export interface Stay {
  id: string;
  name: string;
  city: string;
  area: string;
  type: "Hotel" | "Serviced apartment";
  amenities: string[];
  summary: string;
  source: Source;
  image?: string;
}
export interface Resource {
  id: string;
  title: string;
  category: string;
  summary: string;
  steps: string[];
  source: Source;
}

const checkedAt = "2026-12-05";
const source = (url: string, label: string): Source => ({
  url,
  label,
  checkedAt,
});
const apollo = "https://www.apollohospitals.com/international-patient-services";
const apolloImage =
  "https://drupal-cdn-hfaeddcdbng5hfbg.a01.azurefd.net/sites/default/files/2025-10/";
const apolloServices = [
  "International patient enquiries",
  "Treatment estimate enquiries",
  "Travel planning assistance",
];

const initialHospitals: Hospital[] = [
  {
    id: "apollo-delhi",
    hospitalGroup: "Apollo Hospitals",
    state: "Delhi",
    verificationBasis: "facility-page",
    name: "Indraprastha Apollo Hospitals",
    city: "Delhi",
    area: "New Delhi",
    specialties: [
      "Cardiology",
      "Oncology",
      "Orthopaedics",
      "Neurology",
      "Gastroenterology",
      "Nephrology",
    ],
    summary:
      "A multispecialty hospital in New Delhi listed in Apollo’s international patient network. Its directory includes cardiac, cancer, orthopaedic and neurological care.",
    services: apolloServices,
    source: source(`${apollo}/hospital/delhi`, "Apollo Hospitals · Delhi"),
    internationalUrl: `${apollo}/plan-your-visit`,
    image: `${apolloImage}apollo-home-delhi.jpg`,
  },
  {
    id: "medanta-gurugram",
    hospitalGroup: "Medanta",
    state: "Haryana",
    verificationBasis: "facility-page",
    name: "Medanta – The Medicity",
    city: "Gurugram",
    area: "Sector 38",
    specialties: [
      "Cardiology",
      "Oncology",
      "Orthopaedics",
      "Neurology",
      "Gastroenterology",
      "Nephrology",
      "Liver transplant",
    ],
    summary:
      "A hospital in Sector 38 with dedicated institutes for cardiac care, cancer, neurosciences and orthopaedics. Its international patient service provides a route to treatment enquiries.",
    services: [
      "International patient help desk",
      "Cost estimate requests",
      "Second opinion enquiries",
    ],
    source: source(
      "https://www.medanta.org/hospitals-near-me/gurugram-hospital",
      "Medanta · Gurugram",
    ),
    internationalUrl: "https://www.medanta.org/international-patient",
    image:
      "https://medanta.s3.ap-south-1.amazonaws.com/hospitals/banner/April2026/UQZS8Ctd8nWsabgGQluq.webp",
  },
  {
    id: "manipal-bengaluru",
    hospitalGroup: "Manipal Hospitals",
    state: "Karnataka",
    verificationBasis: "facility-page",
    name: "Manipal Hospital, Old Airport Road",
    city: "Bengaluru",
    area: "Old Airport Road",
    specialties: ["Cardiology", "Neurosurgery", "Spine care", "Orthopaedics"],
    summary:
      "Manipal’s Old Airport Road hospital offers specialist consultations including cardiology, neurosurgery and spine care. Use its official site to confirm the department and appointment.",
    services: [
      "Specialist appointments",
      "Video consultation enquiries",
      "Appointment callback requests",
    ],
    source: source(
      "https://www.manipalhospitals.com/oldairportroad/",
      "Manipal Hospitals · Old Airport Road",
    ),
    internationalUrl: "https://www.manipalhospitalsglobal.com/usp/",
  },
  {
    id: "apollo-chennai",
    hospitalGroup: "Apollo Hospitals",
    state: "Tamil Nadu",
    verificationBasis: "official-network",
    name: "Apollo Hospitals, Chennai",
    city: "Chennai",
    area: "Multiple Chennai locations",
    specialties: ["Cardiology", "Orthopaedics", "Neurology", "Paediatrics"],
    summary:
      "Apollo’s Chennai listing covers several hospitals, including children’s and specialty centres. Confirm the exact Chennai facility with the international patient team before arranging a stay.",
    services: apolloServices,
    source: source(`${apollo}/hospital/chennai`, "Apollo Hospitals · Chennai"),
    internationalUrl: `${apollo}/plan-your-visit`,
    image: `${apolloImage}apollo-home-chennai.jpg`,
  },
  {
    id: "apollo-bengaluru",
    hospitalGroup: "Apollo Hospitals",
    state: "Karnataka",
    verificationBasis: "facility-page",
    name: "Apollo Hospitals, Bengaluru",
    city: "Bengaluru",
    area: "Bengaluru",
    specialties: [
      "Cardiology",
      "Oncology",
      "Orthopaedics",
      "Neurology",
      "Gastroenterology",
      "Nephrology",
    ],
    summary:
      "An Apollo multispecialty hospital serving international patients in Bengaluru. Confirm the campus and treating department directly when requesting a written plan.",
    services: apolloServices,
    source: source(
      `${apollo}/hospital/bangalore`,
      "Apollo Hospitals · Bengaluru",
    ),
    internationalUrl: `${apollo}/plan-your-visit`,
    image: `${apolloImage}apollo-home-bangalore.jpg`,
  },
  {
    id: "apollo-hyderabad",
    hospitalGroup: "Apollo Hospitals",
    state: "Telangana",
    verificationBasis: "facility-page",
    name: "Apollo Hospitals, Jubilee Hills",
    city: "Hyderabad",
    area: "Jubilee Hills",
    specialties: [
      "Cardiology",
      "Oncology",
      "Orthopaedics",
      "Neurology",
      "Nephrology",
    ],
    summary:
      "The Jubilee Hills hospital lists care for heart disease, cancer, joint conditions, renal disease and neurological conditions within its international patient offering.",
    services: apolloServices,
    source: source(
      `${apollo}/hospital/hyderabad`,
      "Apollo Hospitals · Hyderabad",
    ),
    internationalUrl: `${apollo}/plan-your-visit`,
    image: `${apolloImage}apollo-home-hyderabad.jpg`,
  },
  {
    id: "apollo-mumbai",
    hospitalGroup: "Apollo Hospitals",
    state: "Maharashtra",
    verificationBasis: "facility-page",
    name: "Apollo Hospitals, Navi Mumbai",
    city: "Mumbai",
    area: "Navi Mumbai · Mumbai metropolitan area",
    specialties: [
      "Cardiology",
      "Oncology",
      "Orthopaedics",
      "Neurology",
      "Gastroenterology",
      "Nephrology",
    ],
    summary:
      "A multispecialty tertiary-care hospital in Navi Mumbai. It offers integrated specialist services and is listed in Apollo’s international patient network.",
    services: apolloServices,
    source: source(
      `${apollo}/hospital/mumbai`,
      "Apollo Hospitals · Navi Mumbai",
    ),
    internationalUrl: `${apollo}/plan-your-visit`,
    image: `${apolloImage}apollo-home-navi-mumbai.jpg`,
  },
  {
    id: "apollo-ahmedabad",
    hospitalGroup: "Apollo Hospitals",
    state: "Gujarat",
    verificationBasis: "facility-page",
    name: "Apollo Hospitals, Ahmedabad",
    city: "Ahmedabad",
    area: "Ahmedabad",
    specialties: [
      "Cardiology",
      "Neurology",
      "Orthopaedics",
      "Oncology",
      "Liver transplant",
    ],
    summary:
      "Apollo’s Ahmedabad hospital lists cardiac sciences, neurosciences, orthopaedics, cancer care and solid-organ transplant services for international patient enquiries.",
    services: apolloServices,
    source: source(
      `${apollo}/hospital/ahmedabad`,
      "Apollo Hospitals · Ahmedabad",
    ),
    internationalUrl: `${apollo}/plan-your-visit`,
    image: `${apolloImage}apollo-home-ahmedabad.jpg`,
  },
];

export const hospitals: Hospital[] = [
  ...initialHospitals,
  ...expandedHospitals,
];
export const hospitalGroups = [
  ...new Set(hospitals.map((h) => h.hospitalGroup)),
].sort();
export const states = [...new Set(hospitals.map((h) => h.state))].sort();

export const doctors: Doctor[] = [
  {
    id: "naresh-trehan",
    name: "Dr. Naresh Trehan",
    hospitalId: "medanta-gurugram",
    specialty: "Cardiology",
    title: "Chairman, Managing Director and Chief Cardiac Surgeon",
    source: source(
      "https://www.medanta.org/hospitals-near-me/gurugram-hospital/speciality/cardiology/doctor/dr-naresh-trehan",
      "Medanta · official clinician profile",
    ),
    image:
      "https://medanta.s3.ap-south-1.amazonaws.com/all-doctor-with-slug/dr-naresh-trehan.png",
  },
  {
    id: "ashok-rajgopal",
    name: "Dr. Ashok Rajgopal",
    hospitalId: "medanta-gurugram",
    specialty: "Orthopaedics",
    title: "Group Chairman · Orthopaedics",
    source: source(
      "https://www.medanta.org/hospitals-near-me/gurugram-hospital/speciality/orthopaedics/doctor/dr-ashok-rajgopal",
      "Medanta · official clinician profile",
    ),
    image:
      "https://medanta.s3.ap-south-1.amazonaws.com/all-doctor-with-slug/dr-ashok-rajgopal.png",
  },
  {
    id: "arvinder-singh-soin",
    name: "Dr. Arvinder Singh Soin",
    hospitalId: "medanta-gurugram",
    specialty: "Liver transplant",
    title: "Chairman · Liver Transplant",
    source: source(
      "https://www.medanta.org/hospitals-near-me/gurugram-hospital/speciality/liver-transplantation/doctor/dr-arvinder-singh-soin",
      "Medanta · official clinician profile",
    ),
    image:
      "https://medanta.s3.ap-south-1.amazonaws.com/all-doctor-with-slug/dr-arvinder-singh-soin.png",
  },
  {
    id: "kss-bhat",
    name: "Dr. KSS Bhat",
    hospitalId: "manipal-bengaluru",
    specialty: "Cardiology",
    title: "Consultant · Cardiology",
    source: source(
      "https://www.manipalhospitals.com/oldairportroad/doctors/dr-k-s-s-bhat-consultant-interventional-cardiology/",
      "Manipal Hospitals · official clinician profile",
    ),
    image:
      "https://www.manipalhospitals.com/uploads/doctors_photo/dr-k-s-s-bhat-consultant-interventional-cardiology.png",
  },
  {
    id: "bopanna-km",
    name: "Dr. Bopanna K M",
    hospitalId: "manipal-bengaluru",
    specialty: "Neurosurgery",
    title: "HOD & Consultant · Neurosurgery",
    source: source(
      "https://www.manipalhospitals.com/oldairportroad/doctors/dr-bopanna-k-m-hod-and-consultant-neurosurgery/",
      "Manipal Hospitals · official clinician profile",
    ),
  },
  {
    id: "s-vidyadhara",
    name: "Dr. S Vidyadhara",
    hospitalId: "manipal-bengaluru",
    specialty: "Spine care",
    title: "Chairman and HOD · Spine Surgery",
    source: source(
      "https://www.manipalhospitals.com/oldairportroad/doctors/dr-vidyadhara-s-hod-and-consultant-spine-surgery/",
      "Manipal Hospitals · official clinician profile",
    ),
  },
];

export const treatments: Treatment[] = [
  {
    id: "cardiac-care",
    name: "Cardiac care",
    specialty: "Cardiology",
    summary:
      "Explore a specialist review for heart conditions, including discussion of medical, interventional and surgical options. The treating team determines which approach is appropriate.",
    questions: [
      "Which records and cardiac investigations should I send for review?",
      "What alternatives, risks and expected follow-up should we discuss?",
      "What does the written estimate include, and when may I travel home?",
    ],
    source: source(
      `${apollo}/specialities/cardiology`,
      "Apollo Hospitals · Cardiology",
    ),
  },
  {
    id: "joint-care",
    name: "Joint replacement & orthopaedics",
    specialty: "Orthopaedics",
    summary:
      "Orthopaedic departments assess joint, bone and mobility concerns. Services may include joint replacement, arthroscopy and rehabilitation; suitability requires an individual assessment.",
    questions: [
      "Are non-surgical alternatives appropriate for my condition?",
      "What implant, rehabilitation and follow-up arrangements are proposed?",
      "What mobility support and accommodation will I need after discharge?",
    ],
    source: source(
      `${apollo}/specialities/orthopedics`,
      "Apollo Hospitals · Orthopedics",
    ),
  },
  {
    id: "cancer-care",
    name: "Cancer care",
    specialty: "Oncology",
    summary:
      "Cancer care can involve medical, surgical and radiation oncology teams. Ask the centre to review your diagnosis and existing records before discussing a proposed care plan.",
    questions: [
      "Which pathology slides, reports and scans need review?",
      "Will a multidisciplinary team discuss my case?",
      "How many visits are proposed and how will care continue after I return home?",
    ],
    source: source(
      `${apollo}/specialities/oncology`,
      "Apollo Hospitals · Oncology",
    ),
  },
  {
    id: "neuro-care",
    name: "Neurology & neurosurgery",
    specialty: "Neurology",
    summary:
      "Neurological services cover conditions of the brain, spine and nervous system. A specialist consultation can clarify the diagnosis, available options and any rehabilitation needs.",
    questions: [
      "Which scans and clinical records should I share before travelling?",
      "Do I need neurological assessment, surgical review or both?",
      "What support, rehabilitation and follow-up should be planned?",
    ],
    source: source(
      `${apollo}/specialities/neurology-neurosurgery`,
      "Apollo Hospitals · Neurosciences",
    ),
  },
  {
    id: "renal-care",
    name: "Kidney & urology care",
    specialty: "Nephrology",
    summary:
      "Nephrology and urology departments assess kidney and urinary-system conditions. Discuss continuity of existing care and any dialysis requirements directly with the hospital before travel.",
    questions: [
      "Can you review my current treatment and recent test results?",
      "How will existing dialysis or medication needs be coordinated?",
      "What arrangements are needed for ongoing care in my home country?",
    ],
    source: source(
      `${apollo}/specialities/nephrology-urology`,
      "Apollo Hospitals · Nephrology & Urology",
    ),
  },
  {
    id: "digestive-care",
    name: "Digestive & liver care",
    specialty: "Gastroenterology",
    summary:
      "Gastroenterology teams evaluate digestive and hepatobiliary conditions, with medical and surgical services. Ask for a report review and an individual plan before arranging travel.",
    questions: [
      "Which previous endoscopy, imaging and laboratory reports are required?",
      "What investigations are needed before a treatment decision?",
      "What are the alternatives, full costs and arrangements for follow-up?",
    ],
    source: source(
      `${apollo}/specialities/gastroenterology`,
      "Apollo Hospitals · Gastroenterology",
    ),
  },
];

export const stays: Stay[] = [
  {
    id: "ibis-delhi",
    name: "ibis New Delhi Aerocity",
    city: "Delhi",
    area: "Aerocity",
    type: "Hotel",
    amenities: ["Wi-Fi", "Laundry services", "24-hour front desk"],
    summary:
      "An Aerocity hotel with laundry services and a 24-hour front desk. Check the route to your exact hospital and confirm room requirements directly with the property.",
    source: source(
      "https://all.accor.com/hotel/7484/index.en.shtml",
      "Accor · official property page",
    ),
    image:
      "https://m.ahstatic.com/is/image/accorhotels/HCM_P_9707663:4by3?$1024_768$",
  },
  {
    id: "ibis-gurugram",
    name: "ibis Gurgaon Golf Course Road",
    city: "Gurugram",
    area: "Sector 53 · Golf Course Road",
    type: "Hotel",
    amenities: ["Wi-Fi", "Laundry services", "Restaurant"],
    summary:
      "A hotel on Golf Course Road in Gurugram. Its official page lists laundry and dining facilities; ask about room layout, transport and cancellation terms for your dates.",
    source: source(
      "https://all.accor.com/hotel/6363/index.en.shtml",
      "Accor · official property page",
    ),
    image:
      "https://m.ahstatic.com/is/image/accorhotels/aja_p_3940-45:4by3?$1024_768$",
  },
  {
    id: "somerset-chennai",
    name: "Somerset Greenways Chennai",
    city: "Chennai",
    area: "MRC Nagar",
    type: "Serviced apartment",
    amenities: [
      "Fully equipped kitchen",
      "Wi-Fi",
      "Laundry services",
      "24-hour reception",
    ],
    summary:
      "Serviced residences in MRC Nagar with kitchens and laundry services. Confirm the apartment category, guest capacity and any care-related requirements before reserving.",
    source: source(
      "https://www.discoverasr.com/en/somerset-serviced-residence/india/somerset-greenways-chennai",
      "Ascott · official property page",
    ),
    image:
      "https://www.discoverasr.com/en/somerset-serviced-residence/india/somerset-greenways-chennai/_/root.coreimg.85.1600.jpg/assets/tal/media/images/properties/india/chennai/somerset-greenways-chennai/gallery/Somerset-Greenways-Chennai--Facade.jpg",
  },
  {
    id: "citadines-chennai",
    name: "Citadines OMR Chennai",
    city: "Chennai",
    area: "Sholinganallur · OMR",
    type: "Serviced apartment",
    amenities: [
      "Fully equipped kitchen",
      "Laundry services",
      "24-hour reception",
    ],
    summary:
      "Serviced apartments on OMR in Sholinganallur. Kitchens support self-catering; confirm your hospital campus and travel arrangements before choosing this location.",
    source: source(
      "https://www.discoverasr.com/en/citadines/india/citadines-omr-chennai",
      "Ascott · official property page",
    ),
    image:
      "https://www.discoverasr.com/en/citadines/india/citadines-omr-chennai/_/root.coreimg.85.1600.jpg/assets/tal/media/images/properties/india/chennai/citadines-omr-chennai/new-shots/comr-facade-2.jpg",
  },
  {
    id: "ibis-bengaluru",
    name: "ibis Bengaluru City Centre",
    city: "Bengaluru",
    area: "Rajaram Mohan Roy Road",
    type: "Hotel",
    amenities: [
      "Wi-Fi",
      "Laundry services",
      "Restaurant",
      "24-hour front desk",
    ],
    summary:
      "A central Bengaluru hotel off Richmond Road. Check the commute to your treating hospital, and request confirmation of any accessibility needs before booking.",
    source: source(
      "https://all.accor.com/hotel/6454/index.en.shtml",
      "Accor · official property page",
    ),
    image:
      "https://m.ahstatic.com/is/image/accorhotels/aja_p_3359-28:4by3?$1024_768$",
  },
  {
    id: "ibis-hyderabad",
    name: "ibis Hyderabad HITEC City",
    city: "Hyderabad",
    area: "Patrika Nagar · HITEC City",
    type: "Hotel",
    amenities: ["Wi-Fi", "Restaurant", "Breakfast options"],
    summary:
      "A hotel in Hyderabad’s HITEC City area with on-site dining. This is a city accommodation option; verify the journey to your chosen hospital yourself.",
    source: source(
      "https://all.accor.com/hotel/6589/index.en.shtml",
      "Accor · official property page",
    ),
    image:
      "https://m.ahstatic.com/is/image/accorhotels/aja_p_5717-88:4by3?$1024_768$",
  },
  {
    id: "ibis-mumbai",
    name: "ibis Navi Mumbai",
    city: "Mumbai",
    area: "Turbhe · Navi Mumbai",
    type: "Hotel",
    amenities: ["Laundry services", "24-hour front desk", "Breakfast options"],
    summary:
      "A hotel in Turbhe, Navi Mumbai, with laundry and a 24-hour front desk. Confirm transport to the treating facility and property terms directly for your stay.",
    source: source(
      "https://all.accor.com/hotel/7087/index.en.shtml",
      "Accor · official property page",
    ),
    image:
      "https://m.ahstatic.com/is/image/accorhotels/TEMP_LEGACY_HCM_P_5693231:4by3?$1024_768$",
  },
];

export const resources: Resource[] = [
  {
    id: "medical-visa",
    title: "Check your medical visa route",
    category: "Visa & documents",
    summary:
      "Use the Government of India portal to check eligibility, documents and the appropriate medical or attendant visa category. Requirements depend on nationality and can change.",
    steps: [
      "Check nationality eligibility and the correct visa category on the official portal.",
      "Read the current document requirements and request the necessary hospital letter.",
      "Apply through the official route and check the status there before travel.",
      "Check current arrival-card instructions separately; an arrival card is not a visa.",
    ],
    source: source(
      "https://indianvisaonline.gov.in/evisa/",
      "Government of India · official e-Visa portal",
    ),
  },
  {
    id: "before-travel",
    title: "Prepare for your hospital visit",
    category: "Before you travel",
    summary:
      "A report review and a written estimate help you clarify the proposed care before making travel commitments. Apollo’s planning guide explains the questions its international team can address.",
    steps: [
      "Ask the hospital how to send records securely for a specialist review.",
      "Request a written plan and estimate, including inclusions, exclusions and deposit terms.",
      "Ask your insurer what is covered and obtain any required approvals.",
      "Prepare your passport, visa, prescriptions, scans and relevant medical records.",
    ],
    source: source(
      `${apollo}/plan-your-visit`,
      "Apollo Hospitals · Plan Your Trip",
    ),
  },
  {
    id: "arrival-support",
    title: "Arrange arrival and local support",
    category: "Arrival & stay",
    summary:
      "Ask the hospital which arrival, language and accommodation services it can arrange for your specific visit. Service availability and charges should be confirmed before you depart.",
    steps: [
      "Confirm the exact hospital campus and your first appointment.",
      "Ask the hospital about airport transfer arrangements and any charges.",
      "Discuss interpreter and attendant requirements with the patient desk.",
      "Check your accommodation’s room layout, meals, cancellation terms and transport.",
    ],
    source: source(
      `${apollo}/plan-your-visit`,
      "Apollo Hospitals · arrival and hospital guidance",
    ),
  },
  {
    id: "heading-home",
    title: "Plan discharge and the journey home",
    category: "Recovery & follow-up",
    summary:
      "Discuss discharge documents, travel clearance and follow-up with your treating team. A planned departure date in this application is not a medical clearance to fly.",
    steps: [
      "Collect discharge summaries, prescriptions, reports and relevant scans.",
      "Ask the treating clinician when travel is appropriate and whether a fit-to-fly document is required.",
      "Confirm follow-up appointments and a contact route for concerns after discharge.",
      "Share the agreed care plan with your clinician at home.",
    ],
    source: source(
      `${apollo}/plan-your-visit`,
      "Apollo Hospitals · Heading Home",
    ),
  },
  {
    id: "travel-health",
    title: "Understand medical travel risks",
    category: "Travel health",
    summary:
      "CDC guidance discusses medical tourism risks and preparation. Review the decision with a clinician at home and plan for follow-up and possible additional costs.",
    steps: [
      "Discuss your intended procedure and travel with your usual clinician.",
      "Check provider credentials, facility standards and communication arrangements.",
      "Review insurance exclusions and the cost of possible complications.",
      "Arrange follow-up care before leaving and keep copies of your medical records.",
    ],
    source: source(
      "https://wwwnc.cdc.gov/travel/page/medical-tourism",
      "CDC · Travelers’ Health",
    ),
  },
];

export const cities = [
  ...new Set(hospitals.map((hospital) => hospital.city)),
].sort();
export const specialties = [
  ...new Set(hospitals.flatMap((hospital) => hospital.specialties)),
].sort();
