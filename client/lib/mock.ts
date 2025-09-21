import { UserProfile, BloodGroup } from "@/context/AuthContext";

export type RequestItem = { id: string; recipientId: string; patientName: string; bloodGroup: BloodGroup; city: string; date: string; status: "pending" | "fulfilled" | "cancelled" | "urgent" | "completed" |"active" };
export type DonationItem = { id: string; donorId: string; recipientId: string; bloodGroup: BloodGroup; date: string };

export const mockUsers: UserProfile[] = [
  { uid: "u1", name: "Ali", role: "donor", bloodGroup: "A+", city: "Lahore", city_lc: "lahore", phone: "0300-1111111", available: true },
  { uid: "u2", name: "Sara", role: "donor", bloodGroup: "B+", city: "Karachi", city_lc: "karachi", phone: "0300-2222222", available: false },
  { uid: "u3", name: "Usman", role: "donor", bloodGroup: "O-", city: "Lahore", city_lc: "lahore", phone: "0300-3333333", available: true },
  { uid: "u4", name: "Ayesha", role: "recipient", city: "Lahore", city_lc: "lahore" },
  { uid: "u5", name: "Hassan", role: "recipient", city: "Karachi", city_lc: "karachi" },
];

export const mockRequests: RequestItem[] = [
  { id: "r1", recipientId: "u4", patientName: "Zainab", bloodGroup: "A+", city: "Lahore", date: new Date().toISOString(), status: "completed" },
  { id: "r2", recipientId: "u4", patientName: "Zainab", bloodGroup: "A+", city: "Lahore", date: new Date().toISOString(), status: "pending" },
  { id: "r3", recipientId: "u4", patientName: "Zainab", bloodGroup: "A+", city: "Lahore", date: new Date().toISOString(), status: "cancelled" },
  { id: "r4", recipientId: "u4", patientName: "Zainab", bloodGroup: "A+", city: "Lahore", date: new Date().toISOString(), status: "urgent" },
  { id: "r5", recipientId: "u5", patientName: "Ahmad", bloodGroup: "B+", city: "Karachi", date: new Date(Date.now()-86400000*3).toISOString(), status: "fulfilled" },
];

export const mockDonations: DonationItem[] = [
  { id: "d1", donorId: "u1", recipientId: "u4", bloodGroup: "A+", date: new Date(Date.now()-86400000*10).toISOString() },
  { id: "d2", donorId: "u3", recipientId: "u5", bloodGroup: "O-", date: new Date(Date.now()-86400000*30).toISOString() },
];

export function simulateAvailability(callback: (users: UserProfile[]) => void) {
  let data = [...mockUsers];
  callback(data.filter((u) => u.role === "donor"));
  const i = setInterval(() => {
    data = data.map((u) => (u.role === "donor" ? { ...u, available: Math.random() > 0.5 } : u));
    callback(data.filter((u) => u.role === "donor"));
  }, 10000);
  return () => clearInterval(i);
}
