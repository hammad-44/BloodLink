import { PropsWithChildren } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth, UserRole } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { sendEmailVerification } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function ProtectedRoute({ children, roles }: PropsWithChildren<{ roles?: UserRole[] | "any" }>) {
  const { user, profile, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="container py-12"><div className="rounded-xl border p-8 text-center">Loading...</div></div>;
  if (!user) return <Navigate to="/auth" replace state={{ from: location }} />;

  // Email verification gate
  if (!user.emailVerified) {
    return (
      <div className="container py-12">
        <div className="rounded-xl border p-8 text-center space-y-3">
          <div className="font-semibold">Please verify your email to continue</div>
          <div className="text-sm text-muted-foreground">We sent a verification email to {user.email}. Click the link in the email, then refresh this page.</div>
          <Button onClick={async () => { if (auth.currentUser) await sendEmailVerification(auth.currentUser); }}>Resend verification email</Button>
        </div>
      </div>
    );
  }

  // Role access control (default role recipient when missing)
  const role: UserRole = (profile?.role as UserRole) || "recipient";
  if (!roles || roles === "any") return <>{children}</>;
  if (!roles.includes(role)) return <div className="container py-12"><div className="rounded-xl border p-8 text-center">Not authorized</div></div>;
  return <>{children}</>;
}
