import { useState } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import SearchDonors from "@/components/SearchDonors";
import { matchDonors } from "@/lib/match";
import DonorCard from "@/components/DonorCard";
import { mockRequests } from "@/lib/mock";
import { BloodGroup, UserProfile } from "@/context/AuthContext";
import { useAuth } from "@/context/AuthContext";
import ChatWindow from "@/components/ChatWindow";
import { pkCities } from "@/lib/pk-cities";

const bloodGroups: BloodGroup[] = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

export default function RequestPage() {
  const [blood, setBlood] = useState<BloodGroup | undefined>();
  const [city, setCity] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);
  const { user, profile } = useAuth();
  const [matches, setMatches] = useState<UserProfile[]>([]);

  return (
    <div className="container py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Request Blood</h1>
      <p className="text-muted-foreground">Tell us what you need and we will list matching donors instantly. You can message donors directly.</p>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-1">
          <Label>Blood Group</Label>
          <Select onValueChange={(v) => setBlood(v as BloodGroup)} value={blood as string}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {bloodGroups.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-2">
          <Label>City</Label>
          <Select value={city} onValueChange={(v) => setCity(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {pkCities.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-1 flex items-end">
          <Button className="w-full" onClick={() => { setSubmitted(true); setMatches(matchDonors({ bloodGroup: blood, city })); }} disabled={!blood && !city}>Find Donors</Button>
        </div>
      </div>
      {submitted && (
        <div className="pt-4 space-y-6">
          <section className="space-y-3">
            <h2 className="text-xl font-semibold">Matched Donors</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {matches.map((d) => (
                <DonorCard key={d.uid} donor={d} onChat={() => setChatWith(d)} onViewMap={() => {}} />
              ))}
              {matches.length === 0 && (<div className="rounded-xl border p-6 text-sm text-muted-foreground">No mock matches found.</div>)}
            </div>
          </section>
          <SearchDonors initialBlood={blood} initialCity={city} autoSearch onOpenChat={(d) => {
            if (profile?.role && profile.role !== "recipient") return alert("Only recipients can start chats with donors.");
            setChatWith(d);
          }} />
        </div>
      )}
      <section className="space-y-4">
        <h2 className="text-xl font-semibold">Recent Requests</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {mockRequests.map((r)=> (
            <div key={r.id} className="rounded-xl border p-4 bg-card">
              <div className="font-semibold">{r.patientName} • {r.bloodGroup}</div>
              <div className="text-xs text-muted-foreground">{r.city} • {new Date(r.date).toLocaleDateString()} • {r.status}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-6">
        {[{t:"Bring ID",d:"Most centers require a valid government ID."},{t:"Hydrate",d:"Drink water before and after donation."},{t:"Rest",d:"Avoid heavy exercise immediately after donating."}].map((f,i)=> (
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
