import DashboardPanel from "@/components/DashboardPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Heart, History, Users, Calendar, Award, TrendingUp, MapPin, MessageCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { mockDonations } from "@/lib/mock";

export default function DonorDashboard() {
  const { user, profile } = useAuth();
  const [stats, setStats] = useState({
    totalDonations: 0,
    nextEligibleDate: null as Date | null,
    livesImpacted: 0,
    responseTime: "2 mins"
  });

  useEffect(() => {
    // Calculate donor stats
    const userDonations = mockDonations.filter(d => d.donorId === user?.uid);
    const totalDonations = userDonations.length;
    const livesImpacted = totalDonations * 3; // Each donation can help up to 3 people
    
    let nextEligibleDate = null;
    if (profile?.lastDonatedAt) {
      const lastDate = new Date(profile.lastDonatedAt);
      nextEligibleDate = new Date(lastDate.getTime() + 90 * 24 * 60 * 60 * 1000);
    }

    setStats({
      totalDonations,
      nextEligibleDate,
      livesImpacted,
      responseTime: "2 mins"
    });
  }, [user?.uid, profile?.lastDonatedAt]);

  const isAvailableNow = profile?.available && (!stats.nextEligibleDate || stats.nextEligibleDate <= new Date());

  return (
    <div className="container py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">
            Donor Dashboard
          </h1>
          <p className="text-gray-600">Welcome back, {profile?.name || 'Donor'}! Ready to save lives today?</p>
        </div>
        <div className={`flex items-center space-x-2 px-4 py-2 rounded-full border ${
          isAvailableNow ? 'bg-green-50 border-green-200' : 'bg-yellow-50 border-yellow-200'
        }`}>
          <div className={`w-3 h-3 rounded-full ${
            isAvailableNow ? 'bg-green-500 animate-pulse' : 'bg-yellow-500'
          }`}></div>
          <span className={`text-sm font-semibold ${
            isAvailableNow ? 'text-green-800' : 'text-yellow-800'
          }`}>
            {isAvailableNow ? 'Available' : 'Recovery Period'}
          </span>
        </div>
      </div>

      {/* Stats Cards */}
      <section className="grid md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-rose-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-red-600">{stats.totalDonations}</div>
                <div className="text-sm text-gray-600">Total Donations</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-rose-500 rounded-xl flex items-center justify-center">
                <Heart className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">{stats.livesImpacted}</div>
                <div className="text-sm text-gray-600">Lives Impacted</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <Users className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">{stats.responseTime}</div>
                <div className="text-sm text-gray-600">Avg Response</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <TrendingUp className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {stats.nextEligibleDate && stats.nextEligibleDate > new Date() 
                    ? Math.ceil((stats.nextEligibleDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
                    : '0'
                  }
                </div>
                <div className="text-sm text-gray-600">Days Until Eligible</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Main Dashboard Panel */}
      <section className="space-y-6">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
            <Users className="h-5 w-5 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Profile Management</h2>
        </div>
        <DashboardPanel />
      </section>

      {/* Quick Actions */}
      <section className="grid md:grid-cols-3 gap-6">
        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-orange-50 to-yellow-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-xl flex items-center justify-center">
                <History className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Donation History</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              View your complete donation history, track recovery periods, and see your life-saving impact.
            </p>
            <Button asChild className="w-full bg-gradient-to-r from-orange-500 to-yellow-500 hover:from-orange-600 hover:to-yellow-600">
              <Link to="/history">
                <History className="h-4 w-4 mr-2" />
                View History
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-green-50 to-emerald-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <MessageCircle className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Active Chats</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-gray-600">
              Connect with recipients who need your blood type. Respond quickly to emergency requests.
            </p>
            <Button asChild variant="outline" className="w-full border-green-200 text-green-700 hover:bg-green-50">
              <Link to="/chat">
                <MessageCircle className="h-4 w-4 mr-2" />
                Open Messages
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-gradient-to-br from-purple-50 to-pink-50">
          <CardHeader className="pb-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Award className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Your Impact</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Progress to next milestone</span>
                <span className="text-sm font-semibold">{stats.totalDonations}/10</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${Math.min((stats.totalDonations / 10) * 100, 100)}%` }}
                ></div>
              </div>
            </div>
            <p className="text-xs text-gray-500 mt-2">
              {10 - stats.totalDonations > 0 ? `${10 - stats.totalDonations} more donations to earn "Hero" badge` : "🏆 Hero badge earned!"}
            </p>
          </CardContent>
        </Card>
      </section>

      {/* Availability Status */}
      <section className={`rounded-2xl p-8 border-2 ${
        isAvailableNow 
          ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200' 
          : 'bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200'
      }`}>
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className={`w-16 h-16 rounded-full flex items-center justify-center ${
              isAvailableNow ? 'bg-green-500' : 'bg-yellow-500'
            }`}>
              {isAvailableNow ? (
                <Heart className="h-8 w-8 text-white" />
              ) : (
                <Calendar className="h-8 w-8 text-white" />
              )}
            </div>
            <div>
              <h3 className={`text-2xl font-bold ${
                isAvailableNow ? 'text-green-900' : 'text-yellow-900'
              }`}>
                {isAvailableNow ? 'Ready to Donate!' : 'Recovery Period'}
              </h3>
              <p className={`${
                isAvailableNow ? 'text-green-700' : 'text-yellow-700'
              }`}>
                {isAvailableNow 
                  ? 'You can donate blood right now. Recipients in your area may contact you.'
                  : stats.nextEligibleDate 
                    ? `Next eligible date: ${stats.nextEligibleDate.toLocaleDateString()}`
                    : 'Please update your last donation date to track eligibility.'
                }
              </p>
            </div>
          </div>
          {isAvailableNow && (
            <div className="text-center">
              <div className="text-2xl font-bold text-green-800">Ready!</div>
              <div className="text-sm text-green-600">Visible to recipients</div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}