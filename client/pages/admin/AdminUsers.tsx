import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { collection, onSnapshot, query } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { UserProfile } from "@/context/AuthContext";
import { mockUsers } from "@/lib/mock";

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  useEffect(() => {
    if (!db) { setUsers(mockUsers); return; }
    const q = query(collection(db, "users"));
    const unsub = onSnapshot(q, (snap) => setUsers(snap.docs.map((d)=> d.data() as UserProfile)));
    return () => unsub();
  }, []);

  const toggleBlock = async (u: UserProfile) => {
    setUsers((arr) => arr.map((x) => x.uid === u.uid ? ({ ...x, blocked: !(x as any).blocked } as any) : x));
  };

  return (
    <div className="container py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Manage Users</h1>
      <Card>
        <CardHeader><CardTitle>All Users</CardTitle></CardHeader>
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
    </div>
  );
}
