import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { collection, getDocs, onSnapshot, query, deleteDoc, doc, updateDoc, addDoc, serverTimestamp, where } from "firebase/firestore";
import { db, rtdb } from "@/lib/firebase";
import { ref, onValue } from "firebase/database";
import { UserProfile } from "@/context/AuthContext";
import { Users, FileText, Heart, TrendingUp, Shield, AlertTriangle, CheckCircle, Clock, Edit, Trash2, Plus, MessageCircle } from "lucide-react";
import { toast } from "sonner";

interface BloodRequest {
  id: string;
  additionalNotes: string;
  bloodGroup: string;
  city: string;
  createdAt: any;
  hospitalName: string;
  lat: number;
  lng: number;
  patientName: string;
  phone: string;
  requesterId: string;
  requesterName: string;
  requiredDate: string;
  status: string;
  updatedAt: any;
  urgencyLevel: string;
}

interface Donation {
  id: string;
  bloodGroup: string;
  createdAt: any;
  donationDate: string;
  donorId: string;
  donorName: string;
  hospitalName: string;
  notes: string;
  requestId: string;
  status: string;
}

interface UserChat {
  id: string;
  chatId: string;
  lastMessage: string;
  lastMessageAt: number;
  peerName: string;
  peerUid: string;
  unreadCount: number;
  userId: string;
}
interface Testimonial {
  id: string;
  message: string;
  rating: number;
  userId: string;
  userName?: string;
  createdAt: any;
}
export default function AdminDashboard() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [bloodRequests, setBloodRequests] = useState<BloodRequest[]>([]);
  const [donations, setDonations] = useState<Donation[]>([]);
  const [userChats, setUserChats] = useState<UserChat[]>([]);
  const [activeTab, setActiveTab] = useState<"users" | "requests" | "donations" | "chats" | "testimonials">("users");
  const [showModal, setShowModal] = useState(false);
  const [modalType, setModalType] = useState<"create" | "edit">("create");
  const [editingItem, setEditingItem] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  // Form states
  const [userForm, setUserForm] = useState({
    name: '',
    role: 'recipient' as 'donor' | 'recipient' | 'admin',
    bloodGroup: '',
    city: '',
    phone: '',
    available: true
  });

  const [requestForm, setRequestForm] = useState({
    patientName: '',
    bloodGroup: '',
    city: '',
    hospitalName: '',
    phone: '',
    requesterName: '',
    requiredDate: '',
    urgencyLevel: 'normal',
    additionalNotes: '',
    status: 'active'
  });
  // Fetch testimonials
  // Fetch testimonials with user names
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "testimonials"));
    const unsub = onSnapshot(q, (snap) => {
      const testimonialData = snap.docs.map((doc) => {
        const data = doc.data() as Testimonial;
        const user = users.find((u) => u.uid === data.userId);
        return {
          id: doc.id,
          ...data,
          userName: user ? user.name : "Unknown User",
        };
      });
      setTestimonials(testimonialData as Testimonial[]);
    });
    return () => unsub();
  }, [users]); // 👈 depends on users


  // Fetch users
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "users"));
    const unsub = onSnapshot(q, (snap) => {
      const userData = snap.docs.map((doc) => ({
        ...doc.data(),
        id: doc.id,
        uid: doc.id
      }) as UserProfile);
      setUsers(userData);
    });
    return () => unsub();
  }, []);

  // Fetch blood requests
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "bloodRequests"));
    const unsub = onSnapshot(q, (snap) => {
      const requestData = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      })) as BloodRequest[];
      setBloodRequests(requestData);
    });
    return () => unsub();
  }, []);

  // Fetch donations
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "donations"));
    const unsub = onSnapshot(q, (snap) => {
      const donationData = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      })) as Donation[];
      setDonations(donationData);
    });
    return () => unsub();
  }, []);

  // Fetch user chats
  useEffect(() => {
    if (!db) return;
    const q = query(collection(db, "userChats"));
    const unsub = onSnapshot(q, (snap) => {
      const chatData = snap.docs.map((doc) => ({
        id: doc.id,
        ...doc.data()
      })) as UserChat[];
      setUserChats(chatData);
    });
    return () => unsub();
  }, []);

  const stats = useMemo(() => ({
    totalUsers: users.length,
    totalRequests: bloodRequests.length,
    totalDonations: donations.length,
    totalChats: userChats.length,
    activeDonors: users.filter(u => u.role === "donor" && u.available).length,
    urgentRequests: bloodRequests.filter(r => r.urgencyLevel === 'critical' || r.urgencyLevel === 'high').length,
    recentActivity: donations.filter(d => {
      const donationTime = d.createdAt?.toDate ? d.createdAt.toDate() : new Date(d.createdAt);
      return Date.now() - donationTime.getTime() < 7 * 24 * 60 * 60 * 1000;
    }).length
  }), [users, bloodRequests, donations, userChats]);

  // CRUD Operations
  const handleDelete = async (id: string, collection: string) => {
    if (!confirm("Are you sure you want to delete this item?")) return;

    try {
      await deleteDoc(doc(db, collection, id));
      toast.success("Item deleted successfully");
    } catch (error) {
      console.error("Error deleting item:", error);
      toast.error("Failed to delete item");
    }
  };

  const handleEdit = (item: any, type: string) => {
    setEditingItem(item);
    setModalType("edit");

    if (type === "user") {
      setUserForm({
        name: item.name || '',
        role: item.role || 'recipient',
        bloodGroup: item.bloodGroup || '',
        city: item.city || '',
        phone: item.phone || '',
        available: item.available !== false
      });
    } else if (type === "request") {
      setRequestForm({
        patientName: item.patientName || '',
        bloodGroup: item.bloodGroup || '',
        city: item.city || '',
        hospitalName: item.hospitalName || '',
        phone: item.phone || '',
        requesterName: item.requesterName || '',
        requiredDate: item.requiredDate || '',
        urgencyLevel: item.urgencyLevel || 'normal',
        additionalNotes: item.additionalNotes || '',
        status: item.status || 'active'
      });
    }

    setShowModal(true);
  };



  const toggleUserStatus = async (user: UserProfile) => {
    try {
      const newStatus = !user.available;
      await updateDoc(doc(db, "users", user.uid), {
        available: newStatus,
        updatedAt: serverTimestamp()
      });
      toast.success(`User ${newStatus ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      console.error("Error updating user status:", error);
      toast.error("Failed to update user status");
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "N/A";
    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString();
    } catch {
      return "Invalid Date";
    }
  };

  return (
    <div className="container py-10 space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            Admin Dashboard
          </h1>
          <p className="text-gray-600 mt-2">Monitor platform activity and manage all data</p>
        </div>
        <div className="flex items-center space-x-2">
          <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-sm font-medium text-gray-700">System Online</span>
        </div>
      </div>

      {/* Stats Cards */}
      <section className="grid md:grid-cols-4 gap-6">
        {[
          {
            label: "Total Users",
            value: stats.totalUsers,
            icon: Users,
            color: "from-blue-500 to-cyan-500",
            subtext: `${stats.activeDonors} active donors`
          },
          {
            label: "Blood Requests",
            value: stats.totalRequests,
            icon: FileText,
            color: "from-orange-500 to-yellow-500",
            subtext: `${stats.urgentRequests} urgent`
          },
          {
            label: "Donations",
            value: stats.totalDonations,
            icon: Heart,
            color: "from-red-500 to-pink-500",
            subtext: `${stats.recentActivity} this week`
          },
          {
            label: "Chat Sessions",
            value: stats.totalChats,
            icon: MessageCircle,
            color: "from-green-500 to-emerald-500",
            subtext: "Active conversations"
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
              <div className="text-xs text-gray-500 mt-1">{stat.subtext}</div>
            </CardContent>
          </Card>
        ))}
      </section>

      {/* Tab Navigation */}
      <section className="flex justify-center">
        <div className="inline-flex bg-gray-100 rounded-lg p-1 shadow-inner">
          {[
            { key: "users", label: "Users", icon: Users },
            { key: "requests", label: "Blood Requests", icon: FileText },
            { key: "donations", label: "Donations", icon: Heart },
            { key: "chats", label: "Chats", icon: MessageCircle },
            { key: "testimonials", label: "Testimonials", icon: FileText },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center space-x-2 ${activeTab === tab.key
                ? "bg-white text-blue-600 shadow-sm"
                : "text-gray-600 hover:text-gray-900"
                }`}
              onClick={() => setActiveTab(tab.key as any)}
            >
              <tab.icon className="h-4 w-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </section>



      {/* Data Tables */}
      <section>
        {activeTab === "users" && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 border-b">
              <div className="flex items-center space-x-3">
                <Users className="h-5 w-5 text-blue-600" />
                <CardTitle className="text-xl">User Management ({users.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Blood Type</TableHead>
                      <TableHead>Location</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user.uid} className="hover:bg-gray-50">
                        <TableCell>
                          <div className="flex items-center space-x-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold ${user.role === 'donor' ? 'bg-red-500' : user.role === 'admin' ? 'bg-purple-500' : 'bg-blue-500'
                              }`}>
                              {(user.name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <div className="font-medium">{user.name || 'Unknown'}</div>
                              <div className="text-xs text-gray-500">{user.uid.slice(0, 8)}...</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-semibold ${user.role === 'donor' ? 'bg-red-100 text-red-800' :
                            user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                            {user.role}
                          </span>
                        </TableCell>
                        <TableCell>
                          {user.bloodGroup ? (
                            <span className="px-2 py-1 bg-red-50 text-red-700 rounded font-bold">
                              {user.bloodGroup}
                            </span>
                          ) : '-'}
                        </TableCell>
                        <TableCell>{user.city || '-'}</TableCell>
                        <TableCell>{user.phone || '-'}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${user.available ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                            }`}>
                            {user.available ? 'Active' : 'Inactive'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(user, "user")}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant={user.available ? "destructive" : "default"}
                              onClick={() => toggleUserStatus(user)}
                            >
                              {user.available ? 'Deactivate' : 'Activate'}
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "requests" && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-orange-50 to-yellow-50 border-b">
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-orange-600" />
                <CardTitle className="text-xl">Blood Requests ({bloodRequests.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Blood Type</TableHead>
                      <TableHead>Hospital</TableHead>
                      <TableHead>City</TableHead>
                      <TableHead>Urgency</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {bloodRequests.map((request) => (
                      <TableRow key={request.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div>
                            <div className="font-medium">{request.patientName}</div>
                            <div className="text-xs text-gray-500">{request.requesterName}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-red-50 text-red-700 rounded font-bold">
                            {request.bloodGroup}
                          </span>
                        </TableCell>
                        <TableCell>{request.hospitalName}</TableCell>
                        <TableCell>{request.city}</TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${request.urgencyLevel === 'critical' ? 'bg-red-100 text-red-800' :
                            request.urgencyLevel === 'high' ? 'bg-orange-100 text-orange-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                            {request.urgencyLevel}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${request.status === 'completed' ? 'bg-green-100 text-green-800' :
                            request.status === 'donated' ? 'bg-blue-100 text-blue-800' :
                              'bg-yellow-100 text-yellow-800'
                            }`}>
                            {request.status}
                          </span>
                        </TableCell>
                        <TableCell>{formatDate(request.createdAt)}</TableCell>
                        <TableCell>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleEdit(request, "request")}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => handleDelete(request.id, "bloodRequests")}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "donations" && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-red-50 to-pink-50 border-b">
              <div className="flex items-center space-x-3">
                <Heart className="h-5 w-5 text-red-600" />
                <CardTitle className="text-xl">Donations ({donations.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead>Donor</TableHead>
                      <TableHead>Blood Type</TableHead>
                      <TableHead>Hospital</TableHead>
                      <TableHead>Donation Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {donations.map((donation) => (
                      <TableRow key={donation.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div>
                            <div className="font-medium">{donation.donorName}</div>
                            <div className="text-xs text-gray-500">{donation.donorId.slice(0, 8)}...</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-red-50 text-red-700 rounded font-bold">
                            {donation.bloodGroup}
                          </span>
                        </TableCell>
                        <TableCell>{donation.hospitalName}</TableCell>
                        <TableCell>{new Date(donation.donationDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                            {donation.status}
                          </span>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{donation.notes}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(donation.id, "donations")}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "chats" && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-green-50 to-emerald-50 border-b">
              <div className="flex items-center space-x-3">
                <MessageCircle className="h-5 w-5 text-green-600" />
                <CardTitle className="text-xl">Chat Sessions ({userChats.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead>Chat ID</TableHead>
                      <TableHead>Participants</TableHead>
                      <TableHead>Last Message</TableHead>
                      <TableHead>Last Active</TableHead>
                      <TableHead>Unread Count</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userChats.map((chat) => (
                      <TableRow key={chat.id} className="hover:bg-gray-50">
                        <TableCell className="font-mono text-xs">{chat.chatId.slice(0, 20)}...</TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{chat.peerName}</div>
                            <div className="text-xs text-gray-500">{chat.userId.slice(0, 8)}...</div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{chat.lastMessage}</TableCell>
                        <TableCell>{new Date(chat.lastMessageAt).toLocaleDateString()}</TableCell>
                        <TableCell>
                          {chat.unreadCount > 0 && (
                            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                              {chat.unreadCount}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(chat.id, "userChats")}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "testimonials" && (
          <Card className="border-0 shadow-lg">
            <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
              <div className="flex items-center space-x-3">
                <FileText className="h-5 w-5 text-purple-600" />
                <CardTitle className="text-xl">Testimonials ({testimonials.length})</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead>User</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Rating</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {testimonials.map((t) => (
                      <TableRow key={t.id} className="hover:bg-gray-50">
                        <TableCell>
                          <div>
                            <div className="font-medium">{t.userName || "Unknown User"}</div>
                            <div className="text-xs text-gray-500">{t.userId?.slice(0, 8)}...</div>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">{t.message}</TableCell>
                        <TableCell>
                          {[1, 2, 3, 4, 5].map((star) => (
                            <span
                              key={star}
                              className={`text-lg ${star <= (t.rating || 0) ? "text-yellow-400" : "text-gray-300"
                                }`}
                            >
                              ★
                            </span>
                          ))}
                        </TableCell>
                        <TableCell>{formatDate(t.createdAt)}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(t.id, "testimonials")}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        )}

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