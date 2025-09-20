import { useEffect, useMemo, useRef, useState } from "react";
import { rtdb } from "@/lib/firebase";
import { onValue, push, ref, serverTimestamp, set } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X } from "lucide-react";

export interface ChatWindowProps {
  meUid: string;
  meName?: string;
  peerUid: string;
  peerName?: string;
  open: boolean;
  onClose: () => void;
}

interface Msg {
  id: string;
  sender: string;
  text: string;
  createdAt?: number;
}

function chatIdFor(a: string, b: string) {
  return [a, b].sort().join("__");
}

export default function ChatWindow({ meUid, peerUid, peerName, open, onClose }: ChatWindowProps) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const chatId = useMemo(() => chatIdFor(meUid, peerUid), [meUid, peerUid]);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const messagesRef = ref(rtdb, `chats/${chatId}/messages`);
    const unsub = onValue(messagesRef, (snap) => {
      const val = snap.val() || {};
      const arr: Msg[] = Object.entries(val).map(([id, v]: any) => ({ id, ...v }));
      arr.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      setMessages(arr);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 0);
    });
    return () => unsub();
  }, [chatId, open]);

  const send = async () => {
    if (!text.trim()) return;
    const now = Date.now();
    const msgRef = push(ref(rtdb, `chats/${chatId}/messages`));
    await set(msgRef, {
      sender: meUid,
      text: text.trim(),
      createdAt: now,
    });
    // Update chat index for both users
    const myIndexRef = ref(rtdb, `userChats/${meUid}/${chatId}`);
    const peerIndexRef = ref(rtdb, `userChats/${peerUid}/${chatId}`);
    await Promise.all([
      set(myIndexRef, { chatId, peerUid, peerName, lastMessage: text.trim(), lastMessageAt: now }),
      set(peerIndexRef, { chatId, peerUid: meUid, peerName: (meName || ""), lastMessage: text.trim(), lastMessageAt: now }),
    ]);
    setText("");
  };

  if (!open) return null;

  return (
    <div className="fixed right-4 bottom-4 z-40 w-80 max-w-[95vw] rounded-xl border bg-background shadow-xl">
      <div className="flex items-center justify-between border-b p-3">
        <div className="font-semibold">Chat with {peerName || "Donor"}</div>
        <button onClick={onClose} className="p-1 hover:opacity-80">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="max-h-80 overflow-y-auto p-3 space-y-2">
        {messages.map((m) => (
          <div key={m.id} className={`flex ${m.sender === meUid ? "justify-end" : "justify-start"}`}>
            <div className={`rounded-lg px-3 py-2 text-sm shadow ${m.sender === meUid ? "bg-primary text-primary-foreground" : "bg-muted"}`}>
              {m.text}
            </div>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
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
