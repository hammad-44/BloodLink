import { useEffect, useMemo, useRef, useState } from "react";
import { rtdb } from "@/lib/firebase";
import { onValue, push, ref, set } from "firebase/database";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Phone, Video, MoreVertical } from "lucide-react";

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
  const [isTyping, setIsTyping] = useState(false);
  const chatId = useMemo(() => chatIdFor(meUid, peerUid), [meUid, peerUid]);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!rtdb) {
      // Mock mode with incremental updates
      setMessages(mockSeed.map((m) => ({ ...m, sender: m.sender === "peer" ? peerUid : meUid })));
      const t = setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          setMessages((arr) => [...arr, { id: "m4", sender: peerUid, text: "Please bring ID.", createdAt: Date.now() }]);
        }, 1500);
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

  const formatTime = (timestamp?: number) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="flex h-[70vh] min-h-[460px] flex-col rounded-2xl border bg-card shadow-xl overflow-hidden">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between border-b bg-gradient-to-r from-rose-50 to-red-50 p-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-rose-500 to-red-500 rounded-full flex items-center justify-center">
            <span className="text-white font-bold text-sm">
              {(peerName || "U").charAt(0).toUpperCase()}
            </span>
          </div>
          <div>
            <div className="font-bold text-gray-900">{peerName || "Conversation"}</div>
            <div className="text-xs text-green-600 flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-1 animate-pulse"></div>
              Online now
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="hover:bg-white/80 transition-colors">
            <Phone className="h-4 w-4 text-gray-600" />
          </Button>
          <Button variant="ghost" size="sm" className="hover:bg-white/80 transition-colors">
            <Video className="h-4 w-4 text-gray-600" />
          </Button>
          <Button variant="ghost" size="sm" className="hover:bg-white/80 transition-colors">
            <MoreVertical className="h-4 w-4 text-gray-600" />
          </Button>
        </div>
      </div>

      {/* Enhanced Messages Area */}
      <ScrollArea className="flex-1 p-4 bg-gradient-to-b from-gray-50/30 to-white">
        <div className="space-y-4">
          {messages.map((m, index) => {
            const mine = m.sender === meUid;
            const showTime = index === 0 || (messages[index-1]?.createdAt && m.createdAt && 
              m.createdAt - messages[index-1].createdAt > 300000); // 5 minutes
            
            return (
              <div key={m.id}>
                {showTime && (
                  <div className="text-center text-xs text-gray-400 mb-2">
                    {formatTime(m.createdAt)}
                  </div>
                )}
                <div className={`flex ${mine ? "justify-end" : "justify-start"} group`}>
                  <div className={`
                    max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm transform transition-all duration-200
                    ${mine 
                      ? "bg-gradient-to-r from-rose-500 to-red-500 text-white rounded-br-md" 
                      : "bg-white border border-gray-100 text-gray-800 rounded-bl-md"
                    }
                    group-hover:shadow-md group-hover:scale-[1.02]
                  `}>
                    <div>{m.text}</div>
                    <div className={`text-xs mt-1 ${mine ? 'text-rose-100' : 'text-gray-400'}`}>
                      {formatTime(m.createdAt)}
                      {mine && <span className="ml-1">✓</span>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
          
          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                <div className="flex items-center space-x-1">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce delay-200"></div>
                  </div>
                  <span className="text-xs text-gray-400 ml-2">typing...</span>
                </div>
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>
      </ScrollArea>

      {/* Enhanced Input Area */}
      <div className="border-t bg-white p-4">
        <div className="flex gap-3 items-end">
          <div className="flex-1">
            <Input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Type your message..."
              className="rounded-full border-2 border-gray-200 focus:border-rose-300 transition-colors px-4 py-2"
              onKeyDown={(e) => e.key === "Enter" && send()}
            />
          </div>
          <Button 
            onClick={send}
            disabled={!text.trim()}
            className="rounded-full w-12 h-12 bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <div className="text-xs text-gray-400 mt-2 px-2">
          💬 Chat is private and secure between you and the donor/recipient
        </div>
      </div>
    </div>
  );
}