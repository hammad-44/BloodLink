import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import SearchDonors from "@/components/SearchDonors";
import { useState } from "react";
import { UserProfile } from "@/context/AuthContext";
import ChatWindow from "@/components/ChatWindow";
import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export default function RecipientDashboard() {
  const [chatWith, setChatWith] = useState<UserProfile | null>(null);
  const { user, profile } = useAuth();
  return (
    <div className="container py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Recipient Dashboard</h1>
      <Card>
        <CardHeader><CardTitle>Find Donors</CardTitle></CardHeader>
        <CardContent>
          <SearchDonors onOpenChat={(d) => setChatWith(d)} />
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>History</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">Track your requests and fulfillments.</p>
          <Button asChild><Link to="/history">Open History</Link></Button>
        </CardContent>
      </Card>
      {chatWith && user && (
        <ChatWindow meUid={user.uid} meName={profile?.name} peerUid={chatWith.uid} peerName={chatWith.name} open onClose={() => setChatWith(null)} />
      )}
    </div>
  );
}
