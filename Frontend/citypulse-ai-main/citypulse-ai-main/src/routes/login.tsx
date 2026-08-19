import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Bot, Map, ShieldCheck, Siren } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/context/AppStore";
import { ROLE_LABELS } from "@/data/mock";
import { authService } from "@/services/authService";
import type { Role } from "@/types";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — PoliSync AI" },
      { name: "description", content: "Sign in to PoliSync AI, the intelligent urban governance platform for connected city services." },
      { property: "og:title", content: "Sign in — PoliSync AI" },
      { property: "og:description", content: "Intelligent Urban Governance Platform." },
    ],
  }),
  component: LoginPage,
});

const DEMO = authService.demoAccounts;

function LoginPage() {
  const { login } = useStore();
  const navigate = useNavigate();
  const [email, setEmail] = useState("citizen@polisync.ai");
  const [password, setPassword] = useState("demo1234");
  const [role, setRole] = useState<Role>("citizen");
  const [loading, setLoading] = useState(false);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      toast.error("Enter both email and password to continue.");
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const user = login(email, role);
      setLoading(false);
      toast.success(`Signed in as ${ROLE_LABELS[user.role]}`);
      navigate({ to: user.role === "citizen" ? "/citizen" : "/overview" });
    }, 500);
  };

  const quick = (mail: string) => {
    const user = login(mail);
    toast.success(`Demo session started as ${ROLE_LABELS[user.role]}`);
    navigate({ to: user.role === "citizen" ? "/citizen" : "/overview" });
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      <section className="relative hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="grid size-9 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-sm font-semibold">PoliSync AI</p>
            <p className="text-xs text-sidebar-foreground/60">Urban Operating System</p>
          </div>
        </div>

        <div className="max-w-lg">
          <h2 className="text-3xl font-semibold leading-tight tracking-tight">
            One Intelligent Platform.
            <br />
            Every City Service Connected.
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-sidebar-foreground/70">
            City services operate in silos. PoliSync connects citizens, police, traffic, hospitals, ambulances,
            municipal and environmental teams through AI classification, GIS location intelligence and real-time
            coordination.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-sidebar-foreground/80">
            {[
              { icon: Bot, text: "AI classifies every citizen report and routes it to the right department" },
              { icon: Map, text: "GIS command map unifies incidents, units, hospitals and hazard zones" },
              { icon: Siren, text: "Emergency coordination with ambulance tracking and hospital capacity" },
            ].map((f) => (
              <li key={f.text} className="flex items-start gap-3">
                <f.icon className="mt-0.5 size-4 shrink-0 text-sidebar-primary" aria-hidden />
                <span>{f.text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="font-mono text-[11px] text-sidebar-foreground/45">
          Prototype build · Demo dataset for Coimbatore · No live government feeds connected
        </p>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-sm">
          <div className="mb-8 flex items-center gap-2.5 lg:hidden">
            <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
              <ShieldCheck className="size-5" aria-hidden />
            </span>
            <div>
              <p className="text-sm font-semibold">PoliSync AI</p>
              <p className="text-xs text-muted-foreground">Urban Operating System</p>
            </div>
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-foreground">Welcome to PoliSync AI</h1>
          <p className="mt-1 text-sm text-muted-foreground">Intelligent Urban Governance Platform</p>

          <form onSubmit={submit} className="mt-7 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@polisync.ai"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="role">Demo role</Label>
              <Select value={role} onValueChange={(v) => setRole(v as Role)}>
                <SelectTrigger id="role">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(ROLE_LABELS) as Role[]).map((r) => (
                    <SelectItem key={r} value={r}>
                      {ROLE_LABELS[r]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[11px] text-muted-foreground">
                Used when the email is not one of the seeded demo accounts.
              </p>
            </div>

            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in…" : "Login"}
              {!loading && <ArrowRight className="size-4" />}
            </Button>

            <div className="flex items-center justify-between text-xs">
              <button
                type="button"
                className="text-muted-foreground underline-offset-4 hover:text-foreground hover:underline"
                onClick={() => toast("Password reset is not part of this prototype build.")}
              >
                Forgot password?
              </button>
              <Link to="/register" className="font-medium text-primary underline-offset-4 hover:underline">
                Create account
              </Link>
            </div>
          </form>

          <div className="mt-8 rounded-lg border border-border bg-muted/40 p-3">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
              Demo accounts — one click sign in
            </p>
            <div className="grid gap-1.5">
              {DEMO.map((d) => (
                <button
                  key={d.email}
                  type="button"
                  onClick={() => quick(d.email)}
                  className="flex items-center justify-between rounded-md border border-border bg-card px-2.5 py-1.5 text-left text-xs transition-colors hover:border-ring"
                >
                  <span className="font-medium text-foreground">{ROLE_LABELS[d.role]}</span>
                  <span className="font-mono text-[11px] text-muted-foreground">{d.email}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
