import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SearchDonors from "@/components/SearchDonors";
import DonorCard from "@/components/DonorCard";
import { mockUsers, mockRequests } from "@/lib/mock";
import DashboardPanel from "@/components/DashboardPanel";
import ChatWindow from "@/components/ChatWindow";
import { useAuth } from "@/context/AuthContext";
import { UserProfile } from "@/context/AuthContext";
import { toast } from "sonner";

export default function Index() {
  const { user, profile } = useAuth();
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-rose-50 via-white to-rose-100 border-b">
        <div className="container py-10 md:py-16 grid md:grid-cols-2 gap-8 items-center">
          <div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight leading-tight">
              Find Life-Saving <span className="text-primary">Blood Donors</span> Near You
            </h1>
            <p className="mt-4 text-muted-foreground max-w-prose">
              BloodLink connects recipients with verified donors. Chat in real-time and view donors on a 3D map.
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Button onClick={() => document.getElementById("search")?.scrollIntoView({ behavior: "smooth" })}>Search Donors</Button>
              <Button variant="secondary" onClick={() => toast("This is a test notification")}>Test Notification</Button>
              <Badge variant="outline" className="ml-2">MVP</Badge>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-4 bg-rose-200/40 blur-2xl rounded-full" />
            <div className="relative rounded-2xl border shadow-lg p-6 bg-white">
              <ul className="space-y-3 text-sm">
                <li>• Firebase Auth (Email/Password)</li>
                <li>• Firestore Profiles & Availability</li>
                <li>• Realtime Database Chat</li>
                <li>• Google 3D Maps Donor Pins</li>
                <li>• Mobile-first, responsive UI</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <main className="container py-8 space-y-12">
        {user && (
          <div>
            <DashboardPanel />
          </div>
        )}

        <section id="search" className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="text-xl md:text-2xl font-bold">Search Donors</h2>
          </div>
          <SearchDonors onOpenChat={(d) => {
            if (profile?.role && profile.role !== "recipient") return alert("Only recipients can start chats with donors.");
            setChatWith(d);
          }} />
        </section>

        {profile?.role === "admin" && (
          <section className="grid md:grid-cols-3 gap-6" aria-label="Quick stats">
            {[{t:"Total Users",v:mockUsers.length},{t:"Total Requests",v:mockRequests.length},{t:"Compatible Donors",v:mockUsers.filter(u=>u.role==="donor").length}].map((s,i)=> (
              <div key={i} className="rounded-xl border p-6 bg-card text-center">
                <div className="text-3xl font-extrabold">{s.v}</div>
                <div className="mt-1 text-sm text-muted-foreground">{s.t}</div>
              </div>
            ))}
          </section>
        )}

        <section className="grid md:grid-cols-3 gap-6" aria-label="Features">
          {[{t:"Verified Profiles",d:"Donors manage availability and donation history."},{t:"Instant Messaging",d:"Coordinate donation details in real time."},{t:"Smart Filters",d:"Find the right match by blood group and city."}].map((f,i)=> (
            <div key={i} className="rounded-xl border p-6 bg-card">
              <h3 className="font-semibold text-lg">{f.t}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{f.d}</p>
            </div>
          ))}
        </section>

        <section className="space-y-4" aria-label="Featured donors">
          <h3 className="text-xl font-bold">Featured Donors</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {mockUsers.filter(u=>u.role==="donor").slice(0,3).map((d)=> (
              <DonorCard key={d.uid} donor={d as any} onChat={() => setChatWith(d as any)} onViewMap={() => {}} />
            ))}
          </div>
        </section>

        <section className="rounded-xl border p-6 bg-gradient-to-br from-accent/40 to-transparent" aria-label="How it works">
          <h3 className="text-xl font-bold">How it works</h3>
          <ol className="mt-4 grid md:grid-cols-3 gap-4 text-sm">
            <li className="rounded-lg border p-4"><span className="font-semibold">1. Create a profile</span><br/>Choose Donor or Recipient and add details.</li>
            <li className="rounded-lg border p-4"><span className="font-semibold">2. Search & connect</span><br/>Filter by blood group and city, then start a chat.</li>
            <li className="rounded-lg border p-4"><span className="font-semibold">3. Donate safely</span><br/>Meet at an approved center and follow safety guidance.</li>
          </ol>
        </section>

        <section className="space-y-4" aria-label="Recent requests">
          <h3 className="text-xl font-bold">Recent Requests</h3>
          <div className="grid md:grid-cols-3 gap-4">
            {mockRequests.slice(0,3).map((r)=> (
              <div key={r.id} className="rounded-xl border p-4 bg-card">
                <div className="font-semibold">{r.patientName} • {r.bloodGroup}</div>
                <div className="text-xs text-muted-foreground">{r.city} • {new Date(r.date).toLocaleDateString()} • {r.status}</div>
              </div>
            ))}
          </div>
        </section>

        <section className="rounded-xl border p-6 flex flex-col md:flex-row items-center justify-between gap-4" aria-label="CTA">
          <div>
            <h3 className="text-xl font-bold">Ready to make a difference?</h3>
            <p className="text-muted-foreground">Become a donor today and help save lives in your city.</p>
          </div>
          <Button onClick={() => (location.href = "/auth")}>Join as Donor</Button>
        </section>
      </main>


      {user && chatWith && (
        <ChatWindow
          meUid={user.uid}
          meName={profile?.name}
          peerUid={chatWith.uid}
          peerName={chatWith.name}
          open={!!chatWith}
          onClose={() => setChatWith(null)}
        />
      )}
    </div>
  );
}
