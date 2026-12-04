import { z } from "zod";
export const checklist = [
  {
    id: "opinion",
    label: "Get a specialist opinion and written treatment quote",
    phase: "Before you travel",
  },
  {
    id: "passport",
    label: "Check passport and visa eligibility on the official portal",
    phase: "Before you travel",
  },
  {
    id: "invitation",
    label: "Request the hospital invitation letter",
    phase: "Before you travel",
  },
  {
    id: "visa",
    label: "Obtain patient and attendant visas as required",
    phase: "Before you travel",
  },
  {
    id: "stay",
    label: "Confirm accommodation, accessibility and cancellation terms",
    phase: "Arrival in India",
  },
  {
    id: "transfer",
    label: "Arrange arrival transport with the hospital or provider",
    phase: "Arrival in India",
  },
  {
    id: "documents",
    label: "Bring reports, prescriptions and your appointment confirmation",
    phase: "Arrival in India",
  },
  {
    id: "followup",
    label: "Confirm discharge instructions and follow-up arrangements",
    phase: "Returning home",
  },
  {
    id: "fly",
    label: "Ask the treating clinician about fitness to fly",
    phase: "Returning home",
  },
  {
    id: "records",
    label: "Collect discharge records and share them with your home doctor",
    phase: "Returning home",
  },
] as const;
const date = z
  .string()
  .refine(
    (v) =>
      v === "" ||
      (/^\d{4}-\d{2}-\d{2}$/.test(v) &&
        !Number.isNaN(Date.parse(v)) &&
        new Date(v).toISOString().slice(0, 10) === v),
    "Enter a valid date",
  );
export const planSchema = z
  .object({
    name: z.string().trim().min(1).max(100),
    city: z.string().max(60),
    hospitalId: z.string().max(80),
    doctorId: z.string().max(80),
    treatmentId: z.string().max(80),
    stayId: z.string().max(80),
    arrival: date,
    departure: date,
    travelers: z.number().int().min(1).max(10),
    budget: z.object({
      treatment: z.number().min(0).max(1e8),
      nightly: z.number().min(0).max(1e6),
      flights: z.number().min(0).max(1e7),
      transport: z.number().min(0).max(1e6),
      other: z.number().min(0).max(1e7),
      contingency: z.number().min(0).max(100),
    }),
    completed: z
      .array(z.enum(checklist.map((c) => c.id)))
      .max(checklist.length)
      .refine(
        (v) => new Set(v).size === v.length,
        "Checklist items must be unique",
      ),
  })
  .strict()
  .refine((p) => !p.arrival || !p.departure || p.departure >= p.arrival, {
    message: "Departure must be on or after arrival",
    path: ["departure"],
  });
export type PlanInput = z.infer<typeof planSchema>;
export type Plan = PlanInput & {
  id: string;
  version: number;
  updatedAt: string;
};
export function emptyPlan(): PlanInput {
  return {
    name: "My India care journey",
    city: "",
    hospitalId: "",
    doctorId: "",
    treatmentId: "",
    stayId: "",
    arrival: "",
    departure: "",
    travelers: 2,
    budget: {
      treatment: 0,
      nightly: 0,
      flights: 0,
      transport: 0,
      other: 0,
      contingency: 10,
    },
    completed: [],
  };
}
export function budgetTotal(plan: PlanInput) {
  const nights =
    plan.arrival && plan.departure
      ? Math.max(
          0,
          Math.round(
            (Date.parse(plan.departure) - Date.parse(plan.arrival)) / 86400000,
          ),
        )
      : 0;
  const base =
    Math.round(
      (plan.budget.treatment +
        plan.budget.nightly * nights +
        plan.budget.flights +
        plan.budget.transport +
        plan.budget.other) *
        100,
    ) / 100;
  const contingency = Math.round(base * plan.budget.contingency) / 100;
  return {
    nights,
    base,
    contingency,
    total: Math.round((base + contingency) * 100) / 100,
  };
}
