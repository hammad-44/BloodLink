// Enhanced Chat.tsx
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { rtdb, db } from "@/lib/firebase";
import { onValue, ref } from "firebase/database";
import { doc, getDoc } from "firebase/firestore";
import ChatPanel from "@/components/ChatPanel";
import { MessageCircle, Users, Search } from "lucide-react";

interface ChatIndex { chatId: string; peerUid: string; peerName?: string; lastMessage?: string; lastMessageAt?: number }

export default function ChatPage() {
  const { user, profile } = useAuth();
  const [chats, setChats] = useState<ChatIndex[]>([]);
  const [peer, setPeer] = useState<{ uid: string; name?: string } | null>(null);
  const [roles, setRoles] = useState<Record<string, string>>({});
  const [searchQuery, setSearchQuery] = useState("");
  const mockPeers = useMemo(() => ([
    { uid: "u1", name: "Ali (A+, Lahore)" }, 
    { uid: "u3", name: "Usman (O-, Lahore)" }
  ]), []);

  useEffect(() => {
    if (!user) return;
    if (!rtdb) {
      const arr: ChatIndex[] = [
        { 
          chatId: `mock__${mockPeers[0].uid}`, 
          peerUid: mockPeers[0].uid, 
          peerName: mockPeers[0].name, 
          lastMessage: "Hi! I can donate this week.", 
          lastMessageAt: Date.now() - 1000 * 60 
        }
      ];
      setChats(arr);
      return;
    }
    const idxRef = ref(rtdb, `userChats/${user.uid}`);
    const unsub = onValue(idxRef, (snap) => {
      const val = snap.val() || {};
      const arr: ChatIndex[] = Object.values(val);
      arr.sort((a, b) => (b.lastMessageAt || 0) - (a.lastMessageAt || 0));
      setChats(arr);
    });
    return () => unsub();
  }, [user?.uid, rtdb]);

  useEffect(() => {
    const loadRoles = async () => {
      if (!db) return;
      const map: Record<string, string> = {};
      await Promise.all(
        chats.map(async (c) => {
          if (map[c.peerUid]) return;
          const s = await getDoc(doc(db, "users", c.peerUid));
          map[c.peerUid] = (s.data() as any)?.role;
        }),
      );
      setRoles(map);
    };
    if (chats.length) void loadRoles();
  }, [chats]);

  if (!user) {
    return (
      <div className="container py-12">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center mx-auto">
            <MessageCircle className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Sign in to Chat</h2>
            <p className="text-gray-600">Please login to access your messages and connect with donors.</p>
          </div>
        </div>
      </div>
    );
  }

  const canOpen = (peerUid: string) => {
    const peerRole = roles[peerUid];
    if (!profile?.role || !peerRole) return true;
    return profile.role !== peerRole;
  };

  const filteredChats = chats.filter(chat => 
    chat.peerName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    chat.lastMessage?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container py-10 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center">
            <MessageCircle className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Messages
            </h1>
            <p className="text-gray-600">Chat with donors and recipients in real time</p>
          </div>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <Users className="h-4 w-4" />
          <span>{chats.length} conversations</span>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Chat List */}
        <div className="md:col-span-1 space-y-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input 
              className="w-full pl-10 pr-4 py-2 border-2 border-gray-200 rounded-lg focus:border-blue-300 transition-colors" 
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Chat List */}
          <div className="space-y-2 max-h-96 overflow-y-auto">
            {filteredChats.map((c) => (
              <button 
                key={c.chatId} 
                className={`w-full rounded-xl border p-4 text-left hover:bg-blue-50 transition-all disabled:opacity-50 ${
                  peer?.uid === c.peerUid ? 'bg-blue-50 border-blue-200' : 'bg-white hover:shadow-md'
                }`}
                disabled={!canOpen(c.peerUid)} 
                onClick={() => setPeer({ uid: c.peerUid, name: c.peerName })}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold text-sm">
                      {(c.peerName || c.peerUid).charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="font-semibold text-gray-900 truncate">{c.peerName || c.peerUid}</div>
                    <div className="text-xs text-gray-500 truncate">{c.lastMessage || "(no messages)"}</div>
                    {c.lastMessageAt && (
                      <div className="text-xs text-gray-400 mt-1">
                        {new Date(c.lastMessageAt).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}
                      </div>
                    )}
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Empty State / Mock Peers */}
          {chats.length === 0 && (
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border p-6 text-center">
              <MessageCircle className="h-8 w-8 text-gray-400 mx-auto mb-3" />
              <div className="text-sm text-gray-600 mb-4">
                No conversations yet. Start a chat from Donors page or try these preview chats:
              </div>
              <div className="space-y-2">
                {mockPeers.map((m) => (
                  <button 
                    key={m.uid} 
                    className="w-full rounded-lg border bg-white p-3 text-left hover:bg-gray-50 transition-colors" 
                    onClick={() => setPeer({ uid: m.uid, name: m.name })}
                  >
                    <div className="flex items-center space-x-2">
                      <div className="w-6 h-6 bg-gradient-to-r from-red-500 to-pink-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{m.name.charAt(0)}</span>
                      </div>
                      <span className="text-sm font-medium">{m.name}</span>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Chat Panel */}
        <div className="md:col-span-2">
          {!peer ? (
            <div className="h-96 bg-gradient-to-br from-gray-50 to-blue-50 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center">
              <div className="text-center space-y-4">
                <MessageCircle className="h-16 w-16 text-gray-400 mx-auto" />
                <div className="text-lg font-semibold text-gray-700">Select a conversation</div>
                <div className="text-sm text-gray-500">Choose a chat from the list to start messaging</div>
              </div>
            </div>
          ) : (
            <ChatPanel 
              meUid={user.uid} 
              meName={profile?.name} 
              peerUid={peer.uid} 
              peerName={peer.name} 
            />
          )}
        </div>
      </div>
    </div>
  );
}
