import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { mockDonations, mockRequests } from "@/lib/mock";
import { Heart, FileText, Calendar, MapPin, User, Clock, CheckCircle, AlertCircle, XCircle } from "lucide-react";
import { collection, query, where, onSnapshot, orderBy } from "firebase/firestore";
import { db } from "@/lib/firebase";

interface HistoryStats {
  totalDonations: number;
  totalRequests: number;
  completedRequests: number;
  livesImpacted: number;
  lastActivity: Date | null;
}

export default function HistoryPage() {
  const { user, profile } = useAuth();
  const [view, setView] = useState<"donations" | "requests">("donations");
  const [donations, setDonations] = useState(mockDonations);
  const [requests, setRequests] = useState(mockRequests);
  const [stats, setStats] = useState<HistoryStats>({
    totalDonations: 0,
    totalRequests: 0,
    completedRequests: 0,
    livesImpacted: 0,
    lastActivity: null
  });

  useEffect(() => {
    if (profile?.role === "recipient") setView("requests");
  }, [profile?.role]);

  useEffect(() => {
    if (!user) return;

    // Try to load from Firebase, fallback to mock data
    if (db) {
      const donationsQuery = query(
        collection(db, "donations"),
        where("donorId", "==", user.uid),
        orderBy("createdAt", "desc")
      );
      
      const requestsQuery = query(
        collection(db, "bloodRequests"),
        where("requesterId", "==", user.uid),
        orderBy("createdAt", "desc")
      );

      const unsubDonations = onSnapshot(donationsQuery, (snapshot) => {
        const donationData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (donationData.length > 0) {
          setDonations(donationData as any);
        }
      });

      const unsubRequests = onSnapshot(requestsQuery, (snapshot) => {
        const requestData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        if (requestData.length > 0) {
          setRequests(requestData as any);
        }
      });

      return () => {
        unsubDonations();
        unsubRequests();
      };
    }

    // Calculate stats from mock data
    const userDonations = mockDonations.filter(d => d.donorId === user.uid);
    const userRequests = mockRequests.filter(r => r.recipientId === user.uid);
    const completedRequests = userRequests.filter(r => r.status === 'completed').length;
    
    setStats({
      totalDonations: userDonations.length,
      totalRequests: userRequests.length,
      completedRequests,
      livesImpacted: userDonations.length * 3, // Each donation can help up to 3 people
      lastActivity: userDonations.length > 0 ? new Date(userDonations[0].date) : null
    });
  }, [user]);

  if (!user) {
    return (
      <div className="container py-12">
        <div className="max-w-md mx-auto text-center space-y-6">
          <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-rose-500 rounded-full flex items-center justify-center mx-auto">
            <Heart className="h-8 w-8 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Sign in Required</h2>
            <p className="text-gray-600">Please login to view your donation and request history.</p>
          </div>
        </div>
      </div>
    );
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'urgent':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <Clock className="h-4 w-4 text-yellow-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'urgent':
        return 'bg-red-100 text-red-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-yellow-100 text-yellow-800';
    }
  };

  return (
    <div className="container py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
            Activity History
          </h1>
          <p className="text-gray-600">
            {profile?.role === 'donor' ? 'Track your donations and impact' : 'Monitor your blood requests and responses'}
          </p>
        </div>
      </div>

      {/* Stats Cards */}
      <section className="grid md:grid-cols-4 gap-6">
        <Card className="border-0 shadow-lg bg-gradient-to-br from-red-50 to-rose-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-red-600">
                  {profile?.role === 'donor' ? stats.totalDonations : stats.totalRequests}
                </div>
                <div className="text-sm text-gray-600">
                  Total {profile?.role === 'donor' ? 'Donations' : 'Requests'}
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-rose-500 rounded-xl flex items-center justify-center">
                {profile?.role === 'donor' ? <Heart className="h-6 w-6 text-white" /> : <FileText className="h-6 w-6 text-white" />}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-green-50 to-emerald-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {profile?.role === 'donor' ? stats.livesImpacted : stats.completedRequests}
                </div>
                <div className="text-sm text-gray-600">
                  {profile?.role === 'donor' ? 'Lives Impacted' : 'Completed'}
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <CheckCircle className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-blue-50 to-cyan-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  {stats.lastActivity ? Math.floor((Date.now() - stats.lastActivity.getTime()) / (1000 * 60 * 60 * 24)) : 0}
                </div>
                <div className="text-sm text-gray-600">Days Since Last</div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <Calendar className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-0 shadow-lg bg-gradient-to-br from-purple-50 to-pink-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {profile?.role === 'donor' ? '90' : stats.totalRequests > 0 ? '24h' : '0'}
                </div>
                <div className="text-sm text-gray-600">
                  {profile?.role === 'donor' ? 'Day Recovery' : 'Avg Response'}
                </div>
              </div>
              <div className="w-12 h-12 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <Clock className="h-6 w-6 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* View Toggle */}
      <section className="flex justify-center">
        <div className="inline-flex bg-gray-100 rounded-lg p-1 shadow-inner">
          <button 
            className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center space-x-2 ${
              view === "donations" 
                ? "bg-white text-red-600 shadow-sm" 
                : "text-gray-600 hover:text-gray-900"
            }`} 
            onClick={() => setView("donations")}
          >
            <Heart className="h-4 w-4" />
            <span>Donations</span>
          </button>
          <button 
            className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center space-x-2 ${
              view === "requests" 
                ? "bg-white text-blue-600 shadow-sm" 
                : "text-gray-600 hover:text-gray-900"
            }`} 
            onClick={() => setView("requests")}
          >
            <FileText className="h-4 w-4" />
            <span>Requests</span>
          </button>
        </div>
      </section>

      {/* History Tables */}
      {view === "donations" ? (
        <Card className="border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-red-50 to-rose-50 border-b">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-red-500 to-rose-500 rounded-xl flex items-center justify-center">
                <Heart className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Your Donation History</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="font-semibold">Donation ID</TableHead>
                    <TableHead className="font-semibold">Recipient</TableHead>
                    <TableHead className="font-semibold">Blood Type</TableHead>
                    <TableHead className="font-semibold">Date</TableHead>
                    <TableHead className="font-semibold">Location</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donations.filter((d) => d.donorId === user.uid).map((d, index) => (
                    <TableRow key={d.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-gray-900">
                        #{d.id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <User className="h-3 w-3 text-white" />
                          </div>
                          <span>{d.recipientId}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-red-50 text-red-700 rounded font-bold">
                          {d.bloodGroup}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>{new Date(d.date).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">City Hospital</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Completed
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {donations.filter((d) => d.donorId === user.uid).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        <Heart className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                        No donations recorded yet. Start saving lives by donating blood!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card className="border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Your Blood Requests</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="font-semibold">Request ID</TableHead>
                    <TableHead className="font-semibold">Patient Name</TableHead>
                    <TableHead className="font-semibold">Blood Type</TableHead>
                    <TableHead className="font-semibold">Location</TableHead>
                    <TableHead className="font-semibold">Date Created</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.filter((r) => r.recipientId === user.uid).map((r) => (
                    <TableRow key={r.id} className="hover:bg-gray-50">
                      <TableCell className="font-medium text-gray-900">
                        #{r.id.slice(0, 8)}...
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                            <User className="h-3 w-3 text-white" />
                          </div>
                          <span className="font-medium">{r.patientName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="px-2 py-1 bg-blue-50 text-blue-700 rounded font-bold">
                          {r.bloodGroup}
                        </span>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <MapPin className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">{r.city}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>{new Date(r.date).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(r.status)}`}>
                          {getStatusIcon(r.status)}
                          <span className="ml-1 capitalize">{r.status}</span>
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {requests.filter((r) => r.recipientId === user.uid).length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                        No blood requests created yet. Create a request to find donors in your area.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Impact Summary */}
      {profile?.role === 'donor' && stats.totalDonations > 0 && (
        <section className="bg-gradient-to-r from-red-50 to-rose-50 rounded-2xl p-8 border border-red-100">
          <div className="max-w-4xl mx-auto text-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-r from-red-500 to-rose-500 rounded-full flex items-center justify-center mx-auto">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900">Your Life-Saving Impact</h3>
            <p className="text-gray-700 leading-relaxed max-w-2xl mx-auto">
              Through your {stats.totalDonations} donation{stats.totalDonations !== 1 ? 's' : ''}, you've potentially helped save up to{' '}
              <span className="font-bold text-red-600">{stats.livesImpacted} lives</span>. Each donation can be separated into 
              different components (red cells, plasma, platelets) to help multiple patients.
            </p>
            <div className="text-sm text-gray-500 mt-4">
              Thank you for being a lifesaver in your community!
            </div>
          </div>
        </section>
      )}
    </div>
  );
}