import { useState } from "react";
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
import { Eye, EyeOff } from "lucide-react";
import { pkCities } from "@/lib/pk-cities";
import { toast } from "sonner";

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
  const navigate = useNavigate();

  const submit = async () => {
    try {
      setLoading(true);
      if (mode === "login") {
        const cred = await signInWithEmailAndPassword(auth, email, password);
        if (!cred.user.emailVerified) {
          toast.message("Please verify your email to access dashboards");
          navigate("/auth?verify=1");
        } else {
          let role: UserRole = "recipient";
          try {
            const snap = await getDoc(doc(db, "users", cred.user.uid));
            role = (snap.data() as any)?.role || "recipient";
          } catch {}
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
      // Redirect based on role when logging in; after registration, ask to verify
      if (mode === "login") {
        const r = (await import("@/context/AuthContext")).db ? undefined : undefined;
        // Use a simple heuristic: default recipient if profile not yet loaded
        setTimeout(() => {
          const u = auth.currentUser;
          if (!u) return navigate("/");
          // We will redirect after profile is loaded by navbar clicks too; send to generic dashboard
          navigate("/dashboard/recipient");
        }, 100);
      } else {
        navigate("/auth?verify=1");
      }
    } catch (e: any) {
      toast.error(e.message || "Failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container py-10">
      <div className="mx-auto max-w-md">
        <Card>
          <CardHeader>
            <CardTitle>{mode === "login" ? "Login" : "Create your account"}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mode === "register" && (
              <div>
                <Label>Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" />
              </div>
            )}
            <div>
              <Label>Email</Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
            </div>
            <div>
              <Label>Password</Label>
              <div className="relative">
                <Input type={showPwd ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
                <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowPwd((v) => !v)}>
                  {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {mode === "register" && (
              <div>
                <Label>Role</Label>
                <Select value={role} onValueChange={(v) => setRole(v as UserRole)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="donor">Donor</SelectItem>
                    <SelectItem value="recipient">Recipient</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            {mode === "register" && (
              <>
                <div>
                  <Label>Confirm Password</Label>
                  <div className="relative">
                    <Input type={showConfirm ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••" />
                    <button type="button" className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground" onClick={() => setShowConfirm((v) => !v)}>
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <Label>City {role === "donor" && <span className="text-rose-500">*</span>}</Label>
                    <Select value={city} onValueChange={(v) => setCity(v)}>
                      <SelectTrigger><SelectValue placeholder="Select city" /></SelectTrigger>
                      <SelectContent className="max-h-72">
                        {pkCities.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Phone {role === "donor" && <span className="text-rose-500">*</span>}</Label>
                    <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="03xx-xxxxxxx" />
                  </div>
                </div>
                {role === "donor" && (
                  <>
                    <div>
                      <Label>Blood Group <span className="text-rose-500">*</span></Label>
                      <Select value={bloodGroup as string} onValueChange={(v) => setBloodGroup(v as BloodGroup)}>
                        <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
                        <SelectContent>
                          {(["A+","A-","B+","B-","AB+","AB-","O+","O-"] as BloodGroup[]).map((b) => (
                            <SelectItem key={b} value={b}>{b}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Location (optional)</Label>
                      <div className="grid grid-cols-2 gap-2">
                        <Input type="number" placeholder="lat" value={lat} onChange={(e) => setLat(e.target.value)} />
                        <Input type="number" placeholder="lng" value={lng} onChange={(e) => setLng(e.target.value)} />
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">Approximate location helps recipients find you on the map.</p>
                    </div>
                  </>
                )}
              </>
            )}
            <Button className="w-full" onClick={submit} disabled={loading}>
              {loading ? "Please wait..." : mode === "login" ? "Login" : "Create account"}
            </Button>
            {mode === "login" && (
              <div className="text-right text-sm">
                <button className="underline text-muted-foreground" onClick={async () => {
                  try {
                    if (!email) throw new Error("Enter your email above first");
                    await sendPasswordResetEmail(auth, email);
                    toast.success("Password reset email sent");
                  } catch (e: any) {
                    toast.error(e.message || "Could not send reset email");
                  }
                }}>Forgot password?</button>
              </div>
            )}
            <div className="text-center text-sm text-muted-foreground">
              {mode === "login" ? (
                <button onClick={() => setMode("register")} className="underline">New here? Register</button>
              ) : (
                <button onClick={() => setMode("login")} className="underline">Have an account? Login</button>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
