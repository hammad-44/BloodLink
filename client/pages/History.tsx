import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAuth } from "@/context/AuthContext";
import { Heart, FileText, Calendar, MapPin, User, Clock, CheckCircle, AlertCircle, XCircle, Plus, Hospital } from "lucide-react";
import { collection, query, where, onSnapshot, orderBy, addDoc, serverTimestamp, updateDoc, doc, getDocs } from "firebase/firestore";
import { db, rtdb } from "@/lib/firebase";
import { toast } from "sonner";
import { deleteDoc } from "firebase/firestore";
import { onValue, ref, remove } from "firebase/database";

interface HistoryStats {
  totalDonations: number;
  totalRequests: number;
  completedRequests: number;
  livesImpacted: number;
  lastActivity: Date | null;
}

interface BloodRequest {
  id: string;
  patientName: string;
  bloodGroup: string;
  city: string;
  hospitalName: string;
  phone: string;
  requesterName: string;
  requiredDate: string;
  status: string;
  urgencyLevel: string;
  createdAt: any;
}

interface Donation {
  id: string;
  donorId: string;
  requestId: string;
  bloodGroup: string;
  donationDate: string;
  hospitalName: string;
  notes: string;
  status: string;
  createdAt: any;
  // Related request data
  patientName?: string;
  requesterName?: string;
  city?: string;
}

