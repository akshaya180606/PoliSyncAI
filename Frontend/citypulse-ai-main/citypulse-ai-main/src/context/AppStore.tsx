import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";
import type {
  AppNotification,
  ChatMessage,
  Incident,
  IncidentStatus,
  NotificationKind,
  Role,
  Severity,
  User,
} from "@/types";
import { DEMO_CITY, DEMO_INCIDENTS, DEMO_NOTIFICATIONS } from "@/data/mock";
import { authService } from "@/services/authService";
import { incidentService, type NewIncidentInput } from "@/services/incidentService";

const STORAGE_KEY = "polisync.state.v1";

interface Draft {
  category?: string;
  location?: string;
  description?: string;
  severity?: Severity;
}

interface PersistedState {
  user: User | null;
  incidents: Incident[];
  notifications: AppNotification[];
  city: string;
  chat: ChatMessage[];
}

interface StoreValue extends PersistedState {
  ready: boolean;
  draft: Draft | null;
  login: (email: string, role?: Role) => User;
  register: (name: string, email: string, role: Role) => User;
  logout: () => void;
  setCity: (city: string) => void;
  createIncident: (input: NewIncidentInput) => Incident;
  updateIncident: (id: string, patch: Partial<Incident>, note?: string) => void;
  setStatus: (id: string, status: IncidentStatus, actor: string) => void;
  addNote: (id: string, note: string) => void;
  notify: (n: Omit<AppNotification, "id" | "at" | "read">) => void;
  markRead: (id: string) => void;
  markAllRead: () => void;
  clearNotifications: () => void;
  setDraft: (draft: Draft | null) => void;
  appendChat: (m: ChatMessage) => void;
  resetChat: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

const initialChat: ChatMessage[] = [
  {
    id: "M-0",
    author: "ai",
    at: new Date().toISOString(),
    text: "Hello, I'm the PoliSync AI Companion. I can classify and report civic issues, find hospitals with capacity, check traffic and flood alerts, and track your complaints. This is a prototype assistant running on demo city data.",
  },
];

function load(): PersistedState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as PersistedState) : null;
  } catch {
    return null;
  }
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>(DEMO_INCIDENTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(DEMO_NOTIFICATIONS);
  const [city, setCityState] = useState(DEMO_CITY);
  const [chat, setChat] = useState<ChatMessage[]>(initialChat);
  const [draft, setDraft] = useState<Draft | null>(null);
  const simulated = useRef(false);

  useEffect(() => {
    const saved = load();
    if (saved) {
      setUser(saved.user ?? null);
      if (saved.incidents?.length) setIncidents(saved.incidents);
      if (saved.notifications?.length) setNotifications(saved.notifications);
      if (saved.city) setCityState(saved.city);
      if (saved.chat?.length) setChat(saved.chat);
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready || typeof window === "undefined") return;
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ user, incidents, notifications, city, chat } satisfies PersistedState),
    );
  }, [ready, user, incidents, notifications, city, chat]);

  const notify = useCallback((n: Omit<AppNotification, "id" | "at" | "read">) => {
    const item: AppNotification = {
      ...n,
      id: `NTF-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      at: new Date().toISOString(),
      read: false,
    };
    setNotifications((prev) => [item, ...prev]);
    return item;
  }, []);

  // Subtle real-time simulation of city events (DEMO only).
  useEffect(() => {
    if (!ready || !user || simulated.current) return;
    simulated.current = true;
    const events: { kind: NotificationKind; title: string; message: string; severity: Severity }[] = [
      {
        kind: "Traffic Advisory",
        title: "Congestion rising on Avinashi Road",
        message: "Average speed dropped to 16 km/h between Hope College and Peelamedu.",
        severity: "Medium",
      },
      {
        kind: "Emergency Alert",
        title: "AMB-102 status changed to Transporting",
        message: "Patient from INC-2026-00102 en route to City General Hospital. ETA 6 minutes.",
        severity: "Critical",
      },
      {
        kind: "Weather Warning",
        title: "Rainfall intensity increasing over Zone 4",
        message: "12 mm recorded in the last hour. Flood response unit remains deployed.",
        severity: "High",
      },
    ];
    let i = 0;
    const timer = window.setInterval(() => {
      const e = events[i % events.length];
      i += 1;
      if (!e) return;
      notify({ ...e, audience: "all" });
      toast(e.title, { description: `${e.message} (DEMO simulation)` });
    }, 45000);
    return () => window.clearInterval(timer);
  }, [ready, user, notify]);

  const login = useCallback((email: string, role?: Role) => {
    const u = authService.login(email, role);
    setUser(u);
    return u;
  }, []);

  const register = useCallback((name: string, email: string, role: Role) => {
    const u = authService.register(name, email, role);
    setUser(u);
    return u;
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const createIncident = useCallback(
    (input: NewIncidentInput) => {
      const actor: User =
        user ?? authService.login("citizen@polisync.ai");
      const incident = incidentService.create(input, actor);
      setIncidents((prev) => [incident, ...prev]);
      notify({
        kind: incident.ai.priority === "Critical" ? "Emergency Alert" : "Incident Update",
        title: `${incident.id} submitted`,
        message: `${incident.ai.classification} at ${incident.location} routed to ${incident.department} with ${incident.ai.priority} priority.`,
        severity: incident.ai.priority,
        incidentId: incident.id,
        audience: "all",
      });
      return incident;
    },
    [user, notify],
  );

  const updateIncident = useCallback((id: string, patch: Partial<Incident>, note?: string) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === id
          ? {
              ...inc,
              ...patch,
              updatedAt: new Date().toISOString(),
              officerNotes: note ? [...inc.officerNotes, note] : inc.officerNotes,
            }
          : inc,
      ),
    );
  }, []);

  const setStatus = useCallback(
    (id: string, status: IncidentStatus, actor: string) => {
      let target: Incident | undefined;
      setIncidents((prev) =>
        prev.map((inc) => {
          if (inc.id !== id) return inc;
          target = inc;
          return {
            ...inc,
            status,
            updatedAt: new Date().toISOString(),
            officerNotes: [...inc.officerNotes, `Status set to ${status} by ${actor}.`],
          };
        }),
      );
      notify({
        kind: "Incident Update",
        title: `${id} ${status.toLowerCase()}`,
        message:
          status === "Resolved"
            ? `Your complaint ${id} has been resolved.`
            : `${id} has been moved to ${status} by ${actor}${target ? ` (${target.department})` : ""}.`,
        severity: status === "Resolved" ? "Low" : "Medium",
        incidentId: id,
        audience: "all",
      });
      toast.success(`${id} → ${status}`);
    },
    [notify],
  );

  const addNote = useCallback((id: string, note: string) => {
    setIncidents((prev) =>
      prev.map((inc) =>
        inc.id === id
          ? { ...inc, officerNotes: [...inc.officerNotes, note], updatedAt: new Date().toISOString() }
          : inc,
      ),
    );
  }, []);

  const value = useMemo<StoreValue>(
    () => ({
      ready,
      user,
      incidents,
      notifications,
      city,
      chat,
      draft,
      login,
      register,
      logout,
      setCity: setCityState,
      createIncident,
      updateIncident,
      setStatus,
      addNote,
      notify,
      markRead: (id) => setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n))),
      markAllRead: () => setNotifications((prev) => prev.map((n) => ({ ...n, read: true }))),
      clearNotifications: () => setNotifications([]),
      setDraft,
      appendChat: (m) => setChat((prev) => [...prev, m]),
      resetChat: () => setChat(initialChat),
    }),
    [ready, user, incidents, notifications, city, chat, draft, login, register, logout, createIncident, updateIncident, setStatus, addNote, notify],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used inside AppStoreProvider");
  return ctx;
}
