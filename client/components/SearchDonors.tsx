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
import { Search, List, Map, Filter, Users, Heart } from "lucide-react";

const bloodGroups: BloodGroup[] = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

type Props = { onOpenChat?: (donor: UserProfile) => void; initialBlood?: BloodGroup; initialCity?: string; autoSearch?: boolean };

export default function SearchDonors({ onOpenChat, initialBlood, initialCity, autoSearch }: Props) {
  const [blood, setBlood] = useState<BloodGroup | undefined>(initialBlood);
  const [results, setResults] = useState<UserProfile[]>([]);
  const [view, setView] = useState<"list" | "map">("list");
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const search = async () => {
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };
  const [cityQuery, setCityQuery] = useState("");
  const [city, setCity] = useState(initialCity || "");
  const [showSuggestions, setShowSuggestions] = useState(false);

  const filteredCities = useMemo(() => {
    if (!cityQuery.trim()) return [];
    const queryParts = cityQuery.toLowerCase().split(/\s+/).filter(Boolean);

    return pkCities.filter((c) =>
      queryParts.every((part) => c.toLowerCase().includes(part))
    );
  }, [cityQuery]);

  useEffect(() => {
    if (autoSearch && (initialBlood || initialCity)) {
      search();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const availableDonors = results.filter(donor => {
    if (donor.available === false) return false;
    if (donor.lastDonatedAt) {
      const last = new Date(donor.lastDonatedAt);
      const next = new Date(last.getTime() + 90 * 24 * 60 * 60 * 1000);
      if (Date.now() < next.getTime()) return false;
    }
    return true;
  });

  return (
    <div className="space-y-8">
      {/* Enhanced Search Header */}
      <div className="text-center space-y-4 mb-8">
        <div className="flex items-center justify-center space-x-2">
          <Search className="h-8 w-8 text-rose-500" />
          <h2 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
            Find Blood Donors
          </h2>
        </div>
        <p className="text-gray-600 max-w-xl mx-auto">
          Search our verified donor database to find compatible blood donors in your area.
        </p>
      </div>

      {/* Enhanced Search Form */}
      <div className="bg-gradient-to-r from-rose-50 to-red-50 p-6 rounded-2xl border-2 border-rose-100 shadow-lg">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="space-y-2">
            <Label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
              <Heart className="h-4 w-4 text-red-500" />
              <span>Blood Group</span>
            </Label>
            <Select onValueChange={(v) => setBlood(v as BloodGroup)} value={blood as string}>
              <SelectTrigger className="border-2 border-white/80 focus:border-rose-300 bg-white/90 backdrop-blur-sm rounded-lg">
                <SelectValue placeholder="Select blood type" />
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
          <div className="md:col-span-2 space-y-2 relative">
            <Label className="flex items-center space-x-2 text-sm font-semibold text-gray-700">
              <Map className="h-4 w-4 text-blue-500" />
              <span>City</span>
            </Label>
            <Input
              type="text"
              placeholder="Start typing city..."
              value={cityQuery || city}
              onChange={(e) => {
                setCityQuery(e.target.value);
                setCity(""); // reset selected city
                setShowSuggestions(true);
              }}
              onFocus={() => setShowSuggestions(true)}
              className="border-2 border-white/80 focus:border-rose-300 bg-white/90 backdrop-blur-sm rounded-lg"
            />

            {/* Suggestions dropdown */}
            {showSuggestions && filteredCities.length > 0 && (
              <ul className="absolute z-10 bg-white border rounded-lg mt-1 max-h-60 overflow-y-auto shadow-lg w-full">
                {filteredCities.map((c) => (
                  <li
                    key={c}
                    onClick={() => {
                      setCity(c);
                      setCityQuery(c);
                      setShowSuggestions(false);
                    }}
                    className="px-3 py-2 cursor-pointer hover:bg-rose-50"
                  >
                    {c}
                  </li>
                ))}
              </ul>
            )}

            {/* No results */}
            {showSuggestions && cityQuery && filteredCities.length === 0 && (
              <div className="absolute z-10 bg-white border rounded-lg mt-1 p-3 shadow-lg w-full text-gray-500 text-sm">
                No cities found
              </div>
            )}
          </div>

          <div className="flex items-end">
            <Button
              className="w-full bg-gradient-to-r from-rose-500 to-red-500 hover:from-rose-600 hover:to-red-600 text-white font-semibold py-3 rounded-lg transition-all duration-200 transform hover:scale-105"
              onClick={search}
              disabled={loading}
            >
              {loading ? (
                <div className="flex items-center space-x-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Searching...</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4" />
                  <span>Search</span>
                </div>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Results Summary */}
      <div className="flex items-center justify-between bg-white p-4 rounded-xl border shadow-sm">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Users className="h-5 w-5 text-blue-500" />
            <span className="font-semibold text-gray-800">
              {results.length} donors found
            </span>
          </div>
          {results.length > 0 && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-green-600 font-medium">
                {availableDonors.length} available now
              </span>
            </div>
          )}
        </div>

        {results.length > 0 && (
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <button
              className={`px-4 py-2 rounded-md transition-all duration-200 flex items-center space-x-2 ${view === "list"
                ? "bg-white text-rose-600 shadow-sm font-semibold"
                : "text-gray-600 hover:text-gray-800"
                }`}
              onClick={() => setView("list")}
            >
              <List className="h-4 w-4" />
              <span>List View</span>
            </button>
            <button
              className={`px-4 py-2 rounded-md transition-all duration-200 flex items-center space-x-2 ${view === "map"
                ? "bg-white text-rose-600 shadow-sm font-semibold"
                : "text-gray-600 hover:text-gray-800"
                }`}
              onClick={() => setView("map")}
            >
              <Map className="h-4 w-4" />
              <span>3D Map</span>
            </button>
          </div>
        )}
      </div>

      {/* Results Display */}
      {results.length === 0 && !loading && (
        <div className="text-center py-12 bg-gradient-to-br from-gray-50 to-rose-50 rounded-2xl border-2 border-dashed border-gray-300">
          <div className="space-y-4">
            <div className="text-6xl">🔍</div>
            <div className="text-xl font-semibold text-gray-700">No donors found</div>
            <div className="text-gray-500">
              Try adjusting your search criteria or check back later for new donors.
            </div>
          </div>
        </div>
      )}

      {view === "list" && results.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {results.map((d) => (
            <div key={d.uid} className="transform transition-all duration-300 hover:scale-[1.02]">
              <DonorCard
                donor={d}
                onChat={() => onOpenChat?.(d)}
                onViewMap={() => setView("map")}
              />
            </div>
          ))}
        </div>
      ) : view === "map" && results.length > 0 ? (
        <div className="space-y-4">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center space-x-2">
              <Map className="h-5 w-5 text-blue-500" />
              <span className="font-semibold text-blue-800">3D Map View</span>
            </div>
            <p className="text-sm text-blue-700 mt-1">
              Interactive map showing donor locations. Click on markers to view donor details.
            </p>
          </div>
          <Map3D donors={results} />
        </div>
      ) : null}

      {/* Quick Filters */}
      {results.length > 6 && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-200">
          <div className="flex items-center space-x-2 mb-4">
            <Filter className="h-5 w-5 text-blue-500" />
            <span className="font-semibold text-gray-800">Quick Filters</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 hover:bg-blue-100 text-blue-700"
              onClick={() => setResults(availableDonors)}
            >
              Available Only ({availableDonors.length})
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="border-blue-200 hover:bg-blue-100 text-blue-700"
              onClick={() => search()}
            >
              Show All ({results.length})
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}