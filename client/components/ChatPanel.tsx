import { useEffect, useMemo, useRef, useState } from "react";
import { rtdb } from "@/lib/firebase";
import { onValue, push, ref, set } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";

export interface ChatPanelProps {
  meUid: string;
  meName?: string;
  peerUid: string;
  peerName?: string;
}

interface Msg { id: string; sender: string; text: string; createdAt?: number }
function chatIdFor(a: string, b: string) { return [a, b].sort().join("__"); }

const mockSeed: Msg[] = [
  { id: "m1", sender: "peer", text: "Hi! I can donate A+ this week.", createdAt: Date.now() - 1000 * 60 * 60 },
  { id: "m2", sender: "me", text: "Great! Can we meet at City Hospital?", createdAt: Date.now() - 1000 * 55 * 60 },
  { id: "m3", sender: "peer", text: "Yes, tomorrow 11 AM works.", createdAt: Date.now() - 1000 * 50 * 60 },
];

export default function ChatPanel({ meUid, meName, peerUid, peerName }: ChatPanelProps) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const chatId = useMemo(() => chatIdFor(meUid, peerUid), [meUid, peerUid]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rtdb) {
      // Mock mode with incremental updates
      setMessages(mockSeed.map((m) => ({ ...m, sender: m.sender === "peer" ? peerUid : meUid })));
      const t = setTimeout(() => {
        setMessages((arr) => [...arr, { id: "m4", sender: peerUid, text: "Please bring ID.", createdAt: Date.now() }]);
      }, 2000);
      return () => clearTimeout(t);
    }
    const messagesRef = ref(rtdb, `chats/${chatId}/messages`);
    const unsub = onValue(messagesRef, (snap) => {
      const val = snap.val() || {};
      const arr: Msg[] = Object.entries(val).map(([id, v]: any) => ({ id, ...(v as any) }));
      arr.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      setMessages(arr);
      setTimeout(() => endRef.current?.scrollIntoView({ behavior: "smooth" }), 0);
    });
    return () => unsub();
  }, [chatId, meUid, peerUid]);

  const send = async () => {
    const content = text.trim();
    if (!content) return;
    const now = Date.now();
    if (!rtdb) {
      setMessages((arr) => [...arr, { id: String(now), sender: meUid, text: content, createdAt: now }]);
      setText("");
      return;
    }
    const msgRef = push(ref(rtdb, `chats/${chatId}/messages`));
    await set(msgRef, { sender: meUid, text: content, createdAt: now });
    setText("");
  };

  return (
    <div className="flex h-[70vh] min-h-[460px] flex-col rounded-xl border bg-card">
      <div className="flex items-center justify-between border-b p-3">
        <div>
          <div className="font-semibold leading-tight">{peerName || "Conversation"}</div>
          <div className="text-xs text-muted-foreground">Chat is private between you and the recipient/donor.</div>
        </div>
      </div>
      <ScrollArea className="flex-1 p-3">
        <div className="space-y-2">
          {messages.map((m) => {
            const mine = m.sender === meUid;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[75%] rounded-lg px-3 py-2 text-sm shadow ${mine ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
                  {m.text}
                </div>
              </div>
            );
          })}
          <div ref={endRef} />
        </div>
      </ScrollArea>
      <div className="flex gap-2 p-3 border-t">
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message"
          onKeyDown={(e) => e.key === "Enter" && send()}
        />
        <Button onClick={send}>Send</Button>
      </div>
    </div>
  );
}
