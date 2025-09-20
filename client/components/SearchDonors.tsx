import { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import DonorCard from "@/components/DonorCard";
import Map3D from "@/components/Map3D";
import { BloodGroup, UserProfile } from "@/context/AuthContext";
import { collection, getDocs, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { pkCities } from "@/lib/pk-cities";
import { mockUsers } from "@/lib/mock";

const bloodGroups: BloodGroup[] = ["A+","A-","B+","B-","AB+","AB-","O+","O-"];

type Props = { onOpenChat?: (donor: UserProfile) => void; initialBlood?: BloodGroup; initialCity?: string; autoSearch?: boolean };

export default function SearchDonors({ onOpenChat, initialBlood, initialCity, autoSearch }: Props) {
  const [blood, setBlood] = useState<BloodGroup | undefined>(initialBlood);
  const [city, setCity] = useState(initialCity || "");
  const [results, setResults] = useState<UserProfile[]>([]);
  const [view, setView] = useState<"list" | "map">("list");
  const { user } = useAuth();

  const search = async () => {
    try {
      const col = collection(db, "users");
      const filters = [where("role", "==", "donor")];
      if (blood) filters.push(where("bloodGroup", "==", blood));
      const cityLc = city.trim().toLowerCase();
      if (cityLc) filters.push(where("city_lc", "==", cityLc));
      const q = query(col, ...filters);
      const snap = await getDocs(q);
      const donors: UserProfile[] = snap.docs.map((d) => d.data() as UserProfile);
      setResults(donors);
      if (donors.length) setView("list");
    } catch {
      const cityLc = city.trim().toLowerCase();
      const donors = mockUsers.filter((u) => u.role === "donor").filter((u) => (blood ? u.bloodGroup === blood : true)).filter((u) => (cityLc ? u.city_lc === cityLc : true));
      setResults(donors as any);
      if (donors.length) setView("list");
    }
  };

  useEffect(() => {
    if (autoSearch && (initialBlood || initialCity)) {
      search();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
        <div className="md:col-span-1">
          <Label>Blood Group</Label>
          <Select onValueChange={(v) => setBlood(v as BloodGroup)} value={blood as string}>
            <SelectTrigger>
              <SelectValue placeholder="Select" />
            </SelectTrigger>
            <SelectContent>
              {bloodGroups.map((b) => (
                <SelectItem key={b} value={b}>{b}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-2">
          <Label>City</Label>
          <Select value={city} onValueChange={(v) => setCity(v)}>
            <SelectTrigger>
              <SelectValue placeholder="Select city" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {pkCities.map((c) => (
                <SelectItem key={c} value={c}>{c}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-1 flex items-end">
          <Button className="w-full" onClick={search}>Search</Button>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="text-sm text-muted-foreground">{results.length} donors</div>
        <div className="inline-flex rounded border p-1">
          <button className={`px-3 py-1 rounded ${view === "list" ? "bg-primary text-primary-foreground" : ""}`} onClick={() => setView("list")}>List</button>
          <button className={`px-3 py-1 rounded ${view === "map" ? "bg-primary text-primary-foreground" : ""}`} onClick={() => setView("map")}>3D Map</button>
        </div>
      </div>

      {view === "list" ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {results.map((d) => (
            <DonorCard key={d.uid} donor={d} onChat={() => onOpenChat(d)} onViewMap={() => setView("map")} />
          ))}
        </div>
      ) : (
        <Map3D donors={results} />
      )}
    </div>
  );
}
