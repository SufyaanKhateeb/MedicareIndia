# Directory sources and maintenance

Research date: **5 December 2026**. The curated directory is defined in
`medicare/shared/catalog.ts`. Each record exposes a primary-source link, source
label and `checkedAt` date in the application.

The directory contains 76 hospital listings, 6 clinician profiles, 6 care topics,
7 accommodation listings and 5 travel resources. This is a selected starting
catalogue, not a comprehensive national register or a provider ranking. Hospital coverage now spans 34 destinations, 20 states/territories and 21 provider groups. The additional 68 records and their evidence are documented in [HOSPITAL-SOURCES.md](HOSPITAL-SOURCES.md) and [HOSPITAL-SOURCES.json](HOSPITAL-SOURCES.json). Comparable directory research is recorded in [CATALOGUE-RESEARCH.md](CATALOGUE-RESEARCH.md).

## How the records were researched

Official hospital and hotel pages were discovered through Firecrawl search and
read with Firecrawl scrape. Source material was inspected and rewritten as short
original descriptions. The underlying pages may be cached or indexed; the check
date records this research pass, not a guarantee of live availability. The app
does not call these providers at runtime, and no recurring verification job has
been enabled.

Hospital listings describe publicly listed specialties and enquiry services.
Some Apollo pages share network-wide specialty lists. The treating campus,
procedure, clinician, interpreter, transfer and other services must therefore be
confirmed directly with the hospital. Clinical claims, rankings, historic surgery
counts, success percentages, accreditation assertions and experience totals were
deliberately excluded from the data model.

Clinician names, department titles and hospital relationships came from the
official profiles below. The listing does not establish current licensure,
appointment availability or suitability for a particular patient. We did not
query a professional registration database.

Accommodation amenities reflect descriptions on the official property pages.
They do not imply medical supervision or suitability for recovery. No live
price, vacancy, hospital distance, travel time or accessibility guarantee is
provided. A kitchen, meal plan, transfer or other service may depend on the room
category and incur a separate charge. Confirm these with the property.

## Hospital sources

