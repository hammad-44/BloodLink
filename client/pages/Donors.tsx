import { useEffect, useState } from "react";
import ChatWindow from "@/components/ChatWindow";
import SearchDonors from "@/components/SearchDonors";
import { useAuth, UserProfile } from "@/context/AuthContext";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { simulateAvailability } from "@/lib/mock";
import DonorCard from "@/components/DonorCard";
import { mockUsers } from "@/lib/mock";
import { Heart, Users, MapPin, MessageCircle, Shield, Clock } from "lucide-react";
import Map3D from "@/components/Map3D";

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
    <div className="container py-10 space-y-12">
      <section className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-full border border-red-200">
          <Heart className="h-4 w-4 text-red-600" />
          <span className="text-sm font-semibold text-red-800">Find Life Savers</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Connect with <span className="bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">Blood Donors</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Search verified donors by blood type and location, then coordinate donation details through secure messaging.
        </p>
      </section>
      <Map3D donors={mockUsers.filter(u=>u.role==="donor")} />

      <section className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Available Now</h2>
              <p className="text-gray-600">Donors ready to help immediately</p>
            </div>
          </div>
          <div className="flex items-center space-x-2 bg-green-50 px-3 py-1 rounded-full border border-green-200">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-semibold text-green-800">{live.length} online</span>
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {live.map((d) => (
            <div key={d.uid} className="transform transition-all duration-300 hover:scale-105">
              <DonorCard 
                donor={d} 
                onChat={() => {
                  if (profile?.role && profile.role !== "recipient") {
                    return alert("Only recipients can start chats from Donors page.");
                  }
                  setChatWith(d);
                }} 
                onViewMap={() => {}} 
              />
            </div>
          ))}
          {live.length === 0 && mockUsers.filter(u=>u.role==="donor").slice(0,3).map((d:any)=>(
            <div key={d.uid} className="transform transition-all duration-300 hover:scale-105">
              <DonorCard 
                donor={d} 
                onChat={() => setChatWith(d)} 
                onViewMap={() => {}} 
              />
            </div>
          ))}
        </div>

        {live.length === 0 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-8 text-center border border-yellow-200">
            <Clock className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">No donors online right now</h3>
            <p className="text-yellow-700">Use the search below to find donors or check back later for live availability.</p>
          </div>
        )}
      </section>

      <SearchDonors onOpenChat={(d) => {
        if (profile?.role && profile.role !== "recipient") {
          return alert("Only recipients can start chats from Donors page.");
        }
        setChatWith(d);
      }} />
       
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-center text-gray-900">Guidelines for Safe Donation</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: MessageCircle,
              title: "Respectful Messaging",
              description: "Be clear, concise, and courteous in all communications. Share only necessary information.",
              color: "from-blue-500 to-cyan-500"
            },
            {
              icon: Shield,
              title: "Meet Safely",
              description: "Always meet at official donation centers or hospitals. Bring valid ID and follow medical protocols.",
              color: "from-green-500 to-emerald-500"
            },
            {
              icon: Heart,
              title: "Stay Updated",
              description: "Donors can toggle availability anytime. Respect their schedule and recovery periods.",
              color: "from-red-500 to-pink-500"
            }
          ].map((guideline, i) => (
            <div key={i} className="bg-white rounded-2xl border p-8 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className={`w-16 h-16 bg-gradient-to-r ${guideline.color} rounded-2xl flex items-center justify-center mb-6`}>
                <guideline.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-xl mb-4 text-gray-900">{guideline.title}</h3>
              <p className="text-gray-600 leading-relaxed">{guideline.description}</p>
            </div>
          ))}
        </div>
      </section>
      {user && chatWith && (
        <ChatWindow 
          meUid={user.uid} 
          meName={profile?.name} 
          peerUid={chatWith.uid} 
          peerName={chatWith.name} 
          open 
          onClose={() => setChatWith(null)} 
        />
      )}
    </div>
  );
}