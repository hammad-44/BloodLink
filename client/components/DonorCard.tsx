import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserProfile } from "@/context/AuthContext";

export default function DonorCard({ donor, onChat, onViewMap }: { donor: UserProfile; onChat: () => void; onViewMap: () => void }) {
  const available = computeAvailability(donor);
  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle className="text-lg font-bold">{donor.name || "Unnamed Donor"}</CardTitle>
        <Badge variant={available ? "default" : "destructive"}>
          {available ? "Available" : "Unavailable"}
        </Badge>
      </CardHeader>
      <CardContent className="text-sm text-muted-foreground space-y-2">
        <div className="flex gap-3 flex-wrap">
          <span>Blood: <span className="font-semibold text-foreground">{donor.bloodGroup || "-"}</span></span>
          <span>City: <span className="font-semibold text-foreground">{donor.city || "-"}</span></span>
          {donor.phone && <span>Phone: <span className="font-semibold text-foreground">{donor.phone}</span></span>}
        </div>
        <div className="flex gap-2 pt-2">
          <Button onClick={onChat}>Chat Now</Button>
          <Button variant="secondary" onClick={onViewMap}>View on Map</Button>
        </div>
      </CardContent>
    </Card>
  );
}

export function computeAvailability(d: UserProfile) {
  if (d.available === false) return false;
  if (d.lastDonatedAt) {
    const last = new Date(d.lastDonatedAt);
    const next = new Date(last.getTime() + 90 * 24 * 60 * 60 * 1000);
    if (Date.now() < next.getTime()) return false;
  }
  return true;
}
