import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { useStore } from "@/context/AppStore";
import { AREAS, DEMO_HOSPITALS, DEMO_USERS, ROLE_DEPARTMENTS, ROLE_LABELS } from "@/data/mock";

export function GlobalSearch({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { incidents } = useStore();
  const navigate = useNavigate();

  const go = (fn: () => void) => {
    onOpenChange(false);
    fn();
  };

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput placeholder="Search incident IDs, locations, hospitals, departments, people…" />
      <CommandList>
        <CommandEmpty>No matching records in the demo dataset.</CommandEmpty>
        <CommandGroup heading="Incidents">
          {incidents.slice(0, 8).map((i) => (
            <CommandItem
              key={i.id}
              value={`${i.id} ${i.title} ${i.category} ${i.location}`}
              onSelect={() => go(() => navigate({ to: "/incidents/$id", params: { id: i.id } }))}
            >
              <span className="font-mono text-xs">{i.id}</span>
              <span className="truncate">{i.title}</span>
              <span className="ml-auto text-xs text-muted-foreground">{i.location}</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Locations">
          {AREAS.map((a) => (
            <CommandItem key={a.name} value={`location ${a.name}`} onSelect={() => go(() => navigate({ to: "/gis" }))}>
              {a.name}
              <span className="ml-auto text-xs text-muted-foreground">Open on GIS map</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Hospitals">
          {DEMO_HOSPITALS.map((h) => (
            <CommandItem key={h.id} value={`hospital ${h.name} ${h.area}`} onSelect={() => go(() => navigate({ to: "/hospitals" }))}>
              {h.name}
              <span className="ml-auto text-xs text-muted-foreground">{h.beds} beds free</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="Departments">
          {Array.from(new Set(Object.values(ROLE_DEPARTMENTS))).map((d) => (
            <CommandItem key={d} value={`department ${d}`} onSelect={() => go(() => navigate({ to: "/analytics" }))}>
              {d}
              <span className="ml-auto text-xs text-muted-foreground">Performance</span>
            </CommandItem>
          ))}
        </CommandGroup>
        <CommandGroup heading="People">
          {DEMO_USERS.map((u) => (
            <CommandItem key={u.id} value={`person ${u.name} ${u.email} ${ROLE_LABELS[u.role]}`} onSelect={() => go(() => navigate({ to: "/admin/users" }))}>
              {u.name}
              <span className="ml-auto text-xs text-muted-foreground">{ROLE_LABELS[u.role]}</span>
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