export default function HistoryPage() {
  const { user, profile } = useAuth();
  const [view, setView] = useState<"donations" | "requests" | "testimonials">("donations");
  const [donations, setDonations] = useState<Donation[]>([]);
  const [requests, setRequests] = useState<BloodRequest[]>([]);
  const [activeRequests, setActiveRequests] = useState<BloodRequest[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [userTestimonials, setUserTestimonials] = useState<any[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTestimonial, setEditingTestimonial] = useState<any | null>(null);
  const [editMessage, setEditMessage] = useState("");
  const [editRating, setEditRating] = useState(0);

  const [stats, setStats] = useState<HistoryStats>({
    totalDonations: 0,
    totalRequests: 0,
    completedRequests: 0,
    livesImpacted: 0,
    lastActivity: null
  });

  // Add donation form state
  const [donationForm, setDonationForm] = useState({
    requestId: '',
    donationDate: new Date().toISOString().split('T')[0],
    hospitalName: '',
    notes: ''
  });

  useEffect(() => {
    if (!user || !db) return;

    const testimonialsQuery = query(
      collection(db, "testimonials"),
      where("userId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(testimonialsQuery, (snapshot) => {
      const data: any[] = [];
      snapshot.forEach((docSnap) => {
        data.push({ id: docSnap.id, ...docSnap.data() });
      });
      setUserTestimonials(data);
    });

    return () => unsubscribe();
  }, [user]);
  const handleDeleteTestimonial = async (id: string) => {
    try {
      await deleteDoc(doc(db, "testimonials", id));
      toast.success("Testimonial deleted!");
    } catch (err) {
      console.error("Error deleting testimonial:", err);
      toast.error("Failed to delete testimonial.");
    }
  };

  const handleUpdateTestimonial = async (id: string, newMessage: string, newRating: number) => {
    try {
      await updateDoc(doc(db, "testimonials", id), {
        message: newMessage,
        rating: newRating,
        updatedAt: serverTimestamp()
      });
      toast.success("Testimonial updated!");
    } catch (err) {
      console.error("Error updating testimonial:", err);
      toast.error("Failed to update testimonial.");
    }
  };


  useEffect(() => {
    if (profile?.role === "recipient") setView("requests");
  }, [profile?.role]);

  // Fetch user's donations
  useEffect(() => {
    if (!user || !db) return;

    const donationsQuery = query(
      collection(db, "donations"),
      where("donorId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(donationsQuery, async (snapshot) => {
      const donationData: Donation[] = [];

      for (const docSnapshot of snapshot.docs) {
        const data = docSnapshot.data();

        // Fetch related request data
        let requestData = {};
        if (data.requestId) {
          try {
            const requestQuery = query(
              collection(db, "bloodRequests"),
              where("__name__", "==", data.requestId)
            );
            const requestSnapshot = await getDocs(requestQuery);
            if (!requestSnapshot.empty) {
              const request = requestSnapshot.docs[0].data();
              requestData = {
                patientName: request.patientName,
                requesterName: request.requesterName,
                city: request.city
              };
            }
          } catch (error) {
            console.error("Error fetching request data:", error);
          }
        }

        donationData.push({
          id: docSnapshot.id,
          donorId: data.donorId,
          requestId: data.requestId,
          bloodGroup: data.bloodGroup,
          donationDate: data.donationDate,
          hospitalName: data.hospitalName,
          notes: data.notes,
          status: data.status || 'completed',
          createdAt: data.createdAt,
          ...requestData
        });
      }

      setDonations(donationData);
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch user's requests
  useEffect(() => {
    if (!user || !db) return;

    const requestsQuery = query(
      collection(db, "bloodRequests"),
      where("requesterId", "==", user.uid),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(requestsQuery, (snapshot) => {
      const requestData: BloodRequest[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        requestData.push({
          id: doc.id,
          patientName: data.patientName,
          bloodGroup: data.bloodGroup,
          city: data.city,
          hospitalName: data.hospitalName,
          phone: data.phone,
          requesterName: data.requesterName,
          requiredDate: data.requiredDate,
          status: data.status,
          urgencyLevel: data.urgencyLevel,
          createdAt: data.createdAt
        });
      });

      setRequests(requestData);
    });

    return () => unsubscribe();
  }, [user]);

  // Fetch active requests for donation modal
  useEffect(() => {
    if (!db || profile?.role !== 'donor') return;

    const activeRequestsQuery = query(
      collection(db, "bloodRequests"),
      where("status", "==", "active"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(activeRequestsQuery, (snapshot) => {
      const requestData: BloodRequest[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        requestData.push({
          id: doc.id,
          patientName: data.patientName,
          bloodGroup: data.bloodGroup,
          city: data.city,
          hospitalName: data.hospitalName,
          phone: data.phone,
          requesterName: data.requesterName,
          requiredDate: data.requiredDate,
          status: data.status,
          urgencyLevel: data.urgencyLevel,
          createdAt: data.createdAt
        });
      });

      setActiveRequests(requestData);
    });

    return () => unsubscribe();
  }, [profile]);

  // Calculate stats
  useEffect(() => {
    const completedRequests = requests.filter(r => r.status === 'completed').length;
    const lastDonation = donations.length > 0 ? donations[0].createdAt : null;
    const lastRequest = requests.length > 0 ? requests[0].createdAt : null;

    let lastActivity = null;
    if (lastDonation && lastRequest) {
      lastActivity = lastDonation.toDate() > lastRequest.toDate() ? lastDonation.toDate() : lastRequest.toDate();
    } else if (lastDonation) {
      lastActivity = lastDonation.toDate();
    } else if (lastRequest) {
      lastActivity = lastRequest.toDate();
    }

    setStats({
      totalDonations: donations.length,
      totalRequests: requests.length,
      completedRequests,
      livesImpacted: donations.length * 3,
      lastActivity
    });
  }, [donations, requests]);

  const handleAddDonation = async () => {
    if (!user || !donationForm.requestId) {
      toast.error("Please select a blood request");
      return;
    }

    setLoading(true);
    try {
      // Find the selected request
      const selectedRequest = activeRequests.find(r => r.id === donationForm.requestId);
      if (!selectedRequest) {
        toast.error("Selected request not found");
        return;
      }

      // Add donation record
      await addDoc(collection(db, "donations"), {
        donorId: user.uid,
        donorName: profile?.name || "Anonymous Donor",
        requestId: donationForm.requestId,
        bloodGroup: selectedRequest.bloodGroup,
        donationDate: donationForm.donationDate,
        hospitalName: donationForm.hospitalName || selectedRequest.hospitalName,
        notes: donationForm.notes,
        status: 'completed',
        createdAt: serverTimestamp()
      });

      // Update request status to 'donated'
      await updateDoc(doc(db, "bloodRequests", donationForm.requestId), {
        status: 'donated',
        updatedAt: serverTimestamp()
      });

      toast.success("Donation recorded successfully! The recipient has been notified.");

      // Reset form and close modal
      setDonationForm({
        requestId: '',
        donationDate: new Date().toISOString().split('T')[0],
        hospitalName: '',
        notes: ''
      });
      setShowAddModal(false);
    } catch (error) {
      console.error("Error adding donation:", error);
      toast.error("Failed to record donation");
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteRequest = async (requestId: string) => {
    if (!user) return;

    try {
      // ✅ Update in Firestore
      await updateDoc(doc(db, "bloodRequests", requestId), {
        status: 'completed',
        updatedAt: serverTimestamp()
      });

      // ✅ Update in Realtime Database
      if (rtdb) {
        const rtdbRequestsRef = ref(rtdb, "bloodRequests");
        const snapshot = await new Promise<any>((resolve) => {
          onValue(rtdbRequestsRef, resolve, { onlyOnce: true });
        });

        const rtdbRequests = snapshot.val() || {};

        Object.keys(rtdbRequests).forEach(async (rtdbKey) => {
          const rtdbRequest = rtdbRequests[rtdbKey];
          if (rtdbRequest.firestoreId === requestId || rtdbRequest.id === requestId) {
            await remove(ref(rtdb, `bloodRequests/${rtdbKey}`)); // ✅ delete instead of update
          }
        });
      }

      toast.success("Request marked as completed. Thank you for confirming!");
    } catch (error) {
      console.error("Error completing request:", error);
      toast.error("Failed to complete request");
    }
  };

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
      case 'donated':
        return <Heart className="h-4 w-4 text-blue-500" />;
      case 'active':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'cancelled':
        return <XCircle className="h-4 w-4 text-gray-500" />;
      default:
        return <AlertCircle className="h-4 w-4 text-red-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'donated':
        return 'bg-blue-100 text-blue-800';
      case 'active':
        return 'bg-yellow-100 text-yellow-800';
      case 'cancelled':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-red-100 text-red-800';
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

        {profile?.role === 'donor' && (
          <Button
            onClick={() => setShowAddModal(true)}
            className="bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white"
          >
            <Plus className="h-4 w-4 mr-2" />
            Record Donation
          </Button>
        )}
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
            className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center space-x-2 ${view === "donations"
              ? "bg-white text-red-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
              }`}
            onClick={() => setView("donations")}
          >
            <Heart className="h-4 w-4" />
            <span>Donations</span>
          </button>
          <button
            className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center space-x-2 ${view === "requests"
              ? "bg-white text-blue-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
              }`}
            onClick={() => setView("requests")}
          >
            <FileText className="h-4 w-4" />
            <span>Requests</span>
          </button>

          <button
            className={`px-6 py-3 rounded-md font-medium transition-all duration-200 flex items-center space-x-2 ${view === "testimonials"
              ? "bg-white text-purple-600 shadow-sm"
              : "text-gray-600 hover:text-gray-900"
              }`}
            onClick={() => setView("testimonials")}
          >
            <FileText className="h-4 w-4" />
            <span>Testimonials</span>
          </button>

        </div>
      </section>

      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Testimonial</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Message</Label>
              <Textarea
                value={editMessage}
                onChange={(e) => setEditMessage(e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Rating</Label>
              <div className="flex items-center space-x-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <span
                    key={star}
                    className={`cursor-pointer text-2xl ${star <= editRating ? "text-yellow-400" : "text-gray-300"
                      }`}
                    onClick={() => setEditRating(star)}
                  >
                    ★
                  </span>
                ))}
              </div>
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowEditModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={async () => {
                  if (editingTestimonial) {
                    await handleUpdateTestimonial(editingTestimonial.id, editMessage, editRating);
                    setShowEditModal(false);
                  }
                }}
                className="flex-1 bg-purple-600 hover:bg-purple-700 text-white"
              >
                Save Changes
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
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
                    <TableHead className="font-semibold">Patient Name</TableHead>
                    <TableHead className="font-semibold">Blood Type</TableHead>
                    <TableHead className="font-semibold">Donation Date</TableHead>
                    <TableHead className="font-semibold">Hospital</TableHead>
                    <TableHead className="font-semibold">Requester</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donations.map((d) => (
                    <TableRow key={d.id} className="hover:bg-gray-50">
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                            <User className="h-3 w-3 text-white" />
                          </div>
                          <span className="font-medium">{d.patientName || 'Unknown Patient'}</span>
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
                          <span>{new Date(d.donationDate).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Hospital className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">{d.hospitalName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className="text-gray-600">{d.requesterName || 'Unknown'}</span>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(d.status)}`}>
                          {getStatusIcon(d.status)}
                          <span className="ml-1 capitalize">{d.status}</span>
                        </span>
                      </TableCell>
                    </TableRow>
                  ))}
                  {donations.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">
                        <Heart className="h-8 w-8 mx-auto mb-2 text-gray-300" />
                        No donations recorded yet. Start saving lives by recording your donations!
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      ) : view === "testimonials" ? (
        <Card className="border-0 shadow-xl">
          <CardHeader className="bg-gradient-to-r from-purple-50 to-pink-50 border-b">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                <FileText className="h-5 w-5 text-white" />
              </div>
              <CardTitle className="text-xl">Your Testimonials</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex justify-center">
              <div className="w-full max-w-3xl">
                <Table>
                  <TableHeader className="bg-gray-50">
                    <TableRow>
                      <TableHead className="font-semibold">Message</TableHead>
                      <TableHead className="font-semibold">Rating</TableHead>
                      <TableHead className="font-semibold">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {userTestimonials.map((t) => (
                      <TableRow key={t.id} className="hover:bg-gray-50">
                        <TableCell>
                          <span className="text-gray-700">{t.message}</span>
                        </TableCell>
                        <TableCell>{"★".repeat(t.rating || 0)}</TableCell>
                        <TableCell className="space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingTestimonial(t);
                              setEditMessage(t.message);
                              setEditRating(t.rating);
                              setShowEditModal(true);
                            }}
                          >
                            Update
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteTestimonial(t.id)}
                          >
                            Delete
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                    {userTestimonials.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                          No testimonials yet. Share your experience from the homepage!
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>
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
                    <TableHead className="font-semibold">Patient Name</TableHead>
                    <TableHead className="font-semibold">Blood Type</TableHead>
                    <TableHead className="font-semibold">Hospital</TableHead>
                    <TableHead className="font-semibold">Required Date</TableHead>
                    <TableHead className="font-semibold">Status</TableHead>
                    <TableHead className="font-semibold">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((r) => (
                    <TableRow key={r.id} className="hover:bg-gray-50">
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
                          <Hospital className="h-4 w-4 text-gray-400" />
                          <span className="text-gray-600">{r.hospitalName}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-gray-400" />
                          <span>{new Date(r.requiredDate).toLocaleDateString()}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(r.status)}`}>
                          {getStatusIcon(r.status)}
                          <span className="ml-1 capitalize">{r.status}</span>
                        </span>
                      </TableCell>
                      <TableCell>
                        {r.status === 'donated' && (
                          <Button
                            size="sm"
                            onClick={() => handleCompleteRequest(r.id)}
                            className="bg-green-500 hover:bg-green-600 text-white"
                          >
                            Mark Complete
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {requests.length === 0 && (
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

      {/* Add Donation Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Record New Donation</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Select Blood Request</Label>
              <Select value={donationForm.requestId} onValueChange={(v) => setDonationForm({ ...donationForm, requestId: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a request to fulfill" />
                </SelectTrigger>
                <SelectContent className="max-h-60">
                  {activeRequests.map((request) => (
                    <SelectItem key={request.id} value={request.id}>
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-red-600">{request.bloodGroup}</span>
                        <span>-</span>
                        <span>{request.patientName}</span>
                        <span className="text-gray-500">({request.city})</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Donation Date</Label>
              <Input
                type="date"
                value={donationForm.donationDate}
                onChange={(e) => setDonationForm({ ...donationForm, donationDate: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <Label>Hospital/Center Name</Label>
              <Input
                value={donationForm.hospitalName}
                onChange={(e) => setDonationForm({ ...donationForm, hospitalName: e.target.value })}
                placeholder="Enter hospital name"
              />
            </div>

            <div className="space-y-2">
              <Label>Additional Notes (Optional)</Label>
              <Textarea
                value={donationForm.notes}
                onChange={(e) => setDonationForm({ ...donationForm, notes: e.target.value })}
                placeholder="Any additional information..."
                rows={3}
              />
            </div>

            <div className="flex space-x-3 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowAddModal(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddDonation}
                disabled={loading || !donationForm.requestId}
                className="flex-1 bg-red-500 hover:bg-red-600"
              >
                {loading ? "Recording..." : "Record Donation"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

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