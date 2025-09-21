import { useEffect, useState } from "react";
import ChatWindow from "@/components/ChatWindow";
import SearchDonors from "@/components/SearchDonors";
import { useAuth, UserProfile } from "@/context/AuthContext";
import { collection, onSnapshot, query, where, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { simulateAvailability } from "@/lib/mock";
import DonorCard from "@/components/DonorCard";
import { mockUsers } from "@/lib/mock";
import { Heart, Users, MapPin, MessageCircle, Shield, Clock } from "lucide-react";
import Map3D from "@/components/Map3D";

export default function DonorsPage() {
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);
  const { user, profile } = useAuth();
  const [liveAvailableDonors, setLiveAvailableDonors] = useState<UserProfile[]>([]);
  const [allDonors, setAllDonors] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch available donors (for live section)
  useEffect(() => {
    if (db) {
      // Query for available donors
      const availableQuery = query(
        collection(db, "users"), 
        where("role", "==", "donor"), 
        where("available", "==", true)
      );
      
      const unsubscribeAvailable = onSnapshot(availableQuery, (snapshot) => {
        const availableDonors: UserProfile[] = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          availableDonors.push({
            uid: doc.id,
            name: data.name || "Unknown Donor",
            role: "donor",
            bloodGroup: data.bloodGroup || undefined,
            city: data.city || undefined,
            phone: data.phone || undefined,
            available: data.available !== false,
            lastDonatedAt: data.lastDonatedAt || undefined,
            createdAt: data.createdAt || Date.now(),
            updatedAt: data.updatedAt || Date.now(),
          } as UserProfile);
        });
        setLiveAvailableDonors(availableDonors);
      });

      return () => unsubscribeAvailable();
    } else {
      // Fallback to mock data simulation
      const stop = simulateAvailability((users) => 
        setLiveAvailableDonors(users.filter((u) => u.available))
      );
      return () => stop();
    }
  }, []);

  // Fetch all donors (for map and search)
  useEffect(() => {
    const fetchAllDonors = async () => {
      try {
        setLoading(true);
        
        if (db) {
          // Query for all donors
          const allDonorsQuery = query(
            collection(db, "users"), 
            where("role", "==", "donor")
          );
          
          const snapshot = await getDocs(allDonorsQuery);
          const donors: UserProfile[] = [];
          
          snapshot.forEach((doc) => {
            const data = doc.data();
            donors.push({
              uid: doc.id,
              name: data.name || "Unknown Donor",
              role: "donor",
              bloodGroup: data.bloodGroup || undefined,
              city: data.city || undefined,
              phone: data.phone || undefined,
              available: data.available !== false,
              lastDonatedAt: data.lastDonatedAt || undefined,
              lat: data.lat || undefined,
              lng: data.lng || undefined,
              createdAt: data.createdAt || Date.now(),
              updatedAt: data.updatedAt || Date.now(),
            } as UserProfile);
          });
          
          setAllDonors(donors);
        } else {
          // Fallback to mock data
          setAllDonors(mockUsers.filter(u => u.role === "donor"));
        }
      } catch (error) {
        console.error("Error fetching all donors:", error);
        // Fallback to mock data on error
        setAllDonors(mockUsers.filter(u => u.role === "donor"));
      } finally {
        setLoading(false);
      }
    };

    fetchAllDonors();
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

      {/* 3D Map with all donors */}
      <Map3D donors={allDonors} />

      {/* Available Donors Section */}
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
            <span className="text-sm font-semibold text-green-800">{liveAvailableDonors.length} online</span>
          </div>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-2xl h-80"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {liveAvailableDonors.length > 0 ? (
              liveAvailableDonors.map((d) => (
                <div key={d.uid} className="transform transition-all duration-300 hover:scale-105">
                  <DonorCard 
                    donor={d} 
                    onChat={() => {
                      if (profile?.role && profile.role !== "recipient") {
                        return alert("Only recipients can start chats from Donors page.");
                      }
                      setChatWith(d);
                    }} 
                    onViewMap={() => {
                      // Scroll to map section
                      document.querySelector('section')?.scrollIntoView({ behavior: 'smooth' });
                    }} 
                  />
                </div>
              ))
            ) : (
              // Show sample donors from all donors if no available ones
              allDonors.slice(0, 6).map((d) => (
                <div key={d.uid} className="transform transition-all duration-300 hover:scale-105 opacity-75">
                  <DonorCard 
                    donor={d} 
                    onChat={() => {
                      if (profile?.role && profile.role !== "recipient") {
                        return alert("Only recipients can start chats from Donors page.");
                      }
                      setChatWith(d);
                    }} 
                    onViewMap={() => {
                      document.querySelector('section')?.scrollIntoView({ behavior: 'smooth' });
                    }} 
                  />
                </div>
              ))
            )}
          </div>
        )}

        {!loading && liveAvailableDonors.length === 0 && allDonors.length === 0 && (
          <div className="bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl p-8 text-center border border-yellow-200">
            <Clock className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-yellow-800 mb-2">No donors found</h3>
            <p className="text-yellow-700">Check back later or use the search below to find donors in your area.</p>
          </div>
        )}

        {!loading && liveAvailableDonors.length === 0 && allDonors.length > 0 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 text-center border border-blue-200">
            <Users className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-blue-800 mb-2">No donors available right now</h3>
            <p className="text-blue-700">The donors shown above are currently unavailable. Use the search below to contact them or check back later.</p>
          </div>
        )}
      </section>

      {/* Search Donors Section */}
      <section className="space-y-6">
        <div className="text-center space-y-4">
          <h2 className="text-2xl md:text-3xl font-bold">Search All Donors</h2>
          <p className="text-gray-600">Find donors by blood type, location, and availability</p>
        </div>
        <SearchDonors onOpenChat={(d) => {
          if (profile?.role && profile.role !== "recipient") {
            return alert("Only recipients can start chats from Donors page.");
          }
          setChatWith(d);
        }} />
      </section>
       
      {/* Guidelines Section */}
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

      {/* Chat Window */}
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