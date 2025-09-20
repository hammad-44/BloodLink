import { UserProfile, BloodGroup } from "@/context/AuthContext";
import { mockUsers } from "./mock";

export type MatchRequest = { bloodGroup?: BloodGroup; city?: string };

export function matchDonors(req: MatchRequest): UserProfile[] {
  const cityLc = req.city?.trim().toLowerCase();
  return mockUsers.filter((u) =>
    u.role === "donor" &&
    (req.bloodGroup ? u.bloodGroup === req.bloodGroup : true) &&
    (cityLc ? u.city_lc === cityLc : true) &&
    (u.available !== false)
  );
}
