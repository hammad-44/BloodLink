import { ReactNode, createContext, useContext, useEffect, useMemo, useState } from "react";
import { 
  User, 
  onAuthStateChanged, 
  signOut, 
  sendEmailVerification 
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export type UserRole = "donor" | "recipient" | "admin";
export type BloodGroup =
  | "A+"
  | "A-"
  | "B+"
  | "B-"
  | "AB+"
  | "AB-"
  | "O+"
  | "O-";

export interface UserProfile {
  uid: string;
  name: string;
  role: UserRole;
  bloodGroup?: BloodGroup;
  city?: string;
  city_lc?: string;
  phone?: string;
  available?: boolean;
  lastDonatedAt?: string;
  nextAvailableDate?: string;
  lat?: number;
  lng?: number;
  updatedAt?: any;
  createdAt?: any;
  blocked?: boolean;
}

interface Ctx {
  user: User | null;
  profile: UserProfile | null;
  role: UserRole | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
  logout: () => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
}

const AuthContext = createContext<Ctx | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const role = profile?.role ?? null;

  useEffect(() => {
    if (!auth) {
      setLoading(false);
      return;
    }
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        await loadProfile(u.uid);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const loadProfile = async (uid: string) => {
    if (!db) return;
    const snap = await getDoc(doc(db, "users", uid));
    if (snap.exists()) setProfile(snap.data() as UserProfile);
    else setProfile({ uid, name: "", role: "recipient" });
  };

  const refreshProfile = async () => {
    if (!user) return;
    await loadProfile(user.uid);
  };

  const logout = async () => {
    if (!auth) return;
    await signOut(auth);
    setProfile(null);
  };

  // NEW: Resend verification email
  const resendVerificationEmail = async () => {
    if (auth.currentUser && !auth.currentUser.emailVerified) {
      await sendEmailVerification(auth.currentUser);
    }
  };

  const value = useMemo(
    () => ({ user, profile, role, loading, refreshProfile, logout, resendVerificationEmail }),
    [user, profile, role, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

function removeUndefined<T extends Record<string, any>>(obj: T): T {
  const out: Record<string, any> = {};
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || (typeof v === "number" && !Number.isFinite(v))) return;
    out[k] = v;
  });
  return out as T;
}

export async function upsertProfile(p: UserProfile) {
  const normalized: UserProfile = {
    ...p,
    city_lc: p.city?.trim().toLowerCase(),
    updatedAt: serverTimestamp(),
  };
  const cleaned = removeUndefined(normalized);
  await setDoc(doc(db, "users", p.uid), cleaned, { merge: true });
}
