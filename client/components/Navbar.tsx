import { Link, NavLink, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useMemo } from "react";

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const isLoggedIn = !!user;

  const navItem = (to: string, label: string) => (
    <NavLink
      to={to}
      className={({ isActive }) =>
        `px-3 py-2 rounded-md text-sm font-medium transition-colors ${
          isActive ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
        }`
      }
    >
      {label}
    </NavLink>
  );

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded bg-primary text-primary-foreground font-bold">BL</span>
          <span className="text-lg font-extrabold tracking-tight">BloodLink</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {navItem("/", "Home")}
          {navItem("/about", "About")}
          {navItem("/donors", "Donors")}
          {navItem("/request", "Request Blood")}
          {isLoggedIn && navItem("/chat", "Chat")}
          {isLoggedIn && profile?.role === "donor" && navItem("/dashboard/donor", "Donor")}
          {isLoggedIn && profile?.role === "recipient" && navItem("/dashboard/recipient", "Recipient")}
          {isLoggedIn && profile?.role === "admin" && navItem("/dashboard/admin", "Admin")}
          {isLoggedIn && navItem("/history", "History")}
        </nav>
        <div className="flex items-center gap-3">
          {isLoggedIn ? (
            <>
              <span className="hidden sm:block text-sm text-muted-foreground">
                {profile?.name || user.email}
              </span>
              <Button variant="destructive" size="sm" onClick={() => logout().then(() => navigate("/"))}>
                Logout
              </Button>
            </>
          ) : (
            <Button asChild size="sm">
              <Link to="/auth">Login / Sign up</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
