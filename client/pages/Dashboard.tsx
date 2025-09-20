import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import DashboardPanel from "@/components/DashboardPanel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { rtdb } from "@/lib/firebase";
import { onValue, ref } from "firebase/database";
import ChatWindow from "@/components/ChatWindow";
import SearchDonors from "@/components/SearchDonors";
import { UserProfile } from "@/context/AuthContext";

interface ChatIndex { chatId: string; peerUid: string; peerName?: string; lastMessage?: string; lastMessageAt?: number }

export default function DashboardPage() {
  const { user, profile } = useAuth();
  const [chats, setChats] = useState<ChatIndex[]>([]);
  const [peer, setPeer] = useState<{ uid: string; name?: string } | null>(null);

  useEffect(() => {
    if (!user) return;
    const idxRef = ref(rtdb, `userChats/${user.uid}`);
    const unsub = onValue(idxRef, (snap) => {
      const val = snap.val() || {};
      const arr: ChatIndex[] = Object.values(val);
      arr.sort((a, b) => (b.lastMessageAt || 0) - (a.lastMessageAt || 0));
      setChats(arr);
    });
    return () => unsub();
  }, [user?.uid]);

  if (!user) {
    return (
      <div className="container py-12">
        <div className="rounded-xl border p-8 text-center">Please login to access your dashboard.</div>
      </div>
    );
  }

  return (
    <div className="container py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Dashboard</h1>
      <Tabs defaultValue="profile" className="space-y-6">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          {profile?.role === "recipient" && <TabsTrigger value="find">Find Donors</TabsTrigger>}
        </TabsList>
        <TabsContent value="profile">
          <DashboardPanel />
        </TabsContent>
        <TabsContent value="messages" className="space-y-3">
          {chats.length === 0 && (
            <div className="rounded-lg border p-6 text-sm text-muted-foreground">No conversations yet. Start a chat from a donor card.</div>
          )}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {chats.map((c) => (
              <button key={c.chatId} className="rounded-lg border p-4 text-left hover:bg-accent" onClick={() => setPeer({ uid: c.peerUid, name: c.peerName })}>
                <div className="font-semibold">{c.peerName || c.peerUid}</div>
                <div className="text-xs text-muted-foreground truncate">{c.lastMessage || "(no messages)"}</div>
              </button>
            ))}
          </div>
        </TabsContent>
        {profile?.role === "recipient" && (
          <TabsContent value="find">
            <SearchDonors onOpenChat={(d: UserProfile) => setPeer({ uid: d.uid, name: d.name })} />
          </TabsContent>
        )}
      </Tabs>

      {peer && (
        <ChatWindow meUid={user.uid} meName={profile?.name} peerUid={peer.uid} peerName={peer.name} open onClose={() => setPeer(null)} />
      )}
    </div>
  );
}
