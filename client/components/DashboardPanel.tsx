import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { BloodGroup, UserProfile, UserRole, upsertProfile } from "@/context/AuthContext";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";
import { User, Heart, MapPin, Phone, Calendar, Save, Shield, AlertCircle } from "lucide-react";

const bloodGroups: BloodGroup[] = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

export default function DashboardPanel() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState<UserProfile | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user && profile) setForm(profile);
    if (user && !profile) setForm({ uid: user.uid, name: "", role: "recipient" });
  }, [user, profile]);

  if (!user || !form) return null;

  const save = async () => {
    if (!form.name || !form.role) {
      toast.error("Name and role are required");
      return;
    }
    
    setSaving(true);
    try {
      // Compute next available date if lastDonatedAt is set
      let nextAvailableDate: string | undefined = form.nextAvailableDate;
      if (form.lastDonatedAt) {
        const last = new Date(form.lastDonatedAt);
        const next = new Date(last.getTime() + 90 * 24 * 60 * 60 * 1000);
        nextAvailableDate = next.toISOString();
        if (Date.now() < next.getTime()) {
          form.available = false;
        }
      }
      await upsertProfile({ ...form, nextAvailableDate });
      toast.success("Profile saved successfully! 🎉");
      await refreshProfile();
    } catch (error) {
      toast.error("Failed to save profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const isRecoveryPeriod = form.nextAvailableDate && new Date(form.nextAvailableDate).getTime() > Date.now();

  return (
    <Card className="w-full max-w-4xl mx-auto shadow-xl border-0 bg-gradient-to-br from-white to-rose-50/30 overflow-hidden">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-r from-rose-500 to-red-500 text-white p-6">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-sm">
            <User className="h-6 w-6" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Profile Management</CardTitle>
            <p className="text-rose-100 mt-1">Update your information and manage your donation settings</p>
          </div>
        </div>
      </div>
      
      <CardContent className="p-8 space-y-8">
        {/* Personal Information Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center">
              <User className="h-4 w-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Personal Information</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Full Name *</Label>
              <Input 
                value={form.name || ""} 
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="border-2 border-gray-200 focus:border-rose-300 rounded-lg transition-colors"
                placeholder="Enter your full name"
              />
            </div>
            
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Role *</Label>
              <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as UserRole })}>
                <SelectTrigger className="border-2 border-gray-200 focus:border-rose-300 rounded-lg">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="donor">🩸 Blood Donor</SelectItem>
                  <SelectItem value="recipient">🏥 Blood Recipient</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Medical Information Section */}
        <div className="space-y-6">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-r from-red-500 to-rose-500 rounded-lg flex items-center justify-center">
              <Heart className="h-4 w-4 text-white" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800">Medical Information</h3>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-gray-700">Blood Group</Label>
              <Select value={form.bloodGroup} onValueChange={(v) => setForm({ ...form, bloodGroup: v as BloodGroup })}>
                <SelectTrigger className="border-2 border-gray-200 focus:border-rose-300 rounded-lg">
                  <SelectValue placeholder="Select your blood group" />
                </SelectTrigger>
                <SelectContent>
                  {bloodGroups.map((b) => (
                    <SelectItem key={b} value={b} className="font-bold text-red-600">
                      {b}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {form.role === "donor" && (
              <div className="space-y-2">
                <Label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
                  <Calendar className="h-4 w-4 text-orange-500" />
                  <span>Last Donation Date</span>
                </Label>
                <Input 
                  type="date" 
                  value={form.lastDonatedAt ? form.lastDonatedAt.slice(0,10) : ""}
                  onChange={(e) => setForm({ ...form, lastDonatedAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
                  className="border-2 border-gray-200 focus:border-rose-300 rounded-lg"
                />
              </div>
            )}
          </div>
        </div>

        {/* Contact Information Section */}
      {/* Contact Information Section */}
<div className="space-y-6">
  <div className="flex items-center space-x-3">
    <div className="w-8 h-8 bg-gradient-to-r from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
      <Phone className="h-4 w-4 text-white" />
    </div>
    <h3 className="text-lg font-semibold text-gray-800">Contact & Location</h3>
  </div>
  
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <div className="space-y-2">
      <Label className="text-sm font-semibold text-gray-700">City</Label>
      <Input 
        value={form.city || ""} 
        onChange={(e) => setForm({ ...form, city: e.target.value })} 
        placeholder="e.g. Lahore, Karachi, Islamabad"
        className="border-2 border-gray-200 focus:border-rose-300 rounded-lg"
      />
    </div>
    
    <div className="space-y-2">
      <Label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
        <Phone className="h-4 w-4 text-blue-500" />
        <span>Phone Number</span>
      </Label>
      <Input 
        value={form.phone || ""} 
        onChange={(e) => setForm({ ...form, phone: e.target.value })} 
        placeholder="+92 300 1234567"
        className="border-2 border-gray-200 focus:border-rose-300 rounded-lg"
      />
    </div>
  </div>
  
  <div className="space-y-2">
    <Label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
      <MapPin className="h-4 w-4 text-purple-500" />
      <span>Location Coordinates (Optional)</span>
    </Label>
    <div className="grid grid-cols-2 gap-3">
      <Input 
        type="number" 
        placeholder="Latitude" 
        value={form.lat ?? ""} 
        onChange={(e) => {
          const v = e.target.value;
          setForm({ ...form, lat: v === "" ? undefined : Number(v) });
        }}
        className="border-2 border-gray-200 focus:border-rose-300 rounded-lg"
      />
      <Input 
        type="number" 
        placeholder="Longitude" 
        value={form.lng ?? ""} 
        onChange={(e) => {
          const v = e.target.value;
          setForm({ ...form, lng: v === "" ? undefined : Number(v) });
        }}
        className="border-2 border-gray-200 focus:border-rose-300 rounded-lg"
      />
    </div>

    {/* Get Current Location Button */}
    <Button
      variant="outline"
      size="sm"
      onClick={() => {
        if (!navigator.geolocation) {
          toast.error("Geolocation is not supported by your browser");
          return;
        }
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setForm({ ...form, lat: latitude, lng: longitude });
            toast.success("Location updated successfully 📍");
          },
          (err) => {
            toast.error("Failed to fetch location. Please allow location access.");
            console.error("Geolocation error:", err);
          }
        );
      }}
      className="mt-2 flex items-center space-x-2"
    >
      <MapPin className="h-4 w-4" />
      <span>Use Current Location</span>
    </Button>

    <p className="text-xs text-gray-500 flex items-center space-x-1">
      <MapPin className="h-3 w-3" />
      <span>Used for mapping and finding nearby donors/recipients</span>
    </p>
  </div>
</div>

        {/* Donor Availability Section */}
        {form.role === "donor" && (
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-r from-orange-500 to-yellow-500 rounded-lg flex items-center justify-center">
                <Shield className="h-4 w-4 text-white" />
              </div>
              <h3 className="text-lg font-semibold text-gray-800">Donation Availability</h3>
            </div>
            
            <div className={`p-6 rounded-2xl border-2 transition-all ${
              isRecoveryPeriod 
                ? 'bg-gradient-to-r from-orange-50 to-yellow-50 border-orange-200' 
                : form.available
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
                  : 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200'
            }`}>
              <div className="flex items-center justify-between">
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      isRecoveryPeriod 
                        ? 'bg-orange-500' 
                        : form.available 
                          ? 'bg-green-500 animate-pulse' 
                          : 'bg-gray-400'
                    }`}></div>
                    <span className="font-semibold text-gray-800">
                      {isRecoveryPeriod ? 'Recovery Period' : form.available ? 'Available for Donation' : 'Not Available'}
                    </span>
                  </div>
                  <div className="text-sm text-gray-600">
                    {isRecoveryPeriod 
                      ? `You'll be eligible again on ${new Date(form.nextAvailableDate!).toLocaleDateString()}`
                      : form.available
                        ? "Your profile is visible to recipients looking for donors"
                        : "Toggle to show/hide your profile from search results"
                    }
                  </div>
                </div>
                <Switch
                  checked={!!form.available}
                  onCheckedChange={(v) => setForm({ ...form, available: v })}
                  disabled={isRecoveryPeriod}
                  className="data-[state=checked]:bg-green-500"
                />
              </div>
              
              {isRecoveryPeriod && (
                <div className="mt-4 flex items-center space-x-2 text-sm text-orange-700 bg-orange-100 p-3 rounded-lg">
                  <AlertCircle className="h-4 w-4" />
                  <span>Safety first: Please wait for the full 90-day recovery period before your next donation.</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end pt-6 border-t border-gray-200">
          <Button 
            onClick={save}
            disabled={saving}
            className="bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 transform hover:scale-105 disabled:opacity-50 disabled:transform-none"
          >
            {saving ? (
              <div className="flex items-center space-x-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Save className="h-4 w-4" />
                <span>Save Profile</span>
              </div>
            )}
          </Button>
        </div>

        {/* Help Text */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
          <div className="flex items-start space-x-3">
            <Shield className="h-5 w-5 text-blue-500 mt-0.5" />
            <div className="text-sm text-blue-800">
              <p className="font-semibold mb-1">Privacy & Security</p>
              <p>Your personal information is encrypted and only shared with users you choose to communicate with. You can update or delete your profile anytime.</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}