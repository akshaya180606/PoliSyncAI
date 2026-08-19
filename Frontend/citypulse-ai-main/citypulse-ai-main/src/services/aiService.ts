import type { IncidentCategory, Severity } from "@/types";
import { AREAS } from "@/data/mock";

export interface AiAnalysis {
  classification: string;
  confidence: number;
  priority: Severity;
  department: string;
  reason: string;
  recommendation: string;
  nearbyResources: string[];
}

const RULES: {
  keywords: string[];
  category: IncidentCategory;
  classification: string;
  priority: Severity;
  department: string;
  confidence: number;
  reason: string;
  recommendation: string;
  resources: string[];
}[] = [
  {
    keywords: ["accident", "collision", "crash", "hit", "injured", "knocked"],
    category: "Accident",
    classification: "Road Traffic Accident",
    priority: "Critical",
    department: "City Police",
    confidence: 96,
    reason: "Injury and collision keywords on a mapped arterial road indicate a life-safety event.",
    recommendation: "Dispatch nearest ambulance and police unit; open a green corridor to the nearest trauma centre.",
    resources: ["AMB-102", "Police Unit 3", "Traffic Unit 1"],
  },
  {
    keywords: ["fire", "smoke", "burning", "blaze"],
    category: "Fire",
    classification: "Structural Fire",
    priority: "Critical",
    department: "Disaster Management Authority",
    confidence: 95,
    reason: "Fire indicators detected in a built-up cluster with adjacent occupancy risk.",
    recommendation: "Dispatch two fire tenders and stage an ambulance within 500 m.",
    resources: ["Fire Tender 5", "AMB-107", "Police Unit 6"],
  },
  {
    keywords: ["flood", "waterlog", "water logging", "inundat", "stagnant water", "knee-deep", "drain overflow"],
    category: "Flood",
    classification: "Urban Waterlogging",
    priority: "High",
    department: "Disaster Management Authority",
    confidence: 92,
    reason: "Reported standing water matches a known low-lying drainage catchment during an active rain event.",
    recommendation: "Deploy dewatering pumps and issue a traffic diversion advisory.",
    resources: ["Flood Response Unit 2", "Traffic Unit 4"],
  },
  {
    keywords: ["pothole", "road damage", "broken road", "crack", "sunken", "bad road"],
    category: "Road Damage",
    classification: "Road Damage",
    priority: "High",
    department: "Municipal Corporation",
    confidence: 94,
    reason: "Carriageway surface failure described on a high-volume route with two-wheeler exposure.",
    recommendation: "Dispatch the nearest municipal maintenance team.",
    resources: ["Maintenance Team 1", "Police Unit 3", "Traffic Unit 2"],
  },
  {
    keywords: ["garbage", "waste", "trash", "bin", "dump", "odour", "smell"],
    category: "Garbage Overflow",
    classification: "Solid Waste Overflow",
    priority: "Medium",
    department: "Municipal Corporation",
    confidence: 89,
    reason: "Repeat overflow pattern reported within a commercial waste catchment.",
    recommendation: "Add an additional pickup run for the affected zone.",
    resources: ["Waste Team B", "Zone Supervisor"],
  },
  {
    keywords: ["water leak", "pipeline", "leakage", "burst pipe", "sewage"],
    category: "Water Leakage",
    classification: "Water Supply Leakage",
    priority: "Medium",
    department: "Municipal Corporation",
    confidence: 87,
    reason: "Continuous discharge suggests a distribution-main fault with road erosion risk.",
    recommendation: "Isolate the affected valve segment before excavation.",
    resources: ["Water Works Crew 2"],
  },
  {
    keywords: ["tree", "branch", "uproot"],
    category: "Fallen Tree",
    classification: "Obstruction — Fallen Tree",
    priority: "Medium",
    department: "Municipal Corporation",
    confidence: 91,
    reason: "Obstruction report correlates with recent high-wind conditions.",
    recommendation: "Assign a tree-cutting crew with road clearance support.",
    resources: ["Maintenance Team 4"],
  },
];

const FALLBACK = {
  category: "Other" as IncidentCategory,
  classification: "General Civic Issue",
  priority: "Low" as Severity,
  department: "Municipal Corporation",
  confidence: 72,
  reason: "No strong category signal detected; routed to the default civic grievance queue for triage.",
  recommendation: "Route to ward-level triage for manual classification.",
  resources: ["Ward Office Team"],
};

export function detectArea(text: string): string | null {
  const lower = text.toLowerCase();
  const hit = AREAS.find((a) => lower.includes(a.name.toLowerCase()));
  return hit ? hit.name : null;
}

