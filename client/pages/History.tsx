import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { mockDonations, mockRequests } from "@/lib/mock";

export default function HistoryPage() {
  const { user, profile } = useAuth();
  const [view, setView] = useState<"donations" | "requests">("donations");
  useEffect(() => {
    if (profile?.role === "recipient") setView("requests");
  }, [profile?.role]);

  if (!user) return <div className="container py-12"><div className="rounded-xl border p-8 text-center">Please login</div></div>;

  return (
    <div className="container py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">History</h1>
      <div className="inline-flex rounded border p-1">
        <button className={`px-3 py-1 rounded ${view === "donations" ? "bg-primary text-primary-foreground" : ""}`} onClick={() => setView("donations")}>Donations</button>
        <button className={`px-3 py-1 rounded ${view === "requests" ? "bg-primary text-primary-foreground" : ""}`} onClick={() => setView("requests")}>Requests</button>
      </div>

      {view === "donations" ? (
        <Card>
          <CardHeader><CardTitle>Your Donations</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Recipient</TableHead>
                  <TableHead>Blood</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockDonations.filter((d) => d.donorId === user.uid).map((d) => (
                  <TableRow key={d.id}>
                    <TableCell>{d.id}</TableCell>
                    <TableCell>{d.recipientId}</TableCell>
                    <TableCell>{d.bloodGroup}</TableCell>
                    <TableCell>{new Date(d.date).toLocaleDateString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader><CardTitle>Your Requests</CardTitle></CardHeader>
          <CardContent className="p-0">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>ID</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Blood</TableHead>
                  <TableHead>City</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {mockRequests.filter((r) => r.recipientId === user.uid).map((r) => (
                  <TableRow key={r.id}>
                    <TableCell>{r.id}</TableCell>
                    <TableCell>{r.patientName}</TableCell>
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
      )}
    </div>
  );
}
