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
import Map3D from "@/components/Map3D";

export default function Index() {
  const { user, profile } = useAuth();
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);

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
                onClick={() => toast("This is a test notification")}
              >
                💬 Learn More
              </Button>
            </div>

            {/* Stats Row */}
            <div className="mt-10 grid grid-cols-3 gap-6 animate-fade-in delay-700">
              <div className="text-center">
                <div className="text-2xl font-bold text-rose-600">1000+</div>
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
      <Map3D donors={mockUsers.filter(u=>u.role==="donor")} />

      <section className="py-12 bg-white border-b">
        <div className="container">
          <div className="text-center mb-8">
            <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Trusted by healthcare organizations</h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 items-center justify-center opacity-60">
            <div className="flex items-center justify-center space-x-2 transform hover:scale-110 transition-transform">
              <div className="w-8 h-8 bg-red-500 rounded"></div>
              <span className="font-semibold text-gray-600">RedCross</span>
            </div>
            <div className="flex items-center justify-center space-x-2 transform hover:scale-110 transition-transform">
              <div className="w-8 h-8 bg-blue-500 rounded-full"></div>
              <span className="font-semibold text-gray-600">MedConnect</span>
            </div>
            <div className="flex items-center justify-center space-x-2 transform hover:scale-110 transition-transform">
              <div className="w-8 h-8 bg-green-500 rounded"></div>
              <span className="font-semibold text-gray-600">HealthNet</span>
            </div>
            <div className="flex items-center justify-center space-x-2 transform hover:scale-110 transition-transform">
              <div className="w-8 h-8 bg-purple-500 rounded-full"></div>
              <span className="font-semibold text-gray-600">CareLink</span>
            </div>
          </div>
        </div>
      </section>

      <main className="container py-8 space-y-16">
        <section id="search" className="space-y-6">
          <div className="text-center space-y-4">
            <h2 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
              Find Your Match
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Search through our verified donor database and connect instantly with compatible donors in your area.
            </p>
          </div>
          <SearchDonors onOpenChat={(d) => {
            if (profile?.role && profile.role !== "recipient") return alert("Only recipients can start chats with donors.");
            setChatWith(d);
          }} />
        </section>

        {profile?.role === "admin" && (
          <section className="grid md:grid-cols-3 gap-6" aria-label="Quick stats">
            {[{t:"Total Users",v:mockUsers.length,icon:"👥"},{t:"Total Requests",v:mockRequests.length,icon:"📋"},{t:"Compatible Donors",v:mockUsers.filter(u=>u.role==="donor").length,icon:"🩸"}].map((s,i)=> (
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
              {t:"🔒 Verified Profiles",d:"All donors undergo thorough verification with medical history validation and identity confirmation.",icon:"🛡️"},
              {t:"⚡ Instant Messaging",d:"Real-time chat with push notifications ensures immediate coordination during emergencies.",icon:"💬"},
              {t:"🗺️ Smart Location",d:"3D mapping and GPS tracking help you find the nearest compatible donors within minutes.",icon:"📍"}
            ].map((f,i)=> (
              <div key={i} className="group rounded-2xl border p-8 bg-white hover:bg-gradient-to-br hover:from-white hover:to-rose-50 transition-all duration-300 transform hover:scale-105 hover:shadow-xl">
                <div className="text-4xl mb-4 group-hover:animate-bounce">{f.icon}</div>
                <h3 className="font-bold text-xl mb-3 text-gray-900">{f.t}</h3>
                <p className="text-gray-600 leading-relaxed">{f.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials Section */}
        <section className="py-16 bg-gradient-to-br from-rose-50 to-red-50 rounded-3xl" aria-label="Testimonials">
          <div className="text-center space-y-4 mb-12">
            <h2 className="text-3xl md:text-4xl font-bold">Life-Changing Stories</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Real stories from people whose lives were saved through our platform.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 px-8">
            <div className="bg-white p-8 rounded-2xl shadow-lg transform hover:scale-105 transition-transform">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-rose-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">S</span>
                </div>
                <div>
                  <div className="font-semibold">Sarah M.</div>
                  <div className="text-sm text-gray-500">Recipient</div>
                </div>
              </div>
              <p className="text-gray-700 italic">
                "When my daughter needed emergency surgery, BloodLink helped us find 3 compatible donors within an hour. The platform saved her life."
              </p>
              <div className="mt-4 flex text-yellow-400">
                ⭐⭐⭐⭐⭐
              </div>
            </div>
            
            <div className="bg-white p-8 rounded-2xl shadow-lg transform hover:scale-105 transition-transform">
              <div className="flex items-center space-x-4 mb-4">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center">
                  <span className="text-white font-bold">M</span>
                </div>
                <div>
                  <div className="font-semibold">Dr. Mike R.</div>
                  <div className="text-sm text-gray-500">Donor</div>
                </div>
              </div>
              <p className="text-gray-700 italic">
                "As a regular donor, this app makes it so easy to help people in need. The real-time notifications and chat feature are game-changers."
              </p>
              <div className="mt-4 flex text-yellow-400">
                ⭐⭐⭐⭐⭐
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-6" aria-label="Featured donors">
          <div className="text-center space-y-4">
            <h3 className="text-2xl md:text-3xl font-bold">Meet Our Heroes</h3>
            <p className="text-gray-600">These amazing donors are ready to help save lives in their communities.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {mockUsers.filter(u=>u.role==="donor").slice(0,3).map((d)=> (
              <div key={d.uid} className="transform hover:scale-105 transition-transform duration-300">
                <DonorCard donor={d as any} onChat={() => setChatWith(d as any)} onViewMap={() => {}} />
              </div>
            ))}
          </div>
        </section>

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
              {step:"1",title:"Create Profile",desc:"Sign up as donor or recipient with verified medical information",icon:"👤"},
              {step:"2",title:"Smart Match",desc:"Our AI finds compatible donors based on blood type, location, and availability",icon:"🎯"},
              {step:"3",title:"Safe Donation",desc:"Meet at certified centers with professional medical supervision",icon:"🏥"}
            ].map((item,i)=> (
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

        <section className="space-y-6" aria-label="Recent requests">
          <div className="text-center space-y-4">
            <h3 className="text-2xl md:text-3xl font-bold">Urgent Requests</h3>
            <p className="text-gray-600">These patients need your help right now. Every minute counts.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {mockRequests.slice(0,3).map((r,i)=> (
              <div key={r.id} className="rounded-2xl border p-6 bg-gradient-to-br from-white to-red-50 hover:shadow-lg transition-shadow duration-300 transform hover:scale-105">
                <div className="flex items-center justify-between mb-3">
                  <div className="font-bold text-lg">{r.patientName}</div>
                  <Badge variant={r.status === "urgent" ? "destructive" : "secondary"} className="animate-pulse">
                    {r.status}
                  </Badge>
                </div>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-red-600 text-lg">{r.bloodGroup}</span>
                    <span>•</span>
                    <span>{r.city}</span>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(r.date).toLocaleDateString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Enhanced CTA */}
        <section className="py-16 bg-gradient-to-r from-rose-500 to-red-600 rounded-3xl text-white text-center" aria-label="CTA">
          <div className="space-y-6">
            <div className="text-5xl animate-bounce">❤️</div>
            <h3 className="text-3xl md:text-4xl font-bold">Ready to Save Lives?</h3>
            <p className="text-rose-100 max-w-2xl mx-auto text-lg">
              Join thousands of heroes who are making a difference in their communities. Your donation could be someone's second chance at life.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Button 
                size="lg" 
                className="bg-white text-rose-600 hover:bg-rose-50 font-bold transform hover:scale-105 transition-all duration-300"
                onClick={() => (location.href = "/auth")}
              >
                🩸 Become a Donor
              </Button>
            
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

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(6deg); }
          50% { transform: translateY(-20px) rotate(6deg); }
        }
        
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .animate-float {
          animation: float 6s ease-in-out infinite;
        }
        
        .animate-fade-in {
          animation: fade-in 0.8s ease-out forwards;
        }
        
        .delay-300 {
          animation-delay: 0.3s;
        }
        
        .delay-500 {
          animation-delay: 0.5s;
        }
        
        .delay-700 {
          animation-delay: 0.7s;
        }
        
        .delay-1000 {
          animation-delay: 1s;
        }
      `}</style>
    </div>
  );
}