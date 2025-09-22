import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SearchDonors from "@/components/SearchDonors";
import DonorCard from "@/components/DonorCard";
import { mockUsers, mockRequests } from "@/lib/mock";
import ChatWindow from "@/components/ChatWindow";
import { useAuth } from "@/context/AuthContext";
import { UserProfile } from "@/context/AuthContext";
import { toast } from "sonner";
import Map3D from "@/components/Map3D";
import { ref, query, orderByChild, equalTo, onValue } from "firebase/database";
import { collection, query as firestoreQuery, where, limit, getDocs } from "firebase/firestore";
import { rtdb, db } from "@/lib/firebase";
import { useNavigate } from "react-router-dom";
import { addDoc, serverTimestamp } from "firebase/firestore";

interface Request {
  id: string;
  patientName: string;
  bloodGroup: string;
  city: string;
  status: string;
  date?: string;
  urgencyLevel: string;
  hospitalName?: string;
  phone?: string;
  requesterName?: string;
  additionalNotes?: string;
  requiredDate?: string;
  createdAt?: number;
  updatedAt?: number;
}

export default function Index() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);
  const [urgentRequests, setUrgentRequests] = useState<Request[]>([]);
  const [featuredDonors, setFeaturedDonors] = useState<UserProfile[]>([]);
  const [donorCount, setDonorCount] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [testimonials, setTestimonials] = useState<any[]>([]);
  const [newTestimonial, setNewTestimonial] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [rating, setRating] = useState<number>(0);

  // Fetch urgent requests from RTDB
  useEffect(() => {
    const bloodRequestsRef = ref(rtdb, "bloodRequests");
    const activeRequestsQuery = query(
      bloodRequestsRef,
      orderByChild("status"),
      equalTo("active")
    );
    onValue(activeRequestsQuery, (snapshot) => {
      const activeRequests = [];
      snapshot.forEach((childSnapshot) => {
        activeRequests.push({
          id: childSnapshot.key, // Get the unique key for the request
          ...childSnapshot.val(), // Get the data for the request
        });
      });

      // Step 3: Use JavaScript's `.filter()` method to get only the critical requests.
      const criticalActiveRequests = activeRequests.filter(
        (request) => request.urgencyLevel === "critical"
      );

      console.log("Found the following critical and active requests:", criticalActiveRequests);
      setUrgentRequests(criticalActiveRequests)
    });
  }, []);


  const loadTestimonials = async () => {
    try {
      const snapshot = await getDocs(collection(db, "testimonials"));
      let results: any[] = [];

      for (const docSnap of snapshot.docs) {
        const testimonial = docSnap.data();
        testimonial.id = docSnap.id;

        // fetch linked user info
        const userDoc = await getDocs(
          firestoreQuery(collection(db, "users"), where("uid", "==", testimonial.userId))
        );
        let userInfo = null;
        userDoc.forEach((u) => (userInfo = u.data()));

        results.push({ ...testimonial, user: userInfo });
      }

      // Sort by createdAt (latest first) - removed slice limit
      results = results.sort((a, b) => (b.createdAt?.seconds || 0) - (a.createdAt?.seconds || 0));

      setTestimonials(results);
    } catch (err) {
      console.error("Error fetching testimonials:", err);
    }
  };

  // Fetch testimonials from Firestore
  useEffect(() => {
    loadTestimonials();
  }, []);

  const handleAddTestimonial = async () => {
    if (!user || !profile) {
      toast.error("You must be logged in to post a testimonial.");
      return;
    }
    if (!newTestimonial.trim() || rating === 0) {
      toast.error("Please write something and select a rating.");
      return;
    }

    try {
      setSubmitting(true);
      await addDoc(collection(db, "testimonials"), {
        userId: user.uid,
        message: newTestimonial.trim(),
        rating,
        createdAt: serverTimestamp(),
      });

      toast.success("Testimonial added!");
      setNewTestimonial("");
      setRating(0);
      // re-fetch
      loadTestimonials();
    } catch (err) {
      console.error("Error adding testimonial:", err);
      toast.error("Failed to add testimonial.");
    } finally {
      setSubmitting(false);
    }
  };



  // Fetch featured donors from Firestore
  useEffect(() => {
    const fetchFeaturedDonors = async () => {
      try {
        setLoading(true);

        // Query Firestore for donors
        const usersRef = collection(db, "users");
        const donorsQuery = firestoreQuery(
          usersRef,
          where("role", "==", "donor"),
          limit(3)
        );

        const snapshot = await getDocs(donorsQuery);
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
            available: data.available !== false, // Default to true if not specified
            lastDonatedAt: data.lastDonatedAt || undefined,
            createdAt: data.createdAt || Date.now(),
            updatedAt: data.updatedAt || Date.now(),
          } as UserProfile);
        });

        setFeaturedDonors(donors);
      } catch (error) {
        console.error("Error fetching donors:", error);
        toast.error("Failed to load featured donors");
        // Fallback to mock data for development
        setFeaturedDonors(mockUsers.filter(u => u.role === "donor").slice(0, 3));
      } finally {
        setLoading(false);
      }
    };

    fetchFeaturedDonors();
  }, []);
  useEffect(() => {
    const fetchDonorCount = async () => {
      try {
        const q = firestoreQuery(collection(db, "users"), where("role", "==", "donor"));
        const snapshot = await getDocs(q);
        setDonorCount(snapshot.size);
      } catch (err) {
        console.error("Error fetching donor count:", err);
      }
    };

    fetchDonorCount();
  }, []);

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-rose-50 via-white to-rose-100 border-b overflow-hidden relative">
        {/* Animated Background Elements */}
        <div className="absolute top-10 left-10 w-20 h-20 bg-rose-200/30 rounded-full animate-pulse"></div>
        <div className="absolute top-32 right-20 w-16 h-16 bg-red-200/40 rounded-full animate-bounce delay-300"></div>
        <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-pink-200/35 rounded-full animate-pulse delay-700"></div>
        <div className="absolute top-1/2 right-10 w-24 h-24 bg-rose-300/25 rounded-full animate-bounce delay-1000"></div>

        <div className="container py-12 md:py-20 grid md:grid-cols-2 gap-12 items-center relative z-10">
          <div className="space-y-6">
            <div className="animate-fade-in">
              <Badge variant="outline" className="mb-4 bg-white/80 backdrop-blur-sm">
                🩸 Life-Saving Platform
              </Badge>
              <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
                Find Blood Donors
                <br />
                <span className="text-gray-900">Save Lives</span>
              </h1>
            </div>

            <p className="mt-6 text-lg text-gray-600 max-w-prose animate-fade-in delay-300">
              Connect with verified blood donors in your area through our secure platform. Real-time chat, 3D mapping, and instant notifications.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4 animate-fade-in delay-500">
              <Button
                size="lg"
                className="bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 shadow-lg transition-all duration-300 transform hover:scale-105"
                onClick={() => document.getElementById("search")?.scrollIntoView({ behavior: "smooth" })}
              >
                🔍 Find Donors Now
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="border-2 border-rose-200 hover:border-rose-300 bg-white/80 backdrop-blur-sm transition-all duration-300 transform hover:scale-105"
                onClick={() => navigate('/about')}
              >
                💬 Learn More
              </Button>
            </div>

            {/* Stats Row */}
            <div className="mt-10 grid grid-cols-3 gap-6 animate-fade-in delay-700">
              <div className="text-center">
                <div className="text-2xl font-bold text-rose-600">  {donorCount > 0 ? donorCount : "—"}</div>
                <div className="text-sm text-gray-500">Active Donors</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-rose-600">500+</div>
                <div className="text-sm text-gray-500">Lives Saved</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-rose-600">24/7</div>
                <div className="text-sm text-gray-500">Support</div>
              </div>
            </div>
          </div>

          <div className="relative animate-fade-in delay-300">
            {/* Floating Cards Animation */}
            <div className="relative">
              <div className="absolute -top-4 -left-4 w-72 h-48 bg-gradient-to-br from-rose-100 to-red-100 rounded-2xl transform rotate-6 animate-float"></div>
              <div className="absolute -bottom-4 -right-4 w-72 h-48 bg-gradient-to-br from-pink-100 to-rose-100 rounded-2xl transform -rotate-6 animate-float delay-500"></div>

              <div className="relative bg-white rounded-2xl border shadow-xl p-8 backdrop-blur-sm">
                <div className="space-y-6">
                  <div className="flex items-center space-x-4 p-4 bg-rose-50 rounded-lg transform hover:scale-105 transition-transform duration-300">
                    <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center animate-pulse">
                      <span className="text-white font-bold">A+</span>
                    </div>
                    <div>
                      <div className="font-semibold">Emergency Request</div>
                      <div className="text-sm text-gray-500">2 donors nearby</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 bg-green-50 rounded-lg transform hover:scale-105 transition-transform duration-300">
                    <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center">
                      <span className="text-white">✓</span>
                    </div>
                    <div>
                      <div className="font-semibold">Match Found!</div>
                      <div className="text-sm text-gray-500">Donor contacted</div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4 p-4 bg-blue-50 rounded-lg transform hover:scale-105 transition-transform duration-300">
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white">💬</span>
                    </div>
                    <div>
                      <div className="font-semibold">Live Chat Active</div>
                      <div className="text-sm text-gray-500">Coordinating meetup</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Use featured donors for map */}
      <Map3D donors={featuredDonors} />


      <main className="container py-8 space-y-16">
        <section id="search" className="space-y-6">
          <div className="text-center space-y-4">

          </div>
          <SearchDonors onOpenChat={(d) => {
            if (profile?.role && profile.role !== "recipient") return alert("Only recipients can start chats with donors.");
            setChatWith(d);
          }} />
        </section>

        {profile?.role === "admin" && (
          <section className="grid md:grid-cols-3 gap-6" aria-label="Quick stats">
            {[{ t: "Total Users", v: mockUsers.length, icon: "👥" }, { t: "Total Requests", v: mockRequests.length, icon: "📋" }, { t: "Compatible Donors", v: featuredDonors.length, icon: "🩸" }].map((s, i) => (
              <div key={i} className="rounded-2xl border p-8 bg-gradient-to-br from-white to-rose-50 text-center shadow-lg hover:shadow-xl transition-shadow duration-300 transform hover:scale-105">
                <div className="text-4xl mb-2">{s.icon}</div>
                <div className="text-4xl font-extrabold text-rose-600">{s.v}</div>
                <div className="mt-2 text-sm text-muted-foreground font-medium">{s.t}</div>
              </div>
            ))}
          </section>
        )}

        {/* Enhanced Features Section */}
        <section className="space-y-12" aria-label="Features">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold">Why Choose BloodLink?</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our platform combines cutting-edge technology with human compassion to create the most effective blood donation network.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { t: "🔒 Verified Profiles", d: "All donors undergo thorough verification with medical history validation and identity confirmation.", icon: "🛡️" },
              { t: "⚡ Instant Messaging", d: "Real-time chat with push notifications ensures immediate coordination during emergencies.", icon: "💬" },
              { t: "🗺️ Smart Location", d: "3D mapping and GPS tracking help you find the nearest compatible donors within minutes.", icon: "📍" }
            ].map((f, i) => (
              <div key={i} className="group rounded-2xl border p-8 bg-white hover:bg-gradient-to-br hover:from-white hover:to-rose-50 transition-all duration-300 transform hover:scale-105 hover:shadow-xl">
                <div className="text-4xl mb-4 group-hover:animate-bounce">{f.icon}</div>
                <h3 className="font-bold text-xl mb-3 text-gray-900">{f.t}</h3>
                <p className="text-gray-600 leading-relaxed">{f.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Urgent Requests Section */}
        {urgentRequests.length > 0 && (
          <section className="space-y-6" aria-label="Urgent requests">
            <div className="text-center space-y-4">
              <h3 className="text-2xl md:text-3xl font-bold text-red-600">🚨 Urgent Requests</h3>
              <p className="text-gray-600">These patients need immediate help. Can you save a life today?</p>
            </div>
            <div className="grid md:grid-cols-3 gap-6">
              {urgentRequests.slice(0, 3).map((r) => (
                <div
                  key={r.id}
                  className="rounded-2xl border p-6 bg-gradient-to-br from-white to-red-50 hover:shadow-lg transition-all duration-300 transform hover:scale-105"
                >
                  {/* Patient & urgency */}
                  <div className="flex items-center justify-between mb-3">
                    <div className="font-bold text-lg">{r.patientName}</div>
                    <Badge
                      variant={r.urgencyLevel === "high" ? "destructive" : "secondary"}
                      className="animate-pulse"
                    >
                      {r.urgencyLevel}
                    </Badge>
                  </div>

                  {/* Blood info */}
                  <div className="space-y-2 text-sm text-gray-600 mb-3">
                    <div className="flex items-center space-x-2">
                      <span className="font-semibold text-red-600 text-lg">{r.bloodGroup}</span>
                      <span>•</span>
                      <span>{r.city}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Needed by: {r.requiredDate}
                    </div>
                  </div>

                  {/* Hospital & notes */}
                  <div className="text-sm text-gray-700 mb-3">
                    <p><span className="font-semibold">Hospital:</span> {r.hospitalName}</p>
                    {r.additionalNotes && (
                      <p><span className="font-semibold">Notes:</span> {r.additionalNotes}</p>
                    )}
                  </div>

                  {/* Requester */}
                  <div className="text-sm mb-3">
                    <p className="font-semibold">Requester: {r.requesterName}</p>
                    <p className="text-gray-500 text-xs">Phone: {r.phone}</p>
                  </div>

                  {/* Actions */}
                  <div className="flex space-x-3">
                    <a
                      href={`tel:${r.phone}`}
                      className="flex-1 text-center rounded-xl bg-red-500 text-white py-2 hover:bg-red-600 transition"
                    >
                      Call
                    </a>
                    <button
                      onClick={() => alert(`Open chat with ${r.requesterName}`)}
                      className="flex-1 text-center rounded-xl bg-gray-200 text-gray-700 py-2 hover:bg-gray-300 transition"
                    >
                      Chat
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Testimonials Section */}
        <section className="py-16 bg-gradient-to-br from-rose-50 to-red-50 rounded-3xl" aria-label="Testimonials">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Life-Changing Stories</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Real stories from people whose lives were saved through our platform.
            </p>
          </div>

          {/* Add testimonial form for logged-in users */}
          {user && (
            <div className="max-w-2xl mx-auto mb-8">
              <textarea
                className="w-full border rounded-xl p-4 text-gray-700 focus:ring-2 focus:ring-rose-400"
                rows={3}
                placeholder="Share your experience..."
                value={newTestimonial}
                onChange={(e) => setNewTestimonial(e.target.value)}
              />
              <div className="flex items-center space-x-2 mt-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`cursor-pointer text-2xl ${star <= rating ? "text-yellow-400" : "text-gray-300"}`}
                    onClick={() => setRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>

              <Button
                className="mt-3 bg-gradient-to-r from-rose-500 to-red-500 text-white"
                onClick={handleAddTestimonial}
                disabled={submitting}
              >
                {submitting ? "Submitting..." : "Post Testimonial"}
              </Button>
            </div>
          )}

          {/* Testimonials list */}
          {/* Testimonials list - Horizontal scroll */}
          <div className="relative px-8">
            {testimonials.length > 0 ? (
              <div className="overflow-x-auto scrollbar-hide">
                <div className="flex space-x-6 pb-4" style={{ width: `${Math.max(testimonials.length * 320, 100)}px` }}>
                  {testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="flex-shrink-0 w-80 bg-white p-8 rounded-2xl shadow-lg transform hover:scale-105 transition-transform"
                    >
                      <div className="flex items-center space-x-4 mb-4">
                        <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center">
                          <span className="text-white font-bold">
                            {t.user?.name?.charAt(0) || "U"}
                          </span>
                        </div>
                        <div>
                          <div className="font-semibold">{t.user?.name || "Unknown User"}</div>
                          <div className="text-sm text-gray-500 capitalize">{t.user?.role || "user"}</div>
                        </div>
                      </div>
                      <p className="text-gray-700 italic line-clamp-4">"{t.message}"</p>
                      <div className="mt-4 flex">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <span
                            key={star}
                            className={`text-2xl ${star <= (t.rating || 0) ? "text-yellow-400" : "text-gray-300"}`}
                          >
                            ★
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex justify-center">
                <p className="text-center text-gray-500">
                  No testimonials yet. Be the first to share your story!
                </p>
              </div>
            )}
          </div>

        </section>

        {/* Featured Donors Section */}
        {!(user && profile?.role === "donor") && (
          <section className="space-y-6" aria-label="Featured donors">
            <div className="text-center space-y-4">
              <h3 className="text-2xl md:text-3xl font-bold">Meet Our Heroes</h3>
              <p className="text-gray-600">These amazing donors are ready to help save lives in their communities.</p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-gray-200 rounded-2xl h-80"></div>
                  </div>
                ))}
              </div>
            ) : featuredDonors.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredDonors.map((d) => (
                  <div key={d.uid} className="transform hover:scale-105 transition-transform duration-300">
                    <DonorCard
                      donor={d}
                      onChat={() => {
                        if (profile?.role !== "recipient") {
                          return alert("Only recipients can start chats with donors.");
                        }
                        setChatWith(d);
                      }}
                      onViewMap={() => {
                        // Scroll to map section
                        document.querySelector('section')?.scrollIntoView({ behavior: 'smooth' });
                      }}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">No featured donors available at the moment.</p>
              </div>
            )}

            {/* View All Donors Button */}
            <div className="text-center pt-8">

              <Button
                size="lg"
                onClick={() => navigate("/donors")}
                className="bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-semibold px-8 py-3 rounded-lg transition-all duration-300 transform hover:scale-105"
              >
                View All Donors →
              </Button>

            </div>
          </section>
        )}
        {/* Enhanced How it works */}
        <section className="py-16 bg-gradient-to-br from-blue-50 to-indigo-50 rounded-3xl" aria-label="How it works">
          <div className="text-center space-y-4 mb-12">
            <h3 className="text-3xl md:text-4xl font-bold">Simple. Fast. Life-Saving.</h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our streamlined process connects you with donors in just three easy steps.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 px-8">
            {[
              { step: "1", title: "Create Profile", desc: "Sign up as donor or recipient with verified medical information", icon: "👤" },
              { step: "2", title: "Smart Match", desc: "Our AI finds compatible donors based on blood type, location, and availability", icon: "🎯" },
              { step: "3", title: "Safe Donation", desc: "Meet at certified centers with professional medical supervision", icon: "🏥" }
            ].map((item, i) => (
              <div key={i} className="text-center group">
                <div className="relative mb-6">
                  <div className="w-20 h-20 mx-auto bg-white rounded-full border-4 border-blue-200 flex items-center justify-center text-3xl group-hover:border-blue-400 transition-colors duration-300 group-hover:animate-bounce">
                    {item.icon}
                  </div>
                  <div className="absolute -top-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                    {item.step}
                  </div>
                </div>
                <h4 className="text-xl font-bold mb-3">{item.title}</h4>
                <p className="text-gray-600 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Enhanced CTA */}
        <section
          className="py-16 bg-gradient-to-r from-rose-500 to-red-600 rounded-3xl text-white text-center"
          aria-label="CTA"
        >
          <div className="space-y-6">
            <div className="text-5xl animate-bounce">❤️</div>
            <h3 className="text-3xl md:text-4xl font-bold">Ready to Save Lives?</h3>
            <p className="text-rose-100 max-w-2xl mx-auto text-lg">
              Join thousands of heroes who are making a difference in their communities.
              Your donation could be someone's second chance at life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              {user ? (
                <Button
                  size="lg"
                  className="bg-white text-rose-600 hover:bg-rose-50 font-bold transform hover:scale-105 transition-all duration-300"
                  onClick={() => navigate("/dashboard")}
                >
                  🚀 Go to Dashboard
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="bg-white text-rose-600 hover:bg-rose-50 font-bold transform hover:scale-105 transition-all duration-300"
                  onClick={() => navigate("/auth")}
                >
                  🩸 Become a Donor
                </Button>
              )}
            </div>
          </div>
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