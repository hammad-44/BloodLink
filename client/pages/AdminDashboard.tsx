import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { collection, getDocs, onSnapshot, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { UserProfile } from "@/context/AuthContext";
import { mockUsers, mockRequests, mockDonations } from "@/lib/mock";
import { Users, FileText, Heart, TrendingUp, Shield, AlertTriangle, CheckCircle, Clock } from "lucide-react";

export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [requests, setRequests] = useState(mockRequests);
  const [donations, setDonations] = useState(mockDonations);

  useEffect(() => {
    if (!db) {
      setUsers(mockUsers);
      return;
    }
    const q = query(collection(db, "users"));
    const unsub = onSnapshot(q, (snap) => {
      setUsers(snap.docs.map((d) => d.data() as UserProfile));
    });
    return () => unsub();
  }, []);

  const stats = useMemo(() => ({
    totalUsers: users.length,
    totalRequests: requests.length,
    totalDonations: donations.length,
    activeDonors: users.filter(u => u.role === "donor" && u.available).length,
    recentActivity: donations.filter(d => Date.now() - new Date(d.date).getTime() < 7 * 24 * 60 * 60 * 1000).length
  }), [users, requests, donations]);

  const toggleBlock = async (u: UserProfile) => {
    setUsers((arr) => arr.map((x) => x.uid === u.uid ? { ...x, blocked: !x["blocked" as any] } as any : x));
  };

  return (
    <div className="container py-10 space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Monitor platform activity and manage users</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-gray-700">System Online</span>
        </div>
      </div>

      {/* Stats Cards */}
      <section className="grid md:grid-cols-5 gap-6">
        {[
          {
            label: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            color: "from-blue-500 to-cyan-500",
            change: "+12%",
            changeType: "increase"
          },
          {
            label: "Active Donors",
            value: stats.activeDonors,
            icon: Heart,
            color: "from-red-500 to-pink-500",
            change: "+8%",
            changeType: "increase"
          },
          {
            label: "Total Requests",
            value: stats.totalRequests,
            icon: FileText,
            color: "from-orange-500 to-yellow-500",
            change: "+25%",
            changeType: "increase"
          },
          {
            label: "Donations",
            value: stats.totalDonations,
            icon: CheckCircle,
            color: "from-green-500 to-emerald-500",
            change: "+15%",
            changeType: "increase"
          },
          {
            label: "This Week",
            value: stats.recentActivity,
            icon: TrendingUp,
            color: "from-purple-500 to-violet-500",
            change: "Active",
            changeType: "neutral"
          }
        ].map((stat, i) => (
          <Card key={i} className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-shadow">
            <div className={`absolute inset-0 bg-gradient-to-r ${stat.color} opacity-5`}></div>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-gray-600">{stat.label}</CardTitle>
              <div className={`w-8 h-8 bg-gradient-to-r ${stat.color} rounded-lg flex items-center justify-center`}>
                <stat.icon className="h-4 w-4 text-white" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-gray-900">{stat.value}</div>
              <div className={`text-xs flex items-center space-x-1 mt-1 ${stat.changeType === 'increase' ? 'text-green-600' :
                  stat.changeType === 'decrease' ? 'text-red-600' : 'text-blue-600'
                }`}>
                <TrendingUp className="h-3 w-3" />
                <span>{stat.change}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Quick Actions */}
      <section className="bg-gradient-to-r from-gray-50 to-blue-50 rounded-2xl p-6 border">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          {/* Text */}
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Quick Actions</h2>
            <p className="text-gray-600 text-sm mt-1">
              Manage users and view detailed reports
            </p>
          </div>

          {/* Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 hover:bg-blue-50 w-full sm:w-auto"
            >
              <FileText className="h-4 w-4 mr-2" />
              Export Data
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-green-200 hover:bg-green-50 w-full sm:w-auto"
            >
              <Shield className="h-4 w-4 mr-2" />
              Security Logs
            </Button>
          </div>
        </div>
      </section>


      {/* Users Management */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
              <Users className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">User Management</h2>
          </div>
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full"></div>
              <span>{users.filter(u => !(u as any).blocked).length} Active</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-red-500 rounded-full"></div>
              <span>{users.filter(u => (u as any).blocked).length} Blocked</span>
            </div>
          </div>
        </div>

        <Card className="border-0 shadow-lg">
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-gray-50">
                  <TableRow>
                    <TableHead className="font-semibold">User</TableHead>
                    <TableHead className="font-semibold">Role</TableHead>
                    <TableHead className="font-semibold">Blood Type</TableHead>
                    <TableHead className="font-semibold">Location</TableHead>
                    <TableHead className="font-semibold">Contact</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="text-right font-semibold">Action</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow key={u.uid} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${u.role === 'donor' ? 'bg-red-500' : u.role === 'admin' ? 'bg-purple-500' : 'bg-blue-500'
                            }`}>
                            {(u.name || u.uid).charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{u.name || u.uid}</div>
                            <div className="text-xs text-gray-500">{u.uid.slice(0, 8)}...</div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${u.role === 'donor' ? 'bg-red-100 text-red-800' :
                            u.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                          }`}>
                          {u.role}
                        </span>
                      </TableCell>
                      <TableCell>
                        {u.bloodGroup ? (
                          <span className="px-2 py-1 bg-red-50 text-red-700 rounded font-bold text-sm">
                            {u.bloodGroup}
                          </span>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </TableCell>
                      <TableCell className="text-gray-700">{u.city || "-"}</TableCell>
                      <TableCell className="text-gray-700">{u.phone || "-"}</TableCell>
                      <TableCell>
                        {(u as any).blocked ? (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Blocked
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                            <CheckCircle className="h-3 w-3 mr-1" />
                            Active
                          </span>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant={(u as any).blocked ? "outline" : "destructive"}
                          onClick={() => toggleBlock(u)}
                          className="transition-all duration-200"
                        >
                          {(u as any).blocked ? "Unblock" : "Block"}
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Requests & Donations */}
      <section className="grid md:grid-cols-2 gap-8">
        {/* Recent Requests */}
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center">
              <FileText className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Recent Requests</h2>
          </div>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gradient-to-r from-orange-50 to-yellow-50">
                    <TableRow>
                      <TableHead className="font-semibold">Patient</TableHead>
                      <TableHead className="font-semibold">Blood</TableHead>
                      <TableHead className="font-semibold">Location</TableHead>
                      <TableHead className="font-semibold">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {requests.map((r) => (
                      <TableRow key={r.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="font-medium text-gray-900">{r.patientName}</div>
                          <div className="text-xs text-gray-500">
                            {new Date(r.date).toLocaleDateString()}
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-red-50 text-red-700 rounded font-bold">
                            {r.bloodGroup}
                          </span>
                        </TableCell>
                        <TableCell className="text-gray-700">{r.city}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${r.status === 'urgent' ? 'bg-red-100 text-red-800' :
                              r.status === 'completed' ? 'bg-green-100 text-green-800' :
                                'bg-yellow-100 text-yellow-800'
                            }`}>
                            {r.status}
                          </span>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Donations */}
        <div className="space-y-4">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
              <Heart className="h-4 w-4 text-white" />
            </div>
            <h2 className="text-xl font-semibold text-gray-900">Recent Donations</h2>
          </div>

          <Card className="border-0 shadow-lg">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gradient-to-r from-green-50 to-emerald-50">
                    <TableRow>
                      <TableHead className="font-semibold">Donor</TableHead>
                      <TableHead className="font-semibold">Recipient</TableHead>
                      <TableHead className="font-semibold">Blood</TableHead>
                      <TableHead className="font-semibold">Date</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {donations.map((d) => (
                      <TableRow key={d.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="font-medium text-gray-900">{d.donorId}</div>
                        </TableCell>
                        <TableCell className="text-gray-700">{d.recipientId}</TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-green-50 text-green-700 rounded font-bold">
                            {d.bloodGroup}
                          </span>
                        </TableCell>
                        <TableCell className="text-gray-700">
                          {new Date(d.date).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* System Health */}
      <section className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
              <Shield className="h-4 w-4 text-white" />
            </div>
            <div>
              <h3 className="font-semibold text-blue-900">System Health</h3>
              <p className="text-blue-700 text-sm">All services running normally</p>
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-blue-800">Database: Online</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-blue-800">Chat: Active</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}