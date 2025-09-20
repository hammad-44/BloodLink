import DashboardPanel from "@/components/DashboardPanel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";

export default function DonorDashboard() {
  return (
    <div className="container py-10 space-y-6">
      <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">Donor Dashboard</h1>
      <DashboardPanel />
      <Card>
        <CardHeader><CardTitle>History</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">View your past donations and activity.</p>
          <Button asChild><Link to="/history">Open History</Link></Button>
        </CardContent>
      </Card>
    </div>
  );
}
