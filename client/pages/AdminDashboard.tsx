import { useEffect, useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { collection, getDocs, onSnapshot, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { UserProfile } from "@/context/AuthContext";
import { mockUsers, mockRequests, mockDonations } from "@/lib/mock";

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
  }), [users, requests, donations]);

  const toggleBlock = async (u: UserProfile) => {
    // In mock mode we just change local state
    setUsers((arr) => arr.map((x) => x.uid === u.uid ? { ...x, blocked: !x["blocked" as any] } as any : x));
    // When Firestore is connected you would update the field here
    // await setDoc(doc(db, "users", u.uid), { blocked: !u.blocked }, { merge: true });
  };

  return (
    <div className="container py-10 space-y-8">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Admin Dashboard</h1>

      <section className="grid md:grid-cols-3 gap-4">
        {[{label:"Total Users", value: stats.totalUsers},{label:"Total Requests", value: stats.totalRequests},{label:"Total Donations", value: stats.totalDonations}].map((s,i)=> (
          <Card key={i}><CardHeader><CardTitle className="text-sm text-muted-foreground">{s.label}</CardTitle></CardHeader><CardContent className="text-3xl font-bold">{s.value}</CardContent></Card>
        ))}
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Manage Users</h2>
          <div className="flex gap-2">
            <a href="/dashboard/admin/users"><Button variant="secondary" size="sm">Open Users Page</Button></a>
            <a href="/dashboard/admin/reports"><Button variant="secondary" size="sm">Open Reports</Button></a>
          </div>
        </div>
        <Card>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Blood</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((u) => (
                  <TableRow key={u.uid}>
                    <TableCell className="font-medium">{u.name || u.uid}</TableCell>
                    <TableCell>{u.role}</TableCell>
                    <TableCell>{u.bloodGroup || "-"}</TableCell>
                    <TableCell>{u.city || "-"}</TableCell>
                    <TableCell>{u.phone || "-"}</TableCell>
                    <TableCell>{(u as any).blocked ? "Blocked" : "Active"}</TableCell>
                    <TableCell className="text-right">
                      <Button size="sm" variant={(u as any).blocked ? "secondary" : "destructive"} onClick={() => toggleBlock(u)}>
                        {(u as any).blocked ? "Unblock" : "Block"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </section>

      <section className="grid md:grid-cols-2 gap-6">
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Requests</h2>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Blood</TableHead>
                    <TableHead>City</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {requests.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell className="font-medium">{r.patientName}</TableCell>
                      <TableCell>{r.bloodGroup}</TableCell>
                      <TableCell>{r.city}</TableCell>
                      <TableCell>{new Date(r.date).toLocaleDateString()}</TableCell>
                      <TableCell>{r.status}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
        <div className="space-y-3">
          <h2 className="text-xl font-semibold">Donations</h2>
          <Card>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Donor</TableHead>
                    <TableHead>Recipient</TableHead>
                    <TableHead>Blood</TableHead>
                    <TableHead>Date</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {donations.map((d) => (
                    <TableRow key={d.id}>
                      <TableCell>{d.donorId}</TableCell>
                      <TableCell>{d.recipientId}</TableCell>
                      <TableCell>{d.bloodGroup}</TableCell>
                      <TableCell>{new Date(d.date).toLocaleDateString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </section>
    </div>
  );
}
