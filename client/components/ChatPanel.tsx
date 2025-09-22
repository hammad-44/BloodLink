// Enhanced ChatPanel.tsx
import { useEffect, useMemo, useRef, useState } from "react";
import { rtdb, db } from "@/lib/firebase";
import { onValue, push, ref, set, update, remove } from "firebase/database";
import { doc, updateDoc, setDoc, increment } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Phone, Video, MoreVertical, Trash2, Eye, EyeOff } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export interface ChatPanelProps {
  meUid: string;
  meName?: string;
  peerUid: string;
  peerName?: string;
}

interface Msg {
  id: string;
  sender: string;
  text: string;
  createdAt?: number;
  readBy?: Record<string, number>;
  deleted?: boolean;
  deletedBy?: string[];
}

function chatIdFor(a: string, b: string) { return [a, b].sort().join("__"); }

const mockSeed: Msg[] = [
  {
    id: "m1",
    sender: "peer",
    text: "Hi! I can donate A+ this week.",
    createdAt: Date.now() - 1000 * 60 * 60,
    readBy: {}
  },
  {
    id: "m2",
    sender: "me",
    text: "Great! Can we meet at City Hospital?",
    createdAt: Date.now() - 1000 * 55 * 60,
    readBy: {}
  },
  {
    id: "m3",
    sender: "peer",
    text: "Yes, tomorrow 11 AM works.",
    createdAt: Date.now() - 1000 * 50 * 60,
    readBy: {}
  },
];

