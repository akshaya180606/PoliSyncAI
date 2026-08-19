import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useStore } from "@/context/AppStore";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const { ready, user } = useStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!ready) return;
    if (user) navigate({ to: user.role === "citizen" ? "/citizen" : "/overview", replace: true });
    else navigate({ to: "/login", replace: true });
  }, [ready, user, navigate]);

  return (
    <div className="grid min-h-dvh place-items-center bg-background">
      <p className="text-sm text-muted-foreground">Loading PoliSync AI…</p>
    </div>
  );
}
