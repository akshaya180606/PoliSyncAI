import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import {
  Bell,
  ChevronRight,
  LogOut,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useStore } from "@/context/AppStore";
import { CITIES, ROLE_LABELS } from "@/data/mock";
import { navForRole, PAGE_TITLES } from "./nav-config";
import { GlobalSearch } from "./GlobalSearch";
import { cn } from "@/lib/utils";

function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="grid size-8 shrink-0 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
        <ShieldCheck className="size-4.5" aria-hidden />
      </span>
      {!compact && (
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold tracking-tight text-sidebar-foreground">PoliSync AI</span>
          <span className="block truncate text-[11px] text-sidebar-foreground/60">Urban Operating System</span>
        </span>
      )}
    </div>
  );
}

function NavList({ onNavigate }: { onNavigate?: () => void }) {
  const { user } = useStore();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const items = useMemo(() => navForRole(user?.role ?? "citizen"), [user?.role]);
  const groups = ["Overview", "Operations", "City Systems", "Insights", "Administration"] as const;

  return (
    <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-4" aria-label="Main navigation">
      {groups.map((g) => {
        const groupItems = items.filter((i) => i.group === g);
        if (!groupItems.length) return null;
        return (
          <div key={g}>
            <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-sidebar-foreground/45">
              {g}
            </p>
            <ul className="space-y-0.5">
              {groupItems.map((item) => {
                const active = pathname === item.to || (item.to !== "/" && pathname.startsWith(`${item.to}/`));
                return (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      onClick={onNavigate}
                      className={cn(
                        "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-sm transition-colors",
                        active
                          ? "bg-sidebar-accent font-medium text-sidebar-accent-foreground"
                          : "text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                      )}
                    >
                      <item.icon className="size-4 shrink-0" aria-hidden />
                      <span className="truncate">{item.label}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function SidebarFooter() {
  const { user, logout } = useStore();
  const navigate = useNavigate();
  return (
    <div className="border-t border-sidebar-border p-3">
      <div className="mb-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-2 rounded-md bg-sidebar-accent/50 px-2.5 py-2">
        <span className="grid size-8 place-items-center rounded-full bg-sidebar-primary/20 text-xs font-semibold text-sidebar-foreground">
          {user?.name.slice(0, 1) ?? "U"}
        </span>
        <span className="min-w-0">
          <span className="block truncate text-xs font-medium text-sidebar-foreground">{user?.name}</span>
          <span className="block truncate text-[11px] text-sidebar-foreground/60">
            {user ? ROLE_LABELS[user.role] : ""}
          </span>
        </span>
      </div>
      <div className="grid grid-cols-3 gap-1">
        <Link
          to="/profile"
          className="flex flex-col items-center gap-1 rounded-md px-1 py-1.5 text-[11px] text-sidebar-foreground/70 hover:bg-sidebar-accent/60"
        >
          <UserIcon className="size-3.5" aria-hidden /> Profile
        </Link>
        <Link
          to="/settings"
          className="flex flex-col items-center gap-1 rounded-md px-1 py-1.5 text-[11px] text-sidebar-foreground/70 hover:bg-sidebar-accent/60"
        >
          <Settings className="size-3.5" aria-hidden /> Settings
        </Link>
        <button
          type="button"
          onClick={() => {
            logout();
            navigate({ to: "/login" });
          }}
          className="flex flex-col items-center gap-1 rounded-md px-1 py-1.5 text-[11px] text-sidebar-foreground/70 hover:bg-sidebar-accent/60"
        >
          <LogOut className="size-3.5" aria-hidden /> Logout
        </button>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { user, notifications, city, setCity, logout } = useStore();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const unread = notifications.filter((n) => !n.read).length;
  const title = PAGE_TITLES[pathname] ?? (pathname.startsWith("/incidents/") ? "Incident Detail" : "PoliSync AI");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-dvh w-full bg-background">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col bg-sidebar lg:flex">
        <div className="border-b border-sidebar-border px-4 py-4">
          <Logo />
        </div>
        <NavList />
        <SidebarFooter />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 border-b border-border bg-surface/95 backdrop-blur">
          <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 px-3 py-2.5 sm:px-4">
            <div className="flex min-w-0 items-center gap-2">
              <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open navigation">
                    <Menu className="size-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-72 bg-sidebar p-0 text-sidebar-foreground">
                  <SheetTitle className="sr-only">Navigation</SheetTitle>
                  <div className="flex h-full flex-col">
                    <div className="border-b border-sidebar-border px-4 py-4">
                      <Logo />
                    </div>
                    <NavList onNavigate={() => setMobileOpen(false)} />
                    <SidebarFooter />
                  </div>
                </SheetContent>
              </Sheet>
              <h1 className="truncate text-sm font-semibold text-foreground sm:text-base">{title}</h1>
            </div>

            <div className="hidden justify-center md:flex">
              <button
                type="button"
                onClick={() => setSearchOpen(true)}
                className="flex w-full max-w-md items-center gap-2 rounded-md border border-input bg-background px-3 py-1.5 text-xs text-muted-foreground transition-colors hover:border-ring"
              >
                <Search className="size-3.5" aria-hidden />
                <span className="flex-1 text-left">Search incidents, hospitals, officers…</span>
                <kbd className="rounded border border-border px-1 font-mono text-[10px]">⌘K</kbd>
              </button>
            </div>

            <div className="flex items-center gap-1.5">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Search"
                onClick={() => setSearchOpen(true)}
              >
                <Search className="size-4.5" />
              </Button>
              <Select value={city} onValueChange={setCity}>
                <SelectTrigger className="hidden h-8 w-[130px] text-xs sm:flex" aria-label="Select city">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CITIES.map((c) => (
                    <SelectItem key={c} value={c} className="text-xs">
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <span className="hidden items-center gap-1.5 rounded-md border border-success/30 bg-success/10 px-2 py-1 text-[11px] font-medium text-success xl:flex">
                <span className="pulse-dot size-1.5 rounded-full bg-success" aria-hidden />
                System Operational
              </span>
              <Link
                to="/notifications"
                className="relative grid size-9 place-items-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
                aria-label={`Notifications, ${unread} unread`}
              >
                <Bell className="size-4.5" aria-hidden />
                {unread > 0 && (
                  <span className="absolute right-1 top-1 grid min-w-4 place-items-center rounded-full bg-critical px-1 text-[10px] font-semibold text-critical-foreground">
                    {unread}
                  </span>
                )}
              </Link>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="h-9 gap-2 px-2" aria-label="User menu">
                    <span className="grid size-6 place-items-center rounded-full bg-primary/10 text-[11px] font-semibold text-primary">
                      {user?.name.slice(0, 1) ?? "U"}
                    </span>
                    <span className="hidden text-xs font-medium sm:block">{user?.name.split(" ")[0]}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuLabel>
                    <p className="text-xs font-medium">{user?.name}</p>
                    <p className="text-[11px] font-normal text-muted-foreground">
                      {user ? ROLE_LABELS[user.role] : ""} · {user?.department}
                    </p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onSelect={() => navigate({ to: "/profile" })}>
                    <UserIcon className="size-4" /> Profile
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={() => navigate({ to: "/settings" })}>
                    <Settings className="size-4" /> Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => {
                      logout();
                      navigate({ to: "/login" });
                    }}
                  >
                    <LogOut className="size-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
          <div className="flex items-center gap-1 border-t border-border px-4 py-1 text-[11px] text-muted-foreground sm:hidden">
            <span className="pulse-dot size-1.5 rounded-full bg-success" aria-hidden />
            System Operational
            <ChevronRight className="size-3" aria-hidden />
            <span>{city} · Demo dataset</span>
          </div>
        </header>

        <main className="min-w-0 flex-1 px-3 py-4 sm:px-4 sm:py-6 lg:px-6">{children}</main>
      </div>

      <GlobalSearch open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
