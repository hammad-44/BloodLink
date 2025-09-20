import { useEffect, useMemo, useRef, useState } from "react";
import { X, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface Msg { id: string; role: "user" | "bot"; text: string; t: number }

const quickReplies = [
  "How to find donors?",
  "Am I eligible to donate?",
  "How to start a chat?",
  "Is my data private?",
];

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;

async function geminiReply(prompt: string): Promise<string> {
  if (!GEMINI_API_KEY) return botReply(prompt);
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash-latest:generateContent?key=${GEMINI_API_KEY}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text || botReply(prompt);
  } catch {
    return botReply(prompt);
  }
}

function botReply(input: string): string {
  const q = input.toLowerCase();
  if (q.includes("donor") || q.includes("find")) return "Use the Search Donors section: pick a blood group and city. You can also open the Donors page for a full view or tap Request Blood to guide your search.";
  if (q.includes("eligible") || q.includes("donate")) return "Most healthy adults 18–65 can donate every 90 days. If you feel unwell or recently donated, please wait until fully recovered.";
  if (q.includes("chat") || q.includes("message")) return "Open a donor card and click Chat Now. Messages update in real time. Be respectful and share details like location and timing.";
  if (q.includes("private") || q.includes("data") || q.includes("privacy")) return "We store minimal profile info (name, role, blood group, city, phone, availability). Chats are between donor and recipient only.";
  if (q.includes("map") || q.includes("location")) return "Add your approximate latitude and longitude in your profile to appear on the 3D map. This helps recipients find nearby donors.";
  return "I can help with donors, requests, chat, privacy, and maps. Ask me anything or try a quick reply below.";
}

export default function Chatbot() {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [msgs, setMsgs] = useState<Msg[]>([{ id: "intro", role: "bot", text: "Hi! I'm your assistant. I can guide you to find donors, request blood and use chat & maps.", t: Date.now() }]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) setTimeout(() => listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" }), 50);
  }, [open, msgs.length]);

  const send = async (value?: string) => {
    const content = (value ?? text).trim();
    if (!content) return;
    const u: Msg = { id: crypto.randomUUID(), role: "user", text: content, t: Date.now() };
    setMsgs((m) => [...m, u]);
    setText("");
    const reply = await geminiReply(content);
    const b: Msg = { id: crypto.randomUUID(), role: "bot", text: reply, t: Date.now() };
    setMsgs((m) => [...m, b]);
  };

  return (
    <>
      <button
        aria-label="Assistant"
        className="fixed right-4 bottom-4 z-30 inline-flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-secondary-foreground shadow-lg hover:opacity-90"
        onClick={() => setOpen((o) => !o)}
      >
        <Sparkles className="h-6 w-6" />
      </button>
      {open && (
        <div className="fixed right-4 bottom-20 z-30 w-80 max-w-[95vw] rounded-xl border bg-background shadow-xl flex flex-col">
          <div className="flex items-center justify-between border-b p-3">
            <div className="font-semibold flex items-center gap-2"><Sparkles className="h-4 w-4" /> Assistant</div>
            <button onClick={() => setOpen(false)} className="p-1 hover:opacity-80">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div ref={listRef} className="p-3 space-y-2 max-h-80 overflow-y-auto">
            {msgs.map((m) => (
              <div key={m.id} className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`rounded-lg px-3 py-2 text-sm shadow ${m.role === "user" ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {m.text}
                </div>
              </div>
            ))}
          </div>
          <div className="px-3 pb-2 flex gap-2 flex-wrap">
            {quickReplies.map((q) => (
              <button key={q} className="text-xs rounded-full border px-2 py-1 hover:bg-accent" onClick={() => send(q)}>{q}</button>
            ))}
          </div>
          <div className="flex gap-2 p-3 border-t">
            <Input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask something..." onKeyDown={(e) => e.key === "Enter" && send()} />
            <Button onClick={() => send()}>Send</Button>
          </div>
        </div>
      )}
    </>
  );
}
