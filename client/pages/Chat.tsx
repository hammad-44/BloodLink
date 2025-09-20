import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { rtdb, db } from "@/lib/firebase";
import { onValue, ref } from "firebase/database";
import { doc, getDoc } from "firebase/firestore";
import ChatPanel from "@/components/ChatPanel";

interface ChatIndex { chatId: string; peerUid: string; peerName?: string; lastMessage?: string; lastMessageAt?: number }

export default function ChatPage() {
  const { user, profile } = useAuth();
  const [chats, setChats] = useState<ChatIndex[]>([]);
  const [peer, setPeer] = useState<{ uid: string; name?: string } | null>(null);
  const [roles, setRoles] = useState<Record<string, string>>({});
  const mockPeers = useMemo(() => ([{ uid: "u1", name: "Ali (A+, Lahore)" }, { uid: "u3", name: "Usman (O-, Lahore)" }]), []);

  useEffect(() => {
    if (!user) return;
    if (!rtdb) {
      const arr: ChatIndex[] = [{ chatId: `mock__${mockPeers[0].uid}`, peerUid: mockPeers[0].uid, peerName: mockPeers[0].name, lastMessage: "Hi!", lastMessageAt: Date.now() - 1000 * 60 }];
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
      if (!db) return; // mock mode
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
        <div className="rounded-xl border p-8 text-center">Please login to access chat.</div>
      </div>
    );
  }

  const canOpen = (peerUid: string) => {
    const peerRole = roles[peerUid];
    if (!profile?.role || !peerRole) return true; // optimistic until fetched
    return profile.role !== peerRole;
  };

  return (
    <div className="container py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Messages</h1>
      <p className="text-sm text-muted-foreground -mt-2">Chat with donors and recipients in real time.</p>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-1 space-y-3">
          <div className="rounded-lg border p-2">
            <input className="w-full bg-transparent text-sm outline-none" placeholder="Search conversations" />
          </div>
          {chats.map((c) => (
            <button key={c.chatId} className="w-full rounded-lg border p-3 text-left hover:bg-accent disabled:opacity-50" disabled={!canOpen(c.peerUid)} onClick={() => setPeer({ uid: c.peerUid, name: c.peerName })}>
              <div className="font-semibold">{c.peerName || c.peerUid}</div>
              <div className="text-xs text-muted-foreground truncate">{c.lastMessage || "(no messages)"}</div>
            </button>
          ))}
          {chats.length === 0 && (
            <div className="rounded-lg border p-4 text-sm text-muted-foreground">
              No conversations yet. Start a chat from Donors or pick a mock preview below.
              <div className="mt-3 space-y-2">
                {mockPeers.map((m)=> (
                  <button key={m.uid} className="w-full rounded border p-2 text-left hover:bg-accent" onClick={() => setPeer({ uid: m.uid, name: m.name })}>{m.name}</button>
                ))}
              </div>
            </div>
          )}
        </div>
        <div className="md:col-span-2">
          {!peer ? (
            <div className="rounded-xl border p-8 text-center text-sm text-muted-foreground">Select a conversation to start chatting</div>
          ) : (
            <ChatPanel meUid={user.uid} meName={profile?.name} peerUid={peer.uid} peerName={peer.name} />
          )}
        </div>
      </div>
    </div>
  );
}
