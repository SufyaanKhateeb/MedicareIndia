import type { Hospital } from "./catalog.js";
const aliases: Record<string, string> = {
  bangalore: "bengaluru",
  gurgaon: "gurugram",
  cochin: "kochi",
  calicut: "kozhikode",
  mysore: "mysuru",
  calcutta: "kolkata",
  bombay: "mumbai",
  vizag: "visakhapatnam",
  trivandrum: "thiruvananthapuram",
  orthopedics: "orthopaedics",
  orthopedic: "orthopaedics",
  cardiac: "cardiology",
  heart: "cardiology",
  cancer: "oncology",
  kidney: "nephrology",
  neuro: "neurology",
};
export function searchText(value: string) {
  return value
    .normalize("NFKD")
    .toLowerCase()
    .replace(/new\s+delhi/g, "delhi")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .map((word) => aliases[word] || word)
    .join(" ");
}
export type HospitalFilters = {
  query?: string;
  city?: string;
  specialty?: string;
  group?: string;
  state?: string;
  sort?: string;
};
export function searchHospitals(records: Hospital[], filters: HospitalFilters) {
  const tokens = searchText(filters.query || "")
    .split(" ")
    .filter(Boolean);
  return records
    .filter((h) => {
      const words = searchText(
        [
          h.name,
          h.city,
          h.state,
          h.area,
          h.hospitalGroup,
          h.summary,
          ...h.specialties,
          ...(h.aliases || []),
        ].join(" "),
      ).split(" ");
      return (
        tokens.every((token) => words.some((word) => word.startsWith(token))) &&
        (!filters.city || searchText(h.city) === searchText(filters.city)) &&
        (!filters.specialty || h.specialties.includes(filters.specialty)) &&
        (!filters.group || h.hospitalGroup === filters.group) &&
        (!filters.state || h.state === filters.state)
      );
    })
    .sort((a, b) => (filters.sort === "az" ? a.name.localeCompare(b.name) : 0));
}
export function directoryPage(
  total: number,
  pageValue: string | null,
  pageSize = 12,
) {
  const requested = Number(pageValue);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const page =
    Number.isInteger(requested) && requested > 0
      ? Math.min(requested, pages)
      : 1;
  return {
    page,
    pages,
    start: (page - 1) * pageSize,
    end: Math.min(page * pageSize, total),
  };
}
