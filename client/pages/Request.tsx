import { useState, useEffect, useMemo } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import SearchDonors from "@/components/SearchDonors";
import { matchDonors } from "@/lib/match";
import DonorCard from "@/components/DonorCard";
import { BloodGroup, UserProfile } from "@/context/AuthContext";
import { useAuth } from "@/context/AuthContext";
import ChatWindow from "@/components/ChatWindow";
import { pkCities } from "@/lib/pk-cities";
import { Search, Heart, MapPin, Clock, Shield, AlertCircle, User, Phone, Calendar, FileText, Hospital } from "lucide-react";
import { collection, addDoc, serverTimestamp, query, where, orderBy, limit, onSnapshot } from "firebase/firestore";
import { ref, push, set } from "firebase/database";
import { db, rtdb } from "@/lib/firebase";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

const bloodGroups: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

interface BloodRequest {
  patientName: string;
  bloodGroup: BloodGroup;
  city: string;
  phone: string;
  hospitalName: string;
  requiredDate: string;
  urgencyLevel: 'normal' | 'urgent' | 'critical';
  additionalNotes: string;
  lat?: number;
  lng?: number;
  requesterId: string;
  requesterName: string;
  status: 'active' | 'fulfilled' | 'expired';
}

interface FirestoreBloodRequest {
  id: string;
  additionalNotes: string;
  bloodGroup: string;
  city: string;
  createdAt: any; // Firestore timestamp
  hospitalName: string;
  lat: number;
  lng: number;
  patientName: string;
  phone: string;
  requesterId: string;
  requesterName: string;
  requiredDate: string;
  status: string;
  updatedAt: any; // Firestore timestamp
  urgencyLevel: string;
}

