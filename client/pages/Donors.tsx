import { useEffect, useState } from "react";
import ChatWindow from "@/components/ChatWindow";
import SearchDonors from "@/components/SearchDonors";
import { useAuth, UserProfile } from "@/context/AuthContext";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { simulateAvailability } from "@/lib/mock";
import DonorCard from "@/components/DonorCard";
import { mockUsers } from "@/lib/mock";

export default function DonorsPage() {
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);
  const { user, profile } = useAuth();
  const [live, setLive] = useState<UserProfile[]>([]);

  useEffect(() => {
    if (db) {
      const q = query(collection(db, "users"), where("role", "==", "donor"), where("available", "==", true));
      const unsub = onSnapshot(q, (snap) => {
        setLive(snap.docs.map((d) => d.data() as UserProfile));
      });
      return () => unsub();
    }
    const stop = simulateAvailability((users) => setLive(users.filter((u) => u.available)));
    return () => stop();
  }, []);

  return (
    <div className="container py-10 space-y-8">
      <section className="rounded-xl border p-6 bg-gradient-to-br from-rose-50 to-transparent">
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Find Donors</h1>
        <p className="text-muted-foreground">Filter by blood group and city, then start a chat to coordinate.</p>
      </section>
      <section className="space-y-3">
        <h2 className="text-xl font-semibold">Currently Available</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {live.map((d) => (
            <DonorCard key={d.uid} donor={d} onChat={() => {
              if (profile?.role && profile.role !== "recipient") return alert("Only recipients can start chats from Donors page.");
              setChatWith(d);
            }} onViewMap={() => {}} />
          ))}
          {live.length === 0 && mockUsers.filter(u=>u.role==="donor").slice(0,3).map((d:any)=>(
            <DonorCard key={d.uid} donor={d} onChat={() => setChatWith(d)} onViewMap={() => {}} />
          ))}
        </div>
      </section>
      <SearchDonors onOpenChat={(d) => {
        if (profile?.role && profile.role !== "recipient") return alert("Only recipients can start chats from Donors page.");
        setChatWith(d);
      }} />
      <section className="grid md:grid-cols-3 gap-6">
        {[{t:"Respectful Messaging",d:"Be clear, concise, and courteous."},{t:"Meet Safely",d:"Prefer official donation centers and bring ID."},{t:"Stay Updated",d:"Donors can toggle availability anytime."}].map((f,i)=> (
          <div key={i} className="rounded-xl border p-6 bg-card">
            <h3 className="font-semibold text-lg">{f.t}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
          </div>
        ))}
      </section>
      {user && chatWith && (
        <ChatWindow meUid={user.uid} meName={profile?.name} peerUid={chatWith.uid} peerName={chatWith.name} open onClose={() => setChatWith(null)} />
      )}
    </div>
  );
}
