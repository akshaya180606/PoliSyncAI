import type { Role, User } from "@/types";
import { DEMO_USERS, ROLE_DEPARTMENTS, ROLE_LABELS } from "@/data/mock";

/** Mock auth. Replace with POST /auth/login against Spring Boot + JWT later. */
export const authService = {
  demoAccounts: DEMO_USERS.filter((u) =>
    ["citizen@polisync.ai", "police@polisync.ai", "traffic@polisync.ai", "commissioner@polisync.ai", "admin@polisync.ai"].includes(
      u.email,
    ),
  ),
  allAccounts: DEMO_USERS,
  login(email: string, role?: Role): User {
    const byEmail = DEMO_USERS.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (byEmail) return { ...byEmail, lastLogin: new Date().toISOString() };
    const chosen: Role = role ?? "citizen";
    return {
      id: `USR-${Math.floor(Math.random() * 900 + 100)}`,
      name: email.split("@")[0]?.replace(/[._]/g, " ") || ROLE_LABELS[chosen],
      email: email.trim() || `${chosen}@polisync.ai`,
      role: chosen,
      department: ROLE_DEPARTMENTS[chosen],
      status: "Active",
      lastLogin: new Date().toISOString(),
    };
  },
  register(name: string, email: string, role: Role): User {
    return {
      id: `USR-${Math.floor(Math.random() * 900 + 100)}`,
      name,
      email,
      role,
      department: ROLE_DEPARTMENTS[role],
      status: "Active",
      lastLogin: new Date().toISOString(),
    };
  },
};