export default function RequestPage() {
  const [blood, setBlood] = useState<BloodGroup | undefined>();
  const [city, setCity] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const [communityRequests, setCommunityRequests] = useState<FirestoreBloodRequest[]>([]);
  const [requestsLoading, setRequestsLoading] = useState(true);
  const { user, profile } = useAuth();
  const [matches, setMatches] = useState<UserProfile[]>([]);
  const navigate = useNavigate();

  // City search states (same as auth page)
  const [cityQuery, setCityQuery] = useState("");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

  // Location states
  const [locationLoading, setLocationLoading] = useState(false);

  // Form state for blood request
  const [requestForm, setRequestForm] = useState({
    patientName: '',
    phone: '',
    hospitalName: '',
    requiredDate: '',
    urgencyLevel: 'normal' as 'normal' | 'urgent' | 'critical',
    additionalNotes: '',
    lat: '',
    lng: '',
    // Guest user fields
    guestName: '',
    guestEmail: ''
  });

  // Determine if user can see the request form (now always true for guest access)
  const canSeeRequestForm = true; // Changed to always show request form

  // City filtering logic
  const filteredCities = useMemo(() => {
    if (!cityQuery.trim()) return [];
    const queryParts = cityQuery.toLowerCase().split(/\s+/).filter(Boolean);

    return pkCities.filter((c) =>
      queryParts.every((part) => c.toLowerCase().includes(part))
    );
  }, [cityQuery]);

  // Fetch community requests from Firestore
  useEffect(() => {
    if (!db) {
      setRequestsLoading(false);
      return;
    }

    // Query for active requests, ordered by urgency and creation date
    const requestsQuery = query(
      collection(db, "bloodRequests"),
      where("status", "==", "active"),
      orderBy("urgencyLevel", "desc"),
      orderBy("createdAt", "desc"),
      limit(6)
    );

    const unsubscribe = onSnapshot(requestsQuery, (snapshot) => {
      const fetchedRequests: FirestoreBloodRequest[] = [];

      snapshot.forEach((doc) => {
        const data = doc.data();
        fetchedRequests.push({
          id: doc.id,
          additionalNotes: data.additionalNotes || "",
          bloodGroup: data.bloodGroup || "",
          city: data.city || "",
          createdAt: data.createdAt,
          hospitalName: data.hospitalName || "",
          lat: data.lat || 0,
          lng: data.lng || 0,
          patientName: data.patientName || "Unknown",
          phone: data.phone || "",
          requesterId: data.requesterId || "",
          requesterName: data.requesterName || "",
          requiredDate: data.requiredDate || "",
          status: data.status || "active",
          updatedAt: data.updatedAt,
          urgencyLevel: data.urgencyLevel || "normal",
        });
      });

      setCommunityRequests(fetchedRequests);
      setRequestsLoading(false);
    }, (error) => {
      console.error("Error fetching blood requests:", error);
      setRequestsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Helper functions
  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'critical':
        return 'bg-red-100 text-red-800 border border-red-200';
      case 'urgent':
        return 'bg-orange-100 text-orange-800 border border-orange-200';
      case 'normal':
        return 'bg-yellow-100 text-yellow-800 border border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp) return "Not specified";

    try {
      const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
      return date.toLocaleDateString();
    } catch (error) {
      return "Invalid date";
    }
  };

  const formatRequiredDate = (dateString: string) => {
    if (!dateString) return "Not specified";

    try {
      const date = new Date(dateString);
      const today = new Date();
      const diffTime = date.getTime() - today.getTime();
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays < 0) {
        return `${Math.abs(diffDays)} days overdue`;
      } else if (diffDays === 0) {
        return "Today";
      } else if (diffDays === 1) {
        return "Tomorrow";
      } else {
        return `In ${diffDays} days`;
      }
    } catch (error) {
      return dateString;
    }
  };

  // Enhanced geolocation function with better error handling and timeout
  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser");
      return;
    }

    setLocationLoading(true);

    const options = {
      enableHighAccuracy: true,
      timeout: 15000, // 15 seconds timeout
      maximumAge: 300000 // 5 minutes cache
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setRequestForm((prev) => ({
          ...prev,
          lat: latitude.toFixed(6),
          lng: longitude.toFixed(6),
        }));
        toast.success("Location detected successfully!");
        setLocationLoading(false);
      },
      (error) => {
        setLocationLoading(false);
        console.error("Geolocation error:", error);
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            toast.error("Location access denied. Please enable location permissions in your browser settings and try again.");
            break;
          case error.POSITION_UNAVAILABLE:
            toast.error("Location information is unavailable. Please check your GPS/internet connection.");
            break;
          case error.TIMEOUT:
            toast.error("Location request timed out. Please try again.");
            break;
          default:
            toast.error("Unable to retrieve your location. Please enter coordinates manually if needed.");
            break;
        }
      },
      options
    );
  };

  const handleSearch = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setSubmitted(true);
      setMatches(matchDonors({ bloodGroup: blood, city }));
    } finally {
      setLoading(false);
    }
  };

  const saveRequest = async () => {
    if (!blood || !city || !requestForm.patientName) {
      toast.error("Please fill in all required fields");
      return;
    }

    // For guest users, require at least name and one contact method
    if (!user && !requestForm.guestName) {
      toast.error("Please provide your name as the requester");
      return;
    }

    if (!user && !requestForm.phone && !requestForm.guestEmail) {
      toast.error("Please provide either phone number or email for contact");
      return;
    }

    // Validate coordinates if provided (now optional)
    let latValue: number | undefined;
    let lngValue: number | undefined;
    if (requestForm.lat && requestForm.lng) {
      latValue = Number(requestForm.lat);
      lngValue = Number(requestForm.lng);
      if (
        isNaN(latValue) ||
        isNaN(lngValue) ||
        latValue < -90 ||
        latValue > 90 ||
        lngValue < -180 ||
        lngValue > 180
      ) {
        toast.error("Invalid coordinates. Please check latitude and longitude values or leave them empty.");
        return;
      }
    }

    setSaveLoading(true);
    try {
      // Determine requester info based on whether user is logged in or guest
      const requesterId = user?.uid || `guest_${Date.now()}`;
      const requesterName = user 
        ? (profile?.name || user?.email || "Anonymous User")
        : requestForm.guestName;

      const requestData: BloodRequest = {
        patientName: requestForm.patientName,
        bloodGroup: blood,
        city,
        phone: requestForm.phone,
        hospitalName: requestForm.hospitalName,
        requiredDate: requestForm.requiredDate,
        urgencyLevel: requestForm.urgencyLevel,
        additionalNotes: requestForm.additionalNotes,
        lat: latValue,
        lng: lngValue,
        requesterId,
        requesterName,
        status: "active",
      };

      // Always save in Firestore
      let firestoreId: string | null = null;
      if (db) {
        // Create clean data object without undefined values
        const firestoreData: any = {
          patientName: requestData.patientName,
          bloodGroup: requestData.bloodGroup,
          city: requestData.city,
          phone: requestData.phone,
          hospitalName: requestData.hospitalName,
          requiredDate: requestData.requiredDate,
          urgencyLevel: requestData.urgencyLevel,
          additionalNotes: requestData.additionalNotes,
          requesterId: requestData.requesterId,
          requesterName: requestData.requesterName,
          status: requestData.status,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };

        // Only add lat/lng if they have valid values
        if (latValue !== undefined) {
          firestoreData.lat = latValue;
        }
        if (lngValue !== undefined) {
          firestoreData.lng = lngValue;
        }

        // Add guest fields if not logged in
        if (!user) {
          firestoreData.isGuestRequest = true;
          if (requestForm.guestEmail) {
            firestoreData.guestEmail = requestForm.guestEmail;
          }
        }

        const docRef = await addDoc(collection(db, "bloodRequests"), firestoreData);
        firestoreId = docRef.id;
      }

      // Only save in RTDB if urgencyLevel = "critical"
      if (rtdb && requestData.urgencyLevel === "critical") {
        // Create clean data object without undefined values for RTDB
        const rtdbData: any = {
          patientName: requestData.patientName,
          bloodGroup: requestData.bloodGroup,
          city: requestData.city,
          phone: requestData.phone,
          hospitalName: requestData.hospitalName,
          requiredDate: requestData.requiredDate,
          urgencyLevel: requestData.urgencyLevel,
          additionalNotes: requestData.additionalNotes,
          requesterId: requestData.requesterId,
          requesterName: requestData.requesterName,
          status: requestData.status,
          id: null, // Will be set by push
          firestoreId,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        // Only add lat/lng if they have valid values
        if (latValue !== undefined) {
          rtdbData.lat = latValue;
        }
        if (lngValue !== undefined) {
          rtdbData.lng = lngValue;
        }

        // Add guest fields if not logged in
        if (!user) {
          rtdbData.isGuestRequest = true;
          if (requestForm.guestEmail) {
            rtdbData.guestEmail = requestForm.guestEmail;
          }
        }

        const requestRef = push(ref(rtdb, "bloodRequests"));
        rtdbData.id = requestRef.key;
        await set(requestRef, rtdbData);
      }

      toast.success("Blood request saved successfully! Donors in your area will be notified.");

      // Reset form
      setRequestForm({
        patientName: "",
        phone: "",
        hospitalName: "",
        requiredDate: "",
        urgencyLevel: "normal",
        additionalNotes: "",
        lat: "",
        lng: "",
        guestName: "",
        guestEmail: ""
      });
      setBlood(undefined);
      setCity("");
      setCityQuery("");
    } catch (error) {
      console.error("Error saving request:", error);
      toast.error("Failed to save request. Please try again.");
    } finally {
      setSaveLoading(false);
    }
  };

  return (
    <div className="container py-10 space-y-12">
      {/* Header */}
      <section className="text-center space-y-6">
        <div className="inline-flex items-center space-x-2 bg-red-50 px-4 py-2 rounded-full border border-red-200">
          <Heart className="h-4 w-4 text-red-600" />
          <span className="text-sm font-semibold text-red-800">Emergency Blood Request</span>
        </div>
        <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight">
          Request <span className="bg-gradient-to-r from-red-600 to-rose-600 bg-clip-text text-transparent">Blood Donation</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-3xl mx-auto">
          Submit your blood requirement details and we'll instantly connect you with compatible donors in your area.
          {!user && (
            <span className="block mt-2 text-lg font-medium text-blue-600">
              No account needed - anyone can request blood donations
            </span>
          )}
        </p>
      </section>

      <section className="bg-white rounded-3xl border shadow-xl p-8 md:p-12">
        <div className="flex items-center space-x-3 mb-8">
          <div className="w-12 h-12 bg-gradient-to-r from-red-500 to-rose-500 rounded-2xl flex items-center justify-center">
            <FileText className="h-6 w-6 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Blood Request Details</h2>
            <p className="text-gray-600">Provide accurate information to help us find the best matches</p>
          </div>
        </div>

        {/* Guest User Information - Only show if not logged in */}
        {!user && (
          <div className="mb-8 p-6 bg-blue-50 rounded-2xl border border-blue-200">
            <h3 className="text-lg font-semibold text-blue-800 mb-4">Your Contact Information</h3>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-blue-700">Your Name *</Label>
                <Input
                  value={requestForm.guestName}
                  onChange={(e) => setRequestForm({ ...requestForm, guestName: e.target.value })}
                  placeholder="Enter your full name"
                  className="border-2 border-blue-200 focus:border-blue-400 rounded-lg"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-blue-700">Your Email (Optional)</Label>
                <Input
                  type="email"
                  value={requestForm.guestEmail}
                  onChange={(e) => setRequestForm({ ...requestForm, guestEmail: e.target.value })}
                  placeholder="your.email@example.com"
                  className="border-2 border-blue-200 focus:border-blue-400 rounded-lg"
                />
              </div>
            </div>
            <p className="text-sm text-blue-600 mt-2">
              We need your contact information so donors can reach you. Your privacy is protected.
            </p>
          </div>
        )}

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left Column - Basic Info */}
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
                <User className="h-5 w-5 text-blue-500" />
                <span>Patient Information</span>
              </h3>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Patient Name *</Label>
                <Input
                  value={requestForm.patientName}
                  onChange={(e) => setRequestForm({ ...requestForm, patientName: e.target.value })}
                  placeholder="Full name of patient"
                  className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700">Blood Group *</Label>
                  <Select onValueChange={(v) => setBlood(v as BloodGroup)} value={blood as string}>
                    <SelectTrigger className="border-2 border-gray-200 focus:border-red-300 rounded-lg">
                      <SelectValue placeholder="Select blood type" />
                    </SelectTrigger>
                    <SelectContent>
                      {bloodGroups.map((b) => (
                        <SelectItem key={b} value={b} className="font-bold text-red-600">{b}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-gray-700">Urgency Level *</Label>
                  <Select
                    value={requestForm.urgencyLevel}
                    onValueChange={(v) => setRequestForm({ ...requestForm, urgencyLevel: v as any })}
                  >
                    <SelectTrigger className="border-2 border-gray-200 focus:border-red-300 rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                  <Phone className="h-4 w-4 text-green-500" />
                  <span>Contact Number {!user && !requestForm.guestEmail ? "*" : "(Optional)"}</span>
                </Label>
                <Input
                  value={requestForm.phone}
                  onChange={(e) => setRequestForm({ ...requestForm, phone: e.target.value })}
                  placeholder="+92 300 1234567"
                  className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
                />
              </div>
            </div>
          </div>

          {/* Right Column - Location & Hospital */}
          <div className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-green-500" />
                <span>Location & Hospital</span>
              </h3>

              {/* City with search functionality */}
              <div className="space-y-2 relative">
                <Label className="text-sm font-semibold text-gray-700">City *</Label>
                <Input
                  type="text"
                  placeholder="Start typing city..."
                  value={cityQuery || city}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setCity(""); // reset selected city
                    setShowCitySuggestions(true);
                  }}
                  onFocus={() => setShowCitySuggestions(true)}
                  className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
                />

                {/* City suggestions dropdown */}
                {showCitySuggestions && filteredCities.length > 0 && (
                  <ul className="absolute z-20 bg-white border rounded-lg mt-1 max-h-40 overflow-y-auto shadow-lg w-full">
                    {filteredCities.slice(0, 8).map((c) => (
                      <li
                        key={c}
                        onClick={() => {
                          setCity(c);
                          setCityQuery(c);
                          setShowCitySuggestions(false);
                        }}
                        className="px-3 py-2 cursor-pointer hover:bg-red-50 text-sm"
                      >
                        {c}
                      </li>
                    ))}
                  </ul>
                )}

                {/* No results */}
                {showCitySuggestions && cityQuery && filteredCities.length === 0 && (
                  <div className="absolute z-20 bg-white border rounded-lg mt-1 p-3 shadow-lg w-full text-gray-500 text-sm">
                    No cities found
                  </div>
                )}

                {/* Click outside to close suggestions */}
                {showCitySuggestions && (
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setShowCitySuggestions(false)}
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Hospital/Center Name</Label>
                <Input
                  value={requestForm.hospitalName}
                  onChange={(e) => setRequestForm({ ...requestForm, hospitalName: e.target.value })}
                  placeholder="e.g. Shaukat Khanum Hospital"
                  className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
                />
              </div>

              <div className="space-y-2">
                <Label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                  <Calendar className="h-4 w-4 text-purple-500" />
                  <span>Required Date</span>
                </Label>
                <Input
                  type="date"
                  value={requestForm.requiredDate}
                  onChange={(e) => setRequestForm({ ...requestForm, requiredDate: e.target.value })}
                  className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
                  min={new Date().toISOString().split('T')[0]}
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">Coordinates (Optional)</Label>
                <div className="grid grid-cols-2 gap-3">
                  <Input
                    type="number"
                    step="any"
                    placeholder="Latitude"
                    value={requestForm.lat}
                    onChange={(e) => setRequestForm({ ...requestForm, lat: e.target.value })}
                    className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
                  />
                  <Input
                    type="number"
                    step="any"
                    placeholder="Longitude"
                    value={requestForm.lng}
                    onChange={(e) => setRequestForm({ ...requestForm, lng: e.target.value })}
                    className="border-2 border-gray-200 focus:border-red-300 rounded-lg"
                  />
                </div>
                <Button
                  type="button"
                  onClick={handleUseMyLocation}
                  disabled={locationLoading}
                  className="mt-2 w-full bg-green-500 hover:bg-green-600 text-white rounded-lg"
                >
                  {locationLoading ? (
                    <div className="flex items-center justify-center space-x-2">
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Detecting Location...</span>
                    </div>
                  ) : (
                    "Use My Current Location"
                  )}
                </Button>
                <p className="text-xs text-gray-500">Helps donors find exact location (completely optional)</p>
              </div>
            </div>
          </div>
        </div>

        {/* Additional Notes */}
        <div className="mt-8 space-y-4">
          <h3 className="text-lg font-semibold text-gray-800">Additional Information</h3>
          <div className="space-y-2">
            <Label className="text-sm font-semibold text-gray-700">Special Notes or Medical Requirements</Label>
            <Textarea
              value={requestForm.additionalNotes}
              onChange={(e) => setRequestForm({ ...requestForm, additionalNotes: e.target.value })}
              placeholder="Any special requirements, medical conditions, or additional information..."
              rows={4}
              className="border-2 border-gray-200 focus:border-red-300 rounded-lg resize-none"
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row gap-4">
          <Button
            onClick={saveRequest}
            disabled={saveLoading || !blood || !city || !requestForm.patientName || (!user && !requestForm.guestName)}
            className="flex-1 bg-gradient-to-r from-red-500 to-rose-500 hover:from-red-600 hover:to-rose-600 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
          >
            {saveLoading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving Request...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <Heart className="h-5 w-5" />
                <span>Save & Notify Donors</span>
              </div>
            )}
          </Button>

          <Button
            onClick={handleSearch}
            disabled={loading || (!blood && !city)}
            variant="outline"
            className="flex-1 border-2 border-red-200 text-red-600 hover:bg-red-50 font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            {loading ? (
              <div className="flex items-center justify-center space-x-2">
                <div className="w-5 h-5 border-2 border-red-500 border-t-transparent rounded-full animate-spin"></div>
                <span>Searching...</span>
              </div>
            ) : (
              <div className="flex items-center justify-center space-x-2">
                <Search className="h-5 w-5" />
                <span>Search Donors</span>
              </div>
            )}
          </Button>
        </div>
      </section>

      {/* Search Results */}
      {submitted && (
        <div className="space-y-8">
          <section className="space-y-6">
            <div className="text-center space-y-4">
              <h2 className="text-2xl font-bold text-gray-900">Available Donors</h2>
              <p className="text-gray-600">Donors matching your requirements</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matches.map((d) => (
                <div key={d.uid} className="transform transition-all duration-300 hover:scale-105">
                  <DonorCard
                    donor={d}
                    onChat={() => setChatWith(d)}
                    onViewMap={() => { }}
                  />
                </div>
              ))}
              {matches.length === 0 && (
                <div className="col-span-full bg-gradient-to-r from-yellow-50 to-orange-50 rounded-2xl border-2 border-dashed border-yellow-300 p-8 text-center">
                  <AlertCircle className="h-12 w-12 text-yellow-600 mx-auto mb-4" />
                  <div className="text-lg font-semibold text-yellow-800 mb-2">No immediate matches found</div>
                  <div className="text-yellow-700">We'll notify you when compatible donors become available in your area.</div>
                </div>
              )}
            </div>
          </section>

          <SearchDonors
            initialBlood={blood}
            initialCity={city}
            autoSearch
            onOpenChat={(d) => {
              if (profile?.role && profile.role !== "recipient") {
                return alert("Only recipients can start chats with donors.");
              }
              setChatWith(d);
            }}
          />
        </div>
      )}

      {/* Recent Community Requests - Always visible to all users */}
      <section className="space-y-6">
        <div className="text-center space-y-4">
          <h2 className="text-2xl font-bold text-gray-900">Recent Community Requests</h2>
          <p className="text-gray-600">
            Help others in your community by checking these urgent requests
          </p>
        </div>

        {requestsLoading ? (
          <div className="grid md:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 rounded-2xl h-48"></div>
              </div>
            ))}
          </div>
        ) : communityRequests.length > 0 ? (
          <div className="grid md:grid-cols-3 gap-6">
            {communityRequests.map((r) => (
              <div key={r.id} className="bg-white rounded-2xl border p-6 hover:shadow-lg transition-all duration-300 transform hover:scale-105">
                {/* Header with patient name and urgency */}
                <div className="flex items-center justify-between mb-4">
                  <div className="font-bold text-lg text-gray-900">{r.patientName}</div>
                  <div className={`px-3 py-1 rounded-full text-xs font-bold ${getUrgencyColor(r.urgencyLevel)}`}>
                    {r.urgencyLevel.toUpperCase()}
                  </div>
                </div>

                {/* Blood group highlight */}
                <div className="flex items-center justify-center mb-4">
                  <div className="bg-gradient-to-r from-red-500 to-rose-500 text-white px-4 py-2 rounded-full font-bold text-lg shadow-lg">
                    {r.bloodGroup}
                  </div>
                </div>

                {/* Request details */}
                <div className="space-y-3 text-sm">
                  <div className="flex items-center space-x-2">
                    <Hospital className="h-4 w-4 text-blue-500" />
                    <span className="text-gray-700 font-medium">{r.hospitalName}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-green-500" />
                    <span className="text-gray-700">{r.city}</span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-orange-500" />
                    <span className="text-gray-600">
                      Needed: {formatRequiredDate(r.requiredDate)}
                    </span>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-purple-500" />
                    <span className="text-gray-600 text-xs">Contact: {r.requesterName}</span>
                  </div>
                </div>

                {/* Additional notes */}
                {r.additionalNotes && r.additionalNotes !== "none" && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600">
                      <span className="font-semibold">Notes: </span>
                      {r.additionalNotes}
                    </p>
                  </div>
                )}

                {/* Action buttons */}
                <div className="mt-4 flex space-x-2">
                  <a
                    href={`tel:${r.phone}`}
                    className="flex-1 text-center bg-red-500 hover:bg-red-600 text-white text-xs py-2 px-3 rounded-lg transition-colors"
                  >
                    Call Now
                  </a>
                  <button
                    onClick={() => {
                      // You can implement chat functionality here
                      alert(`Contact ${r.requesterName} for more details`);
                    }}
                    className="flex-1 text-center bg-gray-200 hover:bg-gray-300 text-gray-700 text-xs py-2 px-3 rounded-lg transition-colors"
                  >
                    Contact
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 bg-gray-50 rounded-2xl">
            <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No recent requests found</p>
          </div>
        )}
      </section>

      {/* Safety Guidelines - Always visible */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-center text-gray-900">Important Guidelines</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: Shield,
              title: "Bring Valid ID",
              description: "Most donation centers require government-issued photo identification for security and medical records.",
              color: "from-blue-500 to-cyan-500"
            },
            {
              icon: Heart,
              title: "Stay Hydrated",
              description: "Drink plenty of water before and after donation. Avoid alcohol 24 hours before donating blood.",
              color: "from-green-500 to-emerald-500"
            },
            {
              icon: Clock,
              title: "Rest & Recovery",
              description: "Avoid heavy exercise immediately after donating. Rest for at least 24 hours and eat iron-rich foods.",
              color: "from-purple-500 to-pink-500"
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