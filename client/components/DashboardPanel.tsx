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

const bloodGroups: BloodGroup[] = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

export default function DashboardPanel() {
  const { user, profile, refreshProfile } = useAuth();
  const [form, setForm] = useState<UserProfile | null>(null);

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
    toast.success("Profile saved");
    await refreshProfile();
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Dashboard</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label>Name</Label>
            <Input value={form.name || ""} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label>Role</Label>
            <Select value={form.role} onValueChange={(v) => setForm({ ...form, role: v as UserRole })}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="donor">Donor</SelectItem>
                <SelectItem value="recipient">Recipient</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>Blood Group</Label>
            <Select value={form.bloodGroup} onValueChange={(v) => setForm({ ...form, bloodGroup: v as BloodGroup })}>
              <SelectTrigger><SelectValue placeholder="Select" /></SelectTrigger>
              <SelectContent>
                {bloodGroups.map((b) => (<SelectItem key={b} value={b}>{b}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label>City</Label>
            <Input value={form.city || ""} onChange={(e) => setForm({ ...form, city: e.target.value })} placeholder="e.g. Delhi" />
          </div>
          <div>
            <Label>Phone</Label>
            <Input value={form.phone || ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+91..." />
          </div>
          <div>
            <Label>Location (lat,lng)</Label>
            <div className="grid grid-cols-2 gap-2">
              <Input type="number" placeholder="lat" value={form.lat ?? ""} onChange={(e) => {
                const v = e.target.value;
                setForm({ ...form, lat: v === "" ? undefined : Number(v) });
              }} />
              <Input type="number" placeholder="lng" value={form.lng ?? ""} onChange={(e) => {
                const v = e.target.value;
                setForm({ ...form, lng: v === "" ? undefined : Number(v) });
              }} />
            </div>
          </div>
          {form.role === "donor" && (
            <div className="flex items-center gap-3">
              <Switch
                checked={!!form.available}
                onCheckedChange={(v) => setForm({ ...form, available: v })}
                disabled={!!form.nextAvailableDate && new Date(form.nextAvailableDate).getTime() > Date.now()}
              />
              <div>
                <div className="font-medium">Available</div>
                {form.nextAvailableDate && new Date(form.nextAvailableDate).getTime() > Date.now() && (
                  <div className="text-xs text-muted-foreground">Auto-unavailable until {new Date(form.nextAvailableDate).toLocaleDateString()}</div>
                )}
              </div>
            </div>
          )}
          {form.role === "donor" && (
            <div>
              <Label>Last Donated At</Label>
              <Input type="date" value={form.lastDonatedAt ? form.lastDonatedAt.slice(0,10) : ""}
                onChange={(e) => setForm({ ...form, lastDonatedAt: e.target.value ? new Date(e.target.value).toISOString() : undefined })}
              />
            </div>
          )}
        </div>
        <div className="flex justify-end"><Button onClick={save}>Save</Button></div>
      </CardContent>
    </Card>
  );
}
