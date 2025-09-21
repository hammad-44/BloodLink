import { Heart, Shield, MessageSquare, Map, Users, Award, Clock, Globe } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="container py-12 space-y-16" aria-label="About BloodLink">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-rose-50 via-white to-red-50 rounded-3xl p-8 md:p-12">
        <div className="absolute top-4 right-4 w-20 h-20 bg-rose-200/30 rounded-full animate-pulse"></div>
        <div className="absolute bottom-4 left-4 w-16 h-16 bg-red-200/40 rounded-full animate-bounce delay-300"></div>
        
        <div className="relative max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center space-x-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border">
            <Heart className="h-5 w-5 text-rose-500" />
            <span className="text-sm font-semibold text-gray-700">Saving Lives Through Technology</span>
          </div>
          
          <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight">
            About <span className="bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">BloodLink</span>
          </h1>
          
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
            BloodLink is a community-driven platform that connects people in need with nearby donors. 
            We focus on speed, privacy, and trust to save lives when every second counts.
          </p>
          
          <div className="flex flex-wrap justify-center gap-6 pt-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-rose-600">1000+</div>
              <div className="text-sm text-gray-500">Active Donors</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-red-600">500+</div>
              <div className="text-sm text-gray-500">Lives Saved</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-pink-600">50+</div>
              <div className="text-sm text-gray-500">Cities</div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Features */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">Why Choose BloodLink?</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Our platform combines cutting-edge technology with human compassion to create the most effective blood donation network.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <div className="group relative bg-white rounded-2xl border-2 border-gray-100 p-8 hover:border-rose-300 transition-all duration-300 transform hover:scale-105 hover:shadow-xl">
            <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity animate-pulse"></div>
            <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-xl mb-4 text-gray-900">Privacy First</h3>
            <p className="text-gray-600 leading-relaxed">
              We store only essential profile information with end-to-end encryption. 
              Chat is direct between donor and recipient with no third-party access.
            </p>
          </div>
          
          <div className="group relative bg-white rounded-2xl border-2 border-gray-100 p-8 hover:border-rose-300 transition-all duration-300 transform hover:scale-105 hover:shadow-xl">
            <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity animate-pulse"></div>
            <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <MessageSquare className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-xl mb-4 text-gray-900">Real-time Chat</h3>
            <p className="text-gray-600 leading-relaxed">
              Coordinate donation logistics instantly with in-app messaging. 
              Share location, timing, and requirements seamlessly.
            </p>
          </div>
          
          <div className="group relative bg-white rounded-2xl border-2 border-gray-100 p-8 hover:border-rose-300 transition-all duration-300 transform hover:scale-105 hover:shadow-xl">
            <div className="absolute -top-4 -right-4 w-8 h-8 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full opacity-0 group-hover:opacity-100 transition-opacity animate-pulse"></div>
            <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
              <Map className="h-8 w-8 text-white" />
            </div>
            <h3 className="font-bold text-xl mb-4 text-gray-900">3D Maps</h3>
            <p className="text-gray-600 leading-relaxed">
              Visualize donors on a modern 3D map for quick decision making. 
              Find the nearest compatible donors within minutes.
            </p>
          </div>
        </div>
      </section>

      {/* Safety Guidelines */}
      <section className="bg-gradient-to-r from-orange-50 to-yellow-50 rounded-3xl p-8 md:p-12 border-2 border-orange-100">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-red-500 rounded-xl flex items-center justify-center">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h3 className="font-bold text-2xl text-gray-900">Eligibility & Safety</h3>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="font-semibold text-lg text-orange-800">Donation Guidelines</h4>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <span>Donate whole blood every 3 months (90 days) at most</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <span>Be well-rested and hydrated before donation</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <span>Bring a valid government-issued ID</span>
                </li>
              </ul>
            </div>
            
            <div className="space-y-4">
              <h4 className="font-semibold text-lg text-orange-800">Safety First</h4>
              <ul className="space-y-3 text-gray-700">
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <span>If you feel unwell, postpone donation</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <span>Meet only at approved medical facilities</span>
                </li>
                <li className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                  <span>Follow all medical professional guidance</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="space-y-8">
        <div className="text-center space-y-4">
          <h2 className="text-3xl font-bold text-gray-900">Our Values</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Built on trust, powered by technology, driven by compassion.
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Users,
              title: "Trusted Community",
              description: "Profiles are verified by email and completed by users with medical history validation.",
              color: "from-blue-500 to-cyan-500"
            },
            {
              icon: Globe,
              title: "Open Source",
              description: "This MVP is built with React, Tailwind, and Firebase. Transparent and community-driven.",
              color: "from-green-500 to-emerald-500"
            },
            {
              icon: Clock,
              title: "Fast & Lightweight",
              description: "Optimized for quick access in emergencies. Every second counts when lives are at stake.",
              color: "from-purple-500 to-pink-500"
            }
          ].map((value, i) => (
            <div key={i} className="bg-white rounded-2xl border p-8 hover:shadow-xl transition-all duration-300 transform hover:scale-105">
              <div className={`w-16 h-16 bg-gradient-to-r ${value.color} rounded-2xl flex items-center justify-center mb-6`}>
                <value.icon className="h-8 w-8 text-white" />
              </div>
              <h3 className="font-bold text-xl mb-4 text-gray-900">{value.title}</h3>
              <p className="text-gray-600 leading-relaxed">{value.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Mission Statement */}
      <section className="bg-gradient-to-r from-rose-500 to-red-600 rounded-3xl p-8 md:p-12 text-white text-center relative overflow-hidden">
        <div className="absolute top-4 left-4 w-24 h-24 bg-white/10 rounded-full"></div>
        <div className="absolute bottom-4 right-4 w-32 h-32 bg-white/10 rounded-full"></div>
        
        <div className="relative max-w-4xl mx-auto space-y-6">
          <div className="w-20 h-20 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <Heart className="h-10 w-10 text-white" />
          </div>
          <h3 className="font-bold text-3xl mb-6">Our Mission</h3>
          <p className="text-xl leading-relaxed text-rose-100">
            We aim to reduce time-to-match for recipients by surfacing nearby compatible donors 
            and enabling instant communication. Our goal is to save lives by making blood donation 
            as accessible and efficient as ordering food online.
          </p>
        </div>
      </section>

    </div>
  );
}