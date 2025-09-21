import { useEffect, useMemo, useRef, useState } from "react";
import { rtdb } from "@/lib/firebase";
import { onValue, push, ref, serverTimestamp, set } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { X, Send, Minimize2 } from "lucide-react";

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

export default function ChatWindow({ meUid, meName, peerUid, peerName, open, onClose }: ChatWindowProps) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [minimized, setMinimized] = useState(false);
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
    <div className={`fixed right-4 bottom-4 z-50 w-80 max-w-[95vw] rounded-2xl border bg-white shadow-2xl transition-all duration-300 transform ${
      minimized ? 'h-16' : 'h-96'
    }`}>
      {/* Enhanced Header */}
      <div className="flex items-center justify-between border-b bg-gradient-to-r from-rose-50 to-red-50 p-3 rounded-t-2xl">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-gradient-to-r from-rose-500 to-red-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-xs">
              {(peerName || "D").charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="font-semibold text-sm text-gray-900">
              {peerName || "Donor"}
            </div>
            <div className="text-xs text-green-600 flex items-center">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full mr-1"></div>
              Online
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <button 
            onClick={() => setMinimized(!minimized)}
            className="p-1.5 hover:bg-white/80 rounded-lg transition-colors"
          >
            <Minimize2 className="h-3 w-3 text-gray-600" />
          </button>
          <button 
            onClick={onClose} 
            className="p-1.5 hover:bg-white/80 rounded-lg transition-colors"
          >
            <X className="h-3 w-3 text-gray-600" />
          </button>
        </div>
      </div>

      {/* Messages Area */}
      {!minimized && (
        <>
          <div className="h-72 overflow-y-auto p-3 space-y-3 bg-gradient-to-b from-gray-50/30 to-white">
            {messages.length === 0 && (
              <div className="text-center text-gray-400 text-sm mt-8">
                <div className="text-2xl mb-2">💬</div>
                <div>Start your conversation</div>
                <div className="text-xs mt-1">Messages are private and secure</div>
              </div>
            )}
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === meUid ? "justify-end" : "justify-start"}`}>
                <div className={`
                  rounded-2xl px-3 py-2 text-sm shadow-sm max-w-[80%] transition-all duration-200 transform hover:scale-[1.02]
                  ${m.sender === meUid 
                    ? "bg-gradient-to-r from-rose-500 to-red-500 text-white rounded-br-md" 
                    : "bg-white border border-gray-100 text-gray-800 rounded-bl-md"
                  }
                `}>
                  <div>{m.text}</div>
                  <div className={`text-xs mt-1 ${m.sender === meUid ? 'text-rose-100' : 'text-gray-400'}`}>
                    {m.createdAt && new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              </div>
            ))}
            <div ref={bottomRef} />
          </div>

          {/* Enhanced Input Area */}
          <div className="border-t p-3 bg-white rounded-b-2xl">
            <div className="flex gap-2 items-center">
              <Input
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type a message..."
                className="rounded-full border-2 border-gray-200 focus:border-rose-300 transition-colors text-sm"
                onKeyDown={(e) => e.key === "Enter" && send()}
              />
              <Button 
                onClick={send}
                disabled={!text.trim()}
                size="sm"
                className="rounded-full w-8 h-8 bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
              >
                <Send className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}