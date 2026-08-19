import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Bot, MapPin, Paperclip, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PageHeader } from "@/components/shared/ui-kit";
import { DemoTag } from "@/components/shared/badges";
import { useStore } from "@/context/AppStore";
import { companionReply } from "@/services/aiService";
import type { ChatMessage } from "@/types";

export const Route = createFileRoute("/_app/ai-companion")({
  head: () => ({
    meta: [
      { title: "AI Companion — PoliSync AI" },
      { name: "description", content: "Conversational city assistant that classifies issues, finds hospitals and tracks complaints." },
      { property: "og:title", content: "AI Companion — PoliSync AI" },
      { property: "og:description", content: "Conversational city assistant that classifies issues, finds hospitals and tracks complaints." },
    ],
  }),
  component: CompanionPage,
});

const PROMPTS = [
  "Report an accident",
  "Find the nearest hospital",
  "Show traffic near me",
  "Is there flooding nearby?",
  "When will my complaint be resolved?",
  "Find the nearest police station",
  "Show waste collection schedule",
];

function CompanionPage() {
  const { chat, appendChat, resetChat, setDraft } = useStore();
  const navigate = useNavigate();
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chat.length, typing]);

  const send = (text: string) => {
    if (!text.trim()) return;
    const userMsg: ChatMessage = { id: `M-${Date.now()}`, author: "user", text: text.trim(), at: new Date().toISOString() };
    appendChat(userMsg);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      const reply = companionReply(text);
      const msg: ChatMessage = {
        id: `M-${Date.now() + 1}`,
        author: "ai",
        text: reply.text,
        at: new Date().toISOString(),
        ...(reply.actions ? { actions: reply.actions } : {}),
        ...(reply.draft ? { draft: reply.draft } : {}),
      };
      appendChat(msg);
      setTyping(false);
    }, 900);
  };

  const runAction = (kind: string, draft?: ChatMessage["draft"]) => {
    if (kind === "report") {
      if (draft) setDraft(draft);
      navigate({ to: "/report-incident" });
    } else if (kind === "map") navigate({ to: "/gis" });
    else if (kind === "hospital") navigate({ to: "/hospitals" });
    else if (kind === "traffic") navigate({ to: "/traffic" });
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="PoliSync AI Companion"
        subtitle="Your intelligent city assistant"
        actions={<><DemoTag label="PROTOTYPE AI — RULE BASED" /><Button size="sm" variant="outline" onClick={resetChat}>New chat</Button></>}
      />

      <div className="panel flex h-[calc(100dvh-16rem)] min-h-[26rem] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {chat.map((m) => (
            <div key={m.id} className={m.author === "user" ? "flex justify-end" : "flex gap-3"}>
              {m.author === "ai" && (
                <span className="grid size-8 shrink-0 place-items-center rounded-md bg-primary/10 text-primary"><Bot className="size-4" aria-hidden /></span>
              )}
              <div className={m.author === "user" ? "max-w-[85%] rounded-lg bg-primary px-3 py-2 text-sm text-primary-foreground" : "max-w-[85%] space-y-2"}>
                <p className="whitespace-pre-wrap text-sm leading-relaxed">{m.text}</p>
                <p className={m.author === "user" ? "text-[10px] text-primary-foreground/70" : "text-[10px] text-muted-foreground"}>
                  {new Date(m.at).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}
                </p>
                {m.actions?.length ? (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {m.actions.map((a) => (
                      <Button key={a.label} size="sm" variant={a.kind === "report" ? "default" : "outline"} onClick={() => runAction(a.kind, m.draft)}>
                        {a.kind === "report" ? <MapPin className="size-3.5" /> : null}
                        {a.label}
                      </Button>
                    ))}
                    {m.draft ? (
                      <>
                        <Button size="sm" variant="outline" onClick={() => runAction("report", m.draft)}>Use Current Location</Button>
                        <Button size="sm" variant="outline" onClick={() => runAction("report", m.draft)}><Paperclip className="size-3.5" />Add Photo</Button>
                      </>
                    ) : null}
                  </div>
                ) : null}
              </div>
              {m.author === "user" && (
                <span className="ml-2 grid size-8 shrink-0 place-items-center rounded-md bg-muted text-muted-foreground"><User className="size-4" aria-hidden /></span>
              )}
            </div>
          ))}
          {typing ? (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="grid size-8 place-items-center rounded-md bg-primary/10 text-primary"><Bot className="size-4" aria-hidden /></span>
              PoliSync AI is analysing…
            </div>
          ) : null}
          <div ref={endRef} />
        </div>

        <div className="border-t border-border p-3">
          <div className="mb-2 flex flex-wrap gap-1.5">
            {PROMPTS.map((p) => (
              <button key={p} type="button" onClick={() => send(p)} className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:border-ring hover:text-foreground">
                {p}
              </button>
            ))}
          </div>
          <form
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-2"
            onSubmit={(e) => { e.preventDefault(); send(input); }}
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); } }}
              rows={2}
              aria-label="Message the AI companion"
              placeholder="Describe an issue, e.g. There is a large pothole near Gandhipuram."
              className="resize-none"
            />
            <Button type="submit" size="icon" className="size-10 self-end" aria-label="Send message"><Send className="size-4" /></Button>
          </form>
        </div>
      </div>
    </div>
  );
}
