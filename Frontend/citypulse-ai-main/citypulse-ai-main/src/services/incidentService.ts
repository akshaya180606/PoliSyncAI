import type { Incident, IncidentCategory, IncidentStatus, Severity, User } from "@/types";
import { AREAS } from "@/data/mock";
import { analyzeText } from "./aiService";

export const STATUS_FLOW: IncidentStatus[] = [
  "Submitted",
  "Under Review",
  "Assigned",
  "In Progress",
  "Resolved",
];

export interface NewIncidentInput {
  title: string;
  description: string;
  category: IncidentCategory;
  severity: Severity;
  location: string;
  photoUrl?: string;
}

let counter = 124;

/** Mock incident creation. Replace with POST /incidents later. */
export const incidentService = {
  nextId(): string {
    counter += 1;
    return `INC-2026-${String(counter).padStart(5, "0")}`;
  },
  create(input: NewIncidentInput, user: User): Incident {
    const area = AREAS.find((a) => a.name === input.location) ?? { name: "Gandhipuram", lat: 11.0176, lng: 76.9674 };
    const ai = analyzeText(`${input.title} ${input.description} ${input.location}`, input.category);
    const now = new Date().toISOString();
    return {
      id: this.nextId(),
      title: input.title,
      description: input.description,
      category: input.category,
      severity: input.severity,
      status: "Submitted",
      location: input.location,
      lat: area.lat + (Math.random() - 0.5) * 0.004,
      lng: area.lng + (Math.random() - 0.5) * 0.004,
      department: ai.department,
      reportedBy: user.name,
      reportedByRole: user.role,
      createdAt: now,
      updatedAt: now,
      ...(input.photoUrl ? { photoUrl: input.photoUrl } : {}),
      officerNotes: [],
      ai: {
        classification: ai.classification,
        confidence: ai.confidence,
        priority: ai.priority,
        department: ai.department,
        reason: ai.reason,
        recommendation: ai.recommendation,
        nearbyResources: ai.nearbyResources,
      },
    };
  },
  nextStatus(status: IncidentStatus): IncidentStatus | null {
    const i = STATUS_FLOW.indexOf(status);
    return i >= 0 && i < STATUS_FLOW.length - 1 ? (STATUS_FLOW[i + 1] as IncidentStatus) : null;
  },
};

export const SEVERITY_ORDER: Record<Severity, number> = { Critical: 0, High: 1, Medium: 2, Low: 3 };