| Record | Primary source |
| --- | --- |
| Indraprastha Apollo Hospitals, Delhi | [Apollo Delhi](https://www.apollohospitals.com/international-patient-services/hospital/delhi) |
| Medanta – The Medicity, Gurugram | [Medanta Gurugram](https://www.medanta.org/hospitals-near-me/gurugram-hospital) |
| Manipal Hospital, Old Airport Road | [Manipal Old Airport Road](https://www.manipalhospitals.com/oldairportroad/) |
| Apollo Hospitals, Chennai | [Apollo Chennai](https://www.apollohospitals.com/international-patient-services/hospital/chennai) |
| Apollo Hospitals, Bengaluru | [Apollo Bengaluru](https://www.apollohospitals.com/international-patient-services/hospital/bangalore) |
| Apollo Hospitals, Jubilee Hills | [Apollo Hyderabad](https://www.apollohospitals.com/international-patient-services/hospital/hyderabad) |
| Apollo Hospitals, Navi Mumbai | [Apollo Navi Mumbai](https://www.apollohospitals.com/international-patient-services/hospital/mumbai) |
| Apollo Hospitals, Ahmedabad | [Apollo Ahmedabad](https://www.apollohospitals.com/international-patient-services/hospital/ahmedabad) |

Apollo Chennai’s official page covers multiple facilities; the record does not
assign it to Greams Road or another single campus. Mumbai search includes Navi
Mumbai in the metropolitan area, with the actual locality shown on each record.
Where an exact street was not established by the inspected hospital page, the
directory uses a broad city area rather than inventing an address.

International enquiry routes are the [Apollo planning guide](https://www.apollohospitals.com/international-patient-services/plan-your-visit),
[Medanta international patient service](https://www.medanta.org/international-patient),
and [Manipal’s international patient services](https://www.manipalhospitalsglobal.com/usp/).

## Clinician sources

| Clinician | Official profile |
| --- | --- |
| Dr. Naresh Trehan | [Medanta](https://www.medanta.org/hospitals-near-me/gurugram-hospital/speciality/cardiology/doctor/dr-naresh-trehan) |
| Dr. Ashok Rajgopal | [Medanta](https://www.medanta.org/hospitals-near-me/gurugram-hospital/speciality/orthopaedics/doctor/dr-ashok-rajgopal) |
| Dr. Arvinder Singh Soin | [Medanta](https://www.medanta.org/hospitals-near-me/gurugram-hospital/speciality/liver-transplantation/doctor/dr-arvinder-singh-soin) |
| Dr. KSS Bhat | [Manipal Hospitals](https://www.manipalhospitals.com/oldairportroad/doctors/dr-k-s-s-bhat-consultant-interventional-cardiology/) |
| Dr. Bopanna K M | [Manipal Hospitals](https://www.manipalhospitals.com/oldairportroad/doctors/dr-bopanna-k-m-hod-and-consultant-neurosurgery/) |
| Dr. S Vidyadhara | [Manipal Hospitals](https://www.manipalhospitals.com/oldairportroad/doctors/dr-vidyadhara-s-hod-and-consultant-spine-surgery/) |

Some clinicians consult at more than one facility. The directory records one
relationship that appears on the profile; it does not claim an exclusive
affiliation. The six initial profiles cover Gurugram and Bengaluru, so other city
filters may return no clinicians even when a hospital is listed there.

## Care topics

The six topics draw on Apollo’s official descriptions of
[cardiology](https://www.apollohospitals.com/international-patient-services/specialities/cardiology),
[orthopaedics](https://www.apollohospitals.com/international-patient-services/specialities/orthopedics),
[oncology](https://www.apollohospitals.com/international-patient-services/specialities/oncology),
[neurosciences](https://www.apollohospitals.com/international-patient-services/specialities/neurology-neurosurgery),
[nephrology and urology](https://www.apollohospitals.com/international-patient-services/specialities/nephrology-urology),
and [gastroenterology](https://www.apollohospitals.com/international-patient-services/specialities/gastroenterology).
The consultation questions are editorial prompts, not attributed quotations or
personalised clinical instructions. The app does not prescribe a procedure,
duration, recovery timetable, flight date or treatment cost.

## Accommodation sources

| Property | Official page |
| --- | --- |
| ibis New Delhi Aerocity | [Accor](https://all.accor.com/hotel/7484/index.en.shtml) |
| ibis Gurgaon Golf Course Road | [Accor](https://all.accor.com/hotel/6363/index.en.shtml) |
| Somerset Greenways Chennai | [Ascott](https://www.discoverasr.com/en/somerset-serviced-residence/india/somerset-greenways-chennai) |
| Citadines OMR Chennai | [Ascott](https://www.discoverasr.com/en/citadines/india/citadines-omr-chennai) |
| ibis Bengaluru City Centre | [Accor](https://all.accor.com/hotel/6454/index.en.shtml) |
| ibis Hyderabad HITEC City | [Accor](https://all.accor.com/hotel/6589/index.en.shtml) |
| ibis Navi Mumbai | [Accor](https://all.accor.com/hotel/7087/index.en.shtml) |

These are independently published accommodation options, not MedicareIndia
partners, vetted recovery facilities or affiliated hospital stays.

## Travel resources

- [Government of India e-Visa portal](https://indianvisaonline.gov.in/evisa/):
  official category, eligibility, document, arrival-card and application links.
  The inspected portal displayed updated e-Medical categories while search
  excerpts still surfaced older duration language. The app intentionally omits
  fixed validity, entry-count and processing-time promises and directs travellers
  to the current official instructions for their nationality.
- [Apollo Plan Your Trip](https://www.apollohospitals.com/international-patient-services/plan-your-visit):
  preparation, report review, estimates, arrival support, hospital visit,
  discharge documents, travel clearance and follow-up. The application’s steps
  ask users to confirm services; they are not a promise that MedicareIndia
  provides those services.
- [CDC Travelers’ Health: medical tourism](https://wwwnc.cdc.gov/travel/page/medical-tourism):
  risks, record keeping, provider checks, insurance and follow-up planning. This
  is general guidance written for US travellers, not an India-specific clinical
  recommendation or visa authority.

## Images and data updates

Optional image URLs were observed on the corresponding official pages or their
official directory listings. The images remain hosted by their publishers, and
their rights remain with those publishers. They are not MedicareIndia-created
photographs. No clinical patient testimonials or patient photographs were added.

To update a record, inspect its official page, verify the exact facility or
profile, edit the relevant fields, and change that record’s `checkedAt`. Review
amenities and institutional names separately from source availability. Remove
or qualify fields that cannot be re-established. Run the catalogue integrity
tests after adding or removing IDs, because plans and saved items reference
those IDs.