export function analyzeText(text: string, category?: IncidentCategory): AiAnalysis & { category: IncidentCategory } {
  const lower = text.toLowerCase();
  const rule =
    (category && RULES.find((r) => r.category === category)) ||
    RULES.find((r) => r.keywords.some((k) => lower.includes(k)));

  const base = rule ?? FALLBACK;
  const severityBoost = /critical|urgent|serious|injur|bleed|trapped/.test(lower);
  const priority: Severity = severityBoost && base.priority !== "Critical" ? "Critical" : base.priority;

  return {
    category: rule ? rule.category : FALLBACK.category,
    classification: base.classification,
    confidence: Math.min(98, base.confidence + (detectArea(text) ? 2 : 0)),
    priority,
    department: base.department,
    reason: base.reason,
    recommendation: base.recommendation,
    nearbyResources: base.resources,
  };
}

export interface AiReply {
  text: string;
  actions?: { label: string; kind: "report" | "map" | "hospital" | "traffic" }[];
  draft?: { category: IncidentCategory; location: string; description: string; severity: Severity };
}

export function companionReply(input: string): AiReply {
  const lower = input.toLowerCase();
  const area = detectArea(input);

  if (/hospital|bed|icu|emergency room/.test(lower)) {
    return {
      text: "The nearest facility with emergency capacity is City General Hospital, Gandhipuram — 12 general beds and 4 ICU beds free, ambulance available. RS Puram Multi-Speciality is a second option with 21 beds. (Demo availability data.)",
      actions: [
        { label: "View Hospitals", kind: "hospital" },
        { label: "Show on Map", kind: "map" },
      ],
    };
  }

  if (/traffic|congest|jam|route|road block/.test(lower)) {
    return {
      text: "Traffic is severe at Gandhipuram Central Junction (avg 11 km/h) and heavy along the Avinashi Road corridor. Predicted to ease after 30 minutes. I can suggest an alternate route via Sathy Road.",
      actions: [
        { label: "Open Traffic Intelligence", kind: "traffic" },
        { label: "Show on Map", kind: "map" },
      ],
    };
  }

  if (/flood|rain|water level|weather/.test(lower)) {
    return {
      text: "Flood risk is elevated in Zone 4 (Ukkadam low-lying area) after 48 mm of rainfall in the last 6 hours. Dewatering pumps are deployed and the underpass is diverted. No alert is active for Zone 1 or Zone 5.",
      actions: [{ label: "Show on Map", kind: "map" }],
    };
  }

  if (/police station|police/.test(lower)) {
    return {
      text: "The nearest police presence is Police Unit 3, currently responding near Avinashi Road, and Police Unit 1 patrolling around RS Puram. For an emergency, use the SOS button — it routes directly to the Emergency Command Center.",
      actions: [{ label: "Show on Map", kind: "map" }],
    };
  }

  if (/waste|garbage collection|pickup|schedule/.test(lower)) {
    return {
      text: "Zone 1 (Gandhipuram) was collected this morning; next pickup is tomorrow 06:30. Zone 3 (RS Puram Market) is scheduled today at 18:00. Zone 7 (Singanallur) is flagged at 94% fill with an overflow risk.",
      actions: [{ label: "Report Overflow", kind: "report" }],
    };
  }

  if (/complaint|status|resolved|when will|track/.test(lower)) {
    return {
      text: "Your most recent report is being tracked in My Incidents. Municipal road-damage tickets in this ward are currently closing in about 19 hours on average. You will get a notification at every status change.",
      actions: [{ label: "Show on Map", kind: "map" }],
    };
  }

  const analysis = analyzeText(input);
  if (analysis.category !== "Other") {
    return {
      text: `I can help report this issue. I detected this as a possible ${analysis.classification.toLowerCase()} incident${
        area ? ` near ${area}` : ""
      } with ${analysis.confidence}% confidence and a ${analysis.priority.toLowerCase()} priority. It would be routed to ${
        analysis.department
      }. Would you like to submit it with your current location?`,
      actions: [
        { label: "Report this Issue", kind: "report" },
        { label: "Show on Map", kind: "map" },
      ],
      draft: {
        category: analysis.category,
        location: area ?? "Gandhipuram",
        description: input.trim(),
        severity: analysis.priority,
      },
    };
  }

  return {
    text: "I can help with reporting incidents, finding hospitals, checking traffic, flood and air-quality alerts, waste schedules, and tracking your complaints. Describe what you're seeing and I'll classify it for you.",
    actions: [
      { label: "Report an Issue", kind: "report" },
      { label: "Show on Map", kind: "map" },
    ],
  };
}