export default function ChatPanel({ meUid, meName, peerUid, peerName }: ChatPanelProps) {
  const [messages, setMessages] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [peerOnline, setPeerOnline] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<string | null>(null);
  const chatId = useMemo(() => chatIdFor(meUid, peerUid), [meUid, peerUid]);
  const endRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  // Initialize chat and setup listeners
  useEffect(() => {
    if (!rtdb) {
      // Mock mode with incremental updates
      setMessages(mockSeed.map((m) => ({
        ...m,
        sender: m.sender === "peer" ? peerUid : meUid,
        readBy: { [meUid]: Date.now() }
      })));
      const t = setTimeout(() => {
        setIsTyping(true);
        setTimeout(() => {
          setIsTyping(false);
          setMessages((arr) => [...arr, {
            id: "m4",
            sender: peerUid,
            text: "Please bring ID.",
            createdAt: Date.now(),
            readBy: {}
          }]);
        }, 1500);
      }, 2000);
      return () => clearTimeout(t);
    }

    // Setup chat structure
    const chatRef = ref(rtdb, `chats/${chatId}`);
    const participantsRef = ref(rtdb, `chats/${chatId}/participants`);

    // Initialize chat if it doesn't exist
    update(participantsRef, {
      [meUid]: true,
      [peerUid]: true
    });

    // Listen to messages
    const messagesRef = ref(rtdb, `chats/${chatId}/messages`);
    const messagesUnsub = onValue(messagesRef, (snap) => {
      const val = snap.val() || {};
      const arr: Msg[] = Object.entries(val)
        .filter(([, v]: any) => !v.deleted && (!v.deletedBy || !v.deletedBy.includes(meUid)))
        .map(([id, v]: any) => ({ id, ...(v as any) }));

      arr.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));

      // FIXED: Only scroll for new messages from others, not your own
      const wasAtBottom = (() => {
        const container = endRef.current?.parentElement?.parentElement;
        if (!container) return true;
        const { scrollTop, scrollHeight, clientHeight } = container;
        return scrollHeight - scrollTop - clientHeight < 50;
      })();

      const isNewPeerMessage = arr.length > messages.length &&
        arr[arr.length - 1]?.sender !== meUid;

      setMessages(arr);
      markMessagesAsRead(arr);
      if (wasAtBottom || isNewPeerMessage) {
        setTimeout(() => {
          // Find the actual scrollable container within ScrollArea
          let scrollContainer = endRef.current?.parentElement;

          // Look for the scrollable element (usually has overflow styles)
          while (scrollContainer && scrollContainer !== document.body) {
            const computedStyle = window.getComputedStyle(scrollContainer);
            if (computedStyle.overflowY === 'auto' ||
              computedStyle.overflowY === 'scroll' ||
              scrollContainer.classList.contains('scroll-area') ||
              scrollContainer.hasAttribute('data-radix-scroll-area-viewport')) {
              break;
            }
            scrollContainer = scrollContainer.parentElement;
          }

          if (scrollContainer) {
            scrollContainer.scrollTo({
              top: scrollContainer.scrollHeight,
              behavior: 'smooth'
            });
          }
        }, 50);
      }

    });

    // Listen to peer's online status
    const peerPresenceRef = ref(rtdb, `userPresence/${peerUid}/online`);
    const presenceUnsub = onValue(peerPresenceRef, (snap) => {
      setPeerOnline(snap.val() === true);
    });

    // Listen to peer's typing status
    const peerTypingRef = ref(rtdb, `userPresence/${peerUid}/typing/${chatId}`);
    const typingUnsub = onValue(peerTypingRef, (snap) => {
      const timestamp = snap.val();
      if (timestamp && Date.now() - timestamp < 3000) {
        setIsTyping(true);
        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => setIsTyping(false), 3000);
      } else {
        setIsTyping(false);
      }
    });

    // Set user as online
    const myPresenceRef = ref(rtdb, `userPresence/${meUid}`);
    set(myPresenceRef, {
      online: true,
      lastSeen: Date.now()
    });

    // Set offline on disconnect
    const offlineRef = ref(rtdb, `userPresence/${meUid}/online`);
    set(offlineRef, false);

    return () => {
      messagesUnsub();
      presenceUnsub();
      typingUnsub();
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      // Set offline when component unmounts
      set(ref(rtdb, `userPresence/${meUid}/online`), false);
    };
  }, [chatId, meUid, peerUid]);

  // Mark messages as read
  const markMessagesAsRead = async (msgs: Msg[]) => {
    if (!rtdb || !db) return;

    const unreadMessages = msgs.filter(m =>
      m.sender !== meUid && (!m.readBy || !m.readBy[meUid])
    );

    if (unreadMessages.length === 0) return;

    // Update read status in Realtime DB
    const updates: Record<string, any> = {};
    unreadMessages.forEach(msg => {
      updates[`chats/${chatId}/messages/${msg.id}/readBy/${meUid}`] = Date.now();
    });

    await update(ref(rtdb), updates);

    // Update unread count in Firestore
    try {
      await updateDoc(doc(db, `userChats`, `${meUid}_${chatId}`), {
        unreadCount: 0,
        lastSeen: Date.now()
      });
    } catch (error) {
      console.log("User chat doc doesn't exist yet");
    }
  };

  // Send message
  const send = async () => {
    const content = text.trim();
    if (!content) return;

    const now = Date.now();

    if (!rtdb) {
      setMessages((arr) => [...arr, {
        id: String(now),
        sender: meUid,
        text: content,
        createdAt: now,
        readBy: { [meUid]: now }
      }]);
      setText("");
      return;
    }

    try {
      // Send message to Realtime DB
      const msgRef = push(ref(rtdb, `chats/${chatId}/messages`));
      await set(msgRef, {
        sender: meUid,
        text: content,
        createdAt: now,
        readBy: { [meUid]: now }
      });

      // Update chat indexes in Firestore for both users
      if (db) {
        const chatData = {
          userId: meUid,
          chatId,
          peerUid,
          peerName: peerName || "Unknown",
          lastMessage: content,
          lastMessageAt: now,
          lastSeen: now
        };

        const peerChatData = {
          userId: peerUid,
          chatId,
          peerUid: meUid,
          peerName: meName || "Unknown",
          lastMessage: content,
          lastMessageAt: now,
          unreadCount: increment(1)
        };

        await Promise.all([
          setDoc(doc(db, `userChats`, `${meUid}_${chatId}`), chatData, { merge: true }),
          setDoc(doc(db, `userChats`, `${peerUid}_${chatId}`), peerChatData, { merge: true })
        ]);
      }

      setText("");
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  // Handle typing indicator
  const handleTyping = (value: string) => {
    setText(value);

    if (rtdb && value.trim()) {
      set(ref(rtdb, `userPresence/${meUid}/typing/${chatId}`), Date.now());

      // Clear typing indicator after 3 seconds of no typing
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      typingTimeoutRef.current = setTimeout(() => {
        remove(ref(rtdb, `userPresence/${meUid}/typing/${chatId}`));
      }, 3000);
    }
  };

  const deleteMessage = async (messageId: string, deleteForEveryone: boolean = false) => {
    if (!rtdb) return;

    try {
      const msgRef = ref(rtdb, `chats/${chatId}/messages/${messageId}`);

      if (deleteForEveryone) {
        // Hard delete immediately
        await set(msgRef, null);
      } else {
        // Check if both users have now deleted this message
        const snapshot = await new Promise<any>((resolve) => {
          onValue(msgRef, resolve, { onlyOnce: true });
        });

        const currentData = snapshot.val() || {};
        const deletedBy = currentData.deletedBy || [];
        const newDeletedBy = [...deletedBy, meUid];

        if (newDeletedBy.includes(peerUid) && newDeletedBy.includes(meUid)) {
          // Both users deleted - hard delete
          await set(msgRef, null);
        } else {
          // Soft delete
          await update(msgRef, {
            deletedBy: newDeletedBy
          });
        }
      }

      setSelectedMessage(null);
    } catch (error) {
      console.error("Error deleting message:", error);
    }
  };
  const clearChatHistory = async () => {
    if (!rtdb || !confirm("Are you sure you want to clear chat history? This cannot be undone.")) return;

    try {
      const messagesRef = ref(rtdb, `chats/${chatId}/messages`);
      const snapshot = await new Promise<any>((resolve) => {
        onValue(messagesRef, resolve, { onlyOnce: true });
      });

      const allMessages = snapshot.val() || {};
      const updates: Record<string, any> = {};

      Object.keys(allMessages).forEach(msgId => {
        const msg = allMessages[msgId];
        const deletedBy = msg.deletedBy || [];

        if (!deletedBy.includes(meUid)) {
          updates[`chats/${chatId}/messages/${msgId}/deletedBy`] = [...deletedBy, meUid];
        }
      });

      if (Object.keys(updates).length > 0) {
        await update(ref(rtdb), updates);
      }

      // Update Firestore to clear last message
      if (db) {
        await updateDoc(doc(db, `userChats`, `${meUid}_${chatId}`), {
          lastMessage: "",
          lastMessageAt: Date.now()
        });
      }
    } catch (error) {
      console.error("Error clearing chat history:", error);
    }
  };
  const formatTime = (timestamp?: number) => {
    if (!timestamp) return '';
    return new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const isMessageRead = (msg: Msg) => {
    return msg.readBy && msg.readBy[peerUid] && msg.sender === meUid;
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
              <div className={`w-2 h-2 rounded-full mr-1 ${peerOnline ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}></div>
              {peerOnline ? 'Online now' : 'Offline'}
            </div>
          </div>
        </div>
        <div className="flex items-center space-x-2">

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="sm" className="hover:bg-white/80 transition-colors">
                <MoreVertical className="h-4 w-4 text-gray-600" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={clearChatHistory} className="text-red-600">
                <Trash2 className="h-4 w-4 mr-2" />
                Clear Chat History
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Enhanced Messages Area */}
      <ScrollArea className="flex-1 p-4 bg-gradient-to-b from-gray-50/30 to-white">
        <div className="space-y-4">
          {messages.map((m, index) => {
            const mine = m.sender === meUid;
            const showTime = index === 0 || (messages[index - 1]?.createdAt && m.createdAt &&
              m.createdAt - messages[index - 1].createdAt > 300000); // 5 minutes

            return (
              <div key={m.id}>
                {showTime && (
                  <div className="text-center text-xs text-gray-400 mb-2">
                    {formatTime(m.createdAt)}
                  </div>
                )}
                <div className={`flex ${mine ? "justify-end" : "justify-start"} group`}>
                  <div
                    className={`
                      max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-sm transform transition-all duration-200 cursor-pointer
                      ${mine
                        ? "bg-gradient-to-r from-rose-500 to-red-500 text-white rounded-br-md"
                        : "bg-white border border-gray-100 text-gray-800 rounded-bl-md"
                      }
                      group-hover:shadow-md group-hover:scale-[1.02]
                      ${selectedMessage === m.id ? 'ring-2 ring-blue-500' : ''}
                    `}
                    onClick={() => setSelectedMessage(selectedMessage === m.id ? null : m.id)}
                  >
                    {m.deleted && m.text === "This message was deleted" ? (
                      <div className="italic opacity-60">{m.text}</div>
                    ) : (
                      <div>{m.text}</div>
                    )}

                    <div className="flex items-center justify-between mt-1">
                      <div className={`text-xs ${mine ? 'text-rose-100' : 'text-gray-400'}`}>
                        {formatTime(m.createdAt)}
                      </div>
                      {mine && (
                        <div className="flex items-center space-x-1">
                          {isMessageRead(m) ? (
                            <Eye className="h-3 w-3 text-rose-100" />
                          ) : (
                            <EyeOff className="h-3 w-3 text-rose-200" />
                          )}
                          <span className="text-rose-100">✓</span>
                        </div>
                      )}
                    </div>

                    {/* Message Actions */}
                    {/* Message Actions */}
                    {selectedMessage === m.id && (
                      <div className={`absolute top-full mt-1 bg-white border rounded-lg shadow-lg p-2 z-10 min-w-max ${mine ? 'right-0' : 'left-0'
                        }`}>
                        <div className="flex flex-col space-y-1">
                          {mine && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteMessage(m.id, true)}
                              className="text-red-600 hover:text-red-700 text-xs px-2 py-1 h-auto"
                            >
                              Delete for everyone
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => deleteMessage(m.id, false)}
                            className="text-gray-600 hover:text-gray-700 text-xs px-2 py-1 h-auto"
                          >
                            Delete for me
                          </Button>
                        </div>
                      </div>
                    )}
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
              onChange={(e) => handleTyping(e.target.value)}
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