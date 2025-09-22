import { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, updateProfile, sendPasswordResetEmail, sendEmailVerification } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { upsertProfile, UserRole, BloodGroup } from "@/context/AuthContext";
import { doc, getDoc } from "firebase/firestore";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, Heart, User, Mail, Phone, MapPin, Shield, Lock, Droplet } from "lucide-react";
import { pkCities } from "@/lib/pk-cities";
import { toast } from "sonner";
import { useAuth } from "@/context/AuthContext";

export default function AuthPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState<UserRole>("recipient");
  const [bloodGroup, setBloodGroup] = useState<BloodGroup | undefined>();
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [lat, setLat] = useState<string>("");
  const [lng, setLng] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const { user, profile } = useAuth();

  // City search states
  const [cityQuery, setCityQuery] = useState("");
  const [showCitySuggestions, setShowCitySuggestions] = useState(false);

  const navigate = useNavigate();
  
  useEffect(() => {
    if (user) {
      // Redirect role-based if you want:
      if (profile?.role === "admin") {
        navigate("/admin");
      } else if (profile?.role === "donor") {
        navigate("/dashboard");
      } else {
        navigate("/dashboard");
      }
    }
  }, [user, profile, navigate]);

  // City filtering logic (same as SearchDonors)
  const filteredCities = useMemo(() => {
    if (!cityQuery.trim()) return [];
    const queryParts = cityQuery.toLowerCase().split(/\s+/).filter(Boolean);

    return pkCities.filter((c) =>
      queryParts.every((part) => c.toLowerCase().includes(part))
    );
  }, [cityQuery]);

  const submit = async () => {
    try {
      setLoading(true);
      if (mode === "login") {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (!cred.user.emailVerified) {
          toast.message("Please verify your email to access dashboards");
          navigate("/");
        } else {
          let role: UserRole = "recipient";
          try {
            const snap = await getDoc(doc(db, "users", cred.user.uid));
            role = (snap.data() as any)?.role || "recipient";
          } catch { }
          navigate(`/dashboard/${role === "admin" ? "admin" : role}`);
        }
      } else {
        if (!name) throw new Error("Name is required");
        if (password.length < 6) throw new Error("Password must be at least 6 characters");
        if (password !== confirm) throw new Error("Passwords do not match");
        if (role === "donor") {
          if (!bloodGroup) throw new Error("Blood group is required for donors");
          if (!city) throw new Error("City is required for donors");
          if (!phone) throw new Error("Phone is required for donors");
        }
        const cred = await createUserWithEmailAndPassword(auth, email, password);
        await updateProfile(cred.user, { displayName: name });
        await sendEmailVerification(cred.user);
        await upsertProfile({
          uid: cred.user.uid,
          name,
          role,
          bloodGroup,
          city: city || undefined,
          phone: phone || undefined,
          lat: lat ? Number(lat) : undefined,
          lng: lng ? Number(lng) : undefined,
          available: role === "donor" ? false : undefined,
        });
      }
      toast.success("Welcome!");

      if (mode === "login") {
        setTimeout(() => {
          const u = auth.currentUser;
          if (!u) return navigate("/");
          navigate("/");
        }, 100);
      } else {
        navigate("/");
      }
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-rose-50 via-white to-red-50 py-12 px-4">
      {/* Background Elements */}
      <div className="absolute top-10 left-10 w-20 h-20 bg-rose-200/30 rounded-full animate-pulse"></div>
      <div className="absolute top-32 right-20 w-16 h-16 bg-red-200/40 rounded-full animate-bounce delay-300"></div>
      <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-pink-200/35 rounded-full animate-pulse delay-700"></div>

      <div className="container max-w-md mx-auto relative z-10">
        <Card className="shadow-2xl border-0 bg-white/95 backdrop-blur-sm">
          {/* Header */}
          <CardHeader className="text-center pb-6">
            <div className="flex justify-center mb-4">
              <div className="w-16 h-16 bg-gradient-to-r from-rose-500 to-red-500 rounded-2xl flex items-center justify-center shadow-lg">
                <Heart className="h-8 w-8 text-white" />
              </div>
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
              {mode === "login" ? "Welcome Back" : "Join BloodLink"}
            </CardTitle>
            <p className="text-gray-600 text-sm">
              {mode === "login"
                ? "Sign in to save lives in your community"
                : "Create your account to start helping others"}
            </p>
          </CardHeader>

          <CardContent className="space-y-5">
            {/* Registration Fields */}
            {mode === "register" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center space-x-2 text-sm font-semibold">
                    <User className="h-4 w-4 text-gray-500" />
                    <span>Full Name</span>
                  </Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="border-2 border-gray-200 focus:border-rose-300 rounded-lg"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center space-x-2 text-sm font-semibold">
                    <Shield className="h-4 w-4 text-gray-500" />
                    <span>I want to</span>
                  </Label>
                  <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                    <SelectTrigger className="border-2 border-gray-200 focus:border-rose-300 rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="donor">🩸 Donate Blood</SelectItem>
                      <SelectItem value="recipient">🏥 Find Donors</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="space-y-2">
              <Label className="flex items-center space-x-2 text-sm font-semibold">
                <Mail className="h-4 w-4 text-gray-500" />
                <span>Email Address</span>
              </Label>
              <Input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="border-2 border-gray-200 focus:border-rose-300 rounded-lg"
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <Label className="flex items-center space-x-2 text-sm font-semibold">
                <Lock className="h-4 w-4 text-gray-500" />
                <span>Password</span>
              </Label>
              <div className="relative">
                <Input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Create a strong password"
                  className="border-2 border-gray-200 focus:border-rose-300 rounded-lg pr-12"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                  onClick={() => setShowPwd((v) => !v)}
                >
                  {showPwd ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Registration Additional Fields */}
            {mode === "register" && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center space-x-2 text-sm font-semibold">
                    <Lock className="h-4 w-4 text-gray-500" />
                    <span>Confirm Password</span>
                  </Label>
                  <div className="relative">
                    <Input
                      type={showConfirm ? "text" : "password"}
                      value={confirm}
                      onChange={(e) => setConfirm(e.target.value)}
                      placeholder="Confirm your password"
                      className="border-2 border-gray-200 focus:border-rose-300 rounded-lg pr-12"
                    />
                    <button
                      type="button"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                      onClick={() => setShowConfirm((v) => !v)}
                    >
                      {showConfirm ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  </div>
                </div>

                {/* Contact Info - shown for both donors and recipients */}
                <div className="grid grid-cols-2 gap-3">
                  {/* City with search functionality */}
                  <div className="space-y-2 relative">
                    <Label className="flex items-center space-x-2 text-sm font-semibold">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>City {role === "donor" && <span className="text-red-500">*</span>}</span>
                    </Label>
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
                      className="border-2 border-gray-200 focus:border-rose-300"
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
                            className="px-3 py-2 cursor-pointer hover:bg-rose-50 text-sm"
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
                    <Label className="flex items-center space-x-2 text-sm font-semibold">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <span>Phone {role === "donor" && <span className="text-red-500">*</span>}</span>
                    </Label>
                    <Input
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="03XX-XXXXXXX"
                      className="border-2 border-gray-200 focus:border-rose-300"
                    />
                  </div>
                </div>

                {/* Donor-specific fields */}
                {role === "donor" && (
                  <div className="bg-rose-50 p-4 rounded-xl border-2 border-rose-100 space-y-4">
                    <div className="text-sm font-semibold text-rose-800 mb-3">
                      🩸 Donor Information (Required)
                    </div>

                    {/* Blood Group */}
                    <div className="space-y-2">
                      <Label className="flex items-center space-x-2 text-sm font-semibold text-rose-700">
                        <Droplet className="h-4 w-4 text-red-500" />
                        <span>Blood Group <span className="text-red-500">*</span></span>
                      </Label>
                      <Select value={bloodGroup} onValueChange={(v) => setBloodGroup(v as BloodGroup)}>
                        <SelectTrigger className="border-2 border-rose-200 focus:border-rose-400">
                          <SelectValue placeholder="Select your blood group" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="A+">A+</SelectItem>
                          <SelectItem value="A-">A-</SelectItem>
                          <SelectItem value="B+">B+</SelectItem>
                          <SelectItem value="B-">B-</SelectItem>
                          <SelectItem value="AB+">AB+</SelectItem>
                          <SelectItem value="AB-">AB-</SelectItem>
                          <SelectItem value="O+">O+</SelectItem>
                          <SelectItem value="O-">O-</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Location */}
                    <div className="space-y-2">
                      <Label className="text-sm font-semibold text-rose-700">Location (Optional)</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          type="number"
                          placeholder="Latitude"
                          value={lat}
                          onChange={(e) => setLat(e.target.value)}
                          className="border-2 border-rose-200 focus:border-rose-400 text-sm"
                        />
                        <Input
                          type="number"
                          placeholder="Longitude"
                          value={lng}
                          onChange={(e) => setLng(e.target.value)}
                          className="border-2 border-rose-200 focus:border-rose-400 text-sm"
                        />
                      </div>
                      <p className="text-xs text-rose-600">
                        Helps recipients find you on the map (approximate location)
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Submit Button */}
            <Button
              className="w-full bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105 disabled:opacity-50"
              onClick={submit}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Please wait...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <Heart className="h-4 w-4" />
                  <span>{mode === "login" ? "Sign In" : "Create Account"}</span>
                </div>
              )}
            </Button>

            {/* Password Reset */}
            {mode === "login" && (
              <div className="text-center">
                <button
                  className="text-sm text-rose-600 hover:text-rose-800 underline transition-colors"
                  onClick={async () => {
                    try {
                      if (!email) throw new Error("Enter your email above first");
                      await sendPasswordResetEmail(auth, email);
                      toast.success("Password reset email sent");
                    } catch (e: any) {
                      toast.error(e.message || "Could not send reset email");
                    }
                  }}
                >
                  Forgot your password?
                </button>
              </div>
            )}

            {/* Mode Toggle */}
            <div className="text-center pt-4 border-t border-gray-200">
              <div className="text-sm text-gray-600">
                {mode === "login" ? "New to BloodLink?" : "Already have an account?"}
              </div>
              <button
                onClick={() => setMode(mode === "login" ? "register" : "login")}
                className="text-rose-600 hover:text-rose-800 font-semibold underline transition-colors mt-1"
              >
                {mode === "login" ? "Create an account" : "Sign in instead"}
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="bg-gray-50 rounded-lg p-4 mt-4">
              <div className="flex items-center justify-center space-x-6 text-xs text-gray-500">
                <div className="flex items-center space-x-1">
                  <Shield className="h-3 w-3 text-green-500" />
                  <span>Secure</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Lock className="h-3 w-3 text-blue-500" />
                  <span>Private</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Heart className="h-3 w-3 text-red-500" />
                  <span>Trusted</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Additional Info */}
        <div className="text-center mt-6 space-y-2">
          <p className="text-sm text-gray-600">
            By creating an account, you agree to our Terms of Service and Privacy Policy
          </p>
          <div className="flex items-center justify-center space-x-4 text-xs text-gray-400">
            <span>🔒 256-bit SSL encryption</span>
            <span>📧 Email verification required</span>
          </div>
        </div>
      </div>
    </div>
  );
}