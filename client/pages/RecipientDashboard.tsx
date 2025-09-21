import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import SearchDonors from "@/components/SearchDonors";
import { useState, useEffect } from "react";
import { UserProfile } from "@/context/AuthContext";
import ChatWindow from "@/components/ChatWindow";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Search, Heart, History, MessageCircle, Users, MapPin, Clock, AlertCircle } from "lucide-react";
import { mockRequests, mockUsers } from "@/lib/mock";
import Map3D from "@/components/Map3D";

export default function RecipientDashboard() {
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    activeRequests: 0,
    totalRequests: 0,
    donorsFound: 0,
    avgResponseTime: "12 mins"
  });

  useEffect(() => {
    // Calculate recipient stats
    const userRequests = mockRequests.filter(r => r.recipientId === user?.uid);
    const activeRequests = userRequests.filter(r => r.status === 'active' || r.status === 'urgent').length;
    const availableDonors = mockUsers.filter(u => u.role === 'donor' && u.available).length;

    setStats({
      activeRequests,
      totalRequests: userRequests.length,
      donorsFound: availableDonors,
      avgResponseTime: "12 mins"
    });
  }, [user?.uid]);

  const hasUrgentRequests = stats.activeRequests > 0;

  return (
    <div className="container py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Recipient Dashboard
          </h1>
          <p className="text-gray-600">Find donors quickly and manage your blood requests efficiently</p>
        </div>
        {hasUrgentRequests && (
          <div className="flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-full border border-red-200">
            <AlertCircle className="w-4 h-4 text-red-600 animate-pulse" />
            <span className="text-sm font-semibold text-red-800">{stats.activeRequests} Active Request(s)</span>
          </div>
        )}
      </div>

      {/* Stats Cards */}
      <section className="grid md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{stats.donorsFound}</div>
                <div className="text-sm text-gray-600">Available Donors</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-orange-50 to-yellow-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">{stats.activeRequests}</div>
                <div className="text-sm text-gray-600">Active Requests</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl flex items-center justify-center">
                <AlertCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.totalRequests}</div>
                <div className="text-sm text-gray-600">Total Requests</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">{stats.avgResponseTime}</div>
                <div className="text-sm text-gray-600">Avg Response</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Urgent Alert */}
      {hasUrgentRequests && (
        <section className="bg-gradient-to-r from-red-50 to-orange-50 rounded-2xl border-2 border-red-100 p-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-orange-500 rounded-full flex items-center justify-center">
              <AlertCircle className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div className="flex-1">
              <h3 className="text-lg font-bold text-red-900">Urgent Request Active</h3>
              <p className="text-red-700">You have active blood requests. Check your messages for donor responses.</p>
            </div>
            <Button asChild className="bg-red-600 hover:bg-red-700">
              <Link to="/chat">
                <MessageCircle className="h-4 w-4 mr-2" />
                Check Messages
              </Link>
            </Button>
          </div>
        </section>
      )}

      {/* Quick Actions */}
      <section className="grid md:grid-cols-2 gap-8">
        {/* Find Donors */}
        <Card className="border-0 shadow-xl bg-gradient-to-br from-blue-50 to-indigo-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                <Search className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-900">Find Donors</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <SearchDonors onOpenChat={(d) => setChatWith(d)} />
          </CardContent>
        </Card>

        {/* Emergency Request */}
        <Card className="border-0 shadow-xl bg-gradient-to-br from-red-50 to-rose-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-rose-500 rounded-xl flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
              <CardTitle className="text-2xl text-gray-900">Emergency Request</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            <p className="text-gray-600">
              Need blood urgently? Create a detailed request to notify all compatible donors in your area immediately.
            </p>
            
            <div className="space-y-4">
              <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border">
                <Clock className="h-5 w-5 text-orange-500" />
                <span className="text-sm text-gray-700">Instant notifications to nearby donors</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border">
                <MapPin className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-700">Location-based smart matching</span>
              </div>
              <div className="flex items-center space-x-3 p-3 bg-white rounded-lg border">
                <MessageCircle className="h-5 w-5 text-blue-500" />
                <span className="text-sm text-gray-700">Direct communication with donors</span>
              </div>
            </div>

            <Button asChild className="w-full bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white font-semibold py-3">
              <Link to="/request">
                <Heart className="h-4 w-4 mr-2" />
                Create Blood Request
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>
      <Map3D donors={mockUsers.filter(u=>u.role==="donor")} />

      {/* Secondary Actions */}
      <section className="grid md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-green-50 to-emerald-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <History className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Request History</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Track your blood requests, view fulfillment status, and manage ongoing communications.
            </p>
            <Button asChild variant="outline" className="w-full border-green-200 text-green-700 hover:bg-green-50">
              <Link to="/history">
                <History className="h-4 w-4 mr-2" />
                View History
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-purple-50 to-pink-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Messages</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Connect with donors who responded to your requests. Coordinate meetup details securely.
            </p>
            <Button asChild variant="outline" className="w-full border-purple-200 text-purple-700 hover:bg-purple-50">
              <Link to="/chat">
                <MessageCircle className="h-4 w-4 mr-2" />
                Open Chat
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-yellow-50 to-orange-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center">
                <Users className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Browse Donors</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Explore available donors in your area, view their profiles, and reach out directly.
            </p>
            <Button asChild variant="outline" className="w-full border-yellow-200 text-yellow-700 hover:bg-yellow-50">
              <Link to="/donors">
                <Users className="h-4 w-4 mr-2" />
                Browse Donors
              </Link>
            </Button>
          </CardContent>
        </Card>
      </section>

      {/* Tips & Guidelines */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8 border border-blue-100">
        <div className="max-w-4xl mx-auto">
          <h3 className="text-2xl font-bold text-gray-900 mb-6 text-center">Tips for Successful Blood Requests</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mx-auto">
                <Clock className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-blue-900">Be Specific</h4>
              <p className="text-blue-700 text-sm">Include exact blood type, location, and urgency level in your requests.</p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mx-auto">
                <MessageCircle className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-green-900">Respond Quickly</h4>
              <p className="text-green-700 text-sm">Reply to donor messages promptly to coordinate donation appointments.</p>
            </div>
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-purple-500 rounded-full flex items-center justify-center mx-auto">
                <MapPin className="h-6 w-6 text-white" />
              </div>
              <h4 className="font-semibold text-purple-900">Meet Safely</h4>
              <p className="text-purple-700 text-sm">Always arrange to meet at official hospitals or donation centers.</p>
            </div>
          </div>
        </div>
      </section>

      {chatWith && user && (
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