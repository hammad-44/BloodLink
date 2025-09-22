import { Link, NavLink, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { useState } from "react";
import { Home, Info, Search, Heart, MessageCircle, History, Settings, User,LayoutDashboard  } from "lucide-react";
import { LogOut } from "lucide-react";
import { Menu, X } from "lucide-react";

export default function Navbar() {
  const { user, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const isLoggedIn = !!user;

  // Determine if donors page should be shown
  const shouldShowDonorsPage = !isLoggedIn || (profile?.role !== "donor");

  const navItem = (to: string, label: string, icon?: React.ReactNode) => (
    <NavLink
      to={to}
      onClick={() => setIsMenuOpen(false)}
      className={({ isActive }) =>
        `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center space-x-2 ${
          isActive
            ? "bg-gradient-to-r from-rose-500 to-red-500 text-white"
            : "text-gray-700 hover:text-gray-900 hover:bg-gray-100"
        }`
      }
    >
      {icon && <span>{icon}</span>}
      <span>{label}</span>
    </NavLink>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/80 backdrop-blur-xl supports-[backdrop-filter]:bg-white/60 shadow-sm">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-r from-rose-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg">
            <Heart className="h-5 w-5 text-white" />
          </div>
          <span className="text-lg font-extrabold bg-gradient-to-r from-rose-600 to-red-600 bg-clip-text text-transparent">
            BloodLink
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-2">
          {navItem("/", "Home", <Home className="h-4 w-4" />)}
          {shouldShowDonorsPage && navItem("/donors", "Find Donors", <Search className="h-4 w-4" />)}
          {navItem("/request", "Request Blood", <Heart className="h-4 w-4" />)}
          {isLoggedIn && navItem("/chat", "Messages", <MessageCircle className="h-4 w-4" />)}
          {isLoggedIn && navItem("/history", "History", <History className="h-4 w-4" />)}
          {isLoggedIn && navItem("/dashboard", "Dashboard", <LayoutDashboard className="h-4 w-4" />)}
          {isLoggedIn && profile?.role === "admin" && navItem("/dashboard/admin", "Admin", <Settings className="h-4 w-4" />)}
        </nav>

        {/* Right side (Auth Buttons + Hamburger) */}
        <div className="flex items-center gap-3">
          {/* Desktop Auth */}
          {isLoggedIn ? (
            <div className="hidden md:flex items-center gap-3">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">
                  {profile?.name || user?.email}
                </span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => logout().then(() => navigate("/"))}
                className="border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Logout
              </Button>
            </div>
          ) : (
            <div className="hidden md:block">
              <Button asChild variant="outline" size="sm" className="border-2 border-rose-200 text-rose-600">
                <Link to="/auth">Login</Link>
              </Button>
            </div>
          )}

          {/* Hamburger Button (always visible on mobile) */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="md:hidden bg-white border-t shadow-lg p-4 space-y-4">
          {isLoggedIn && (
            <div className="flex items-center gap-2 border-b pb-3">
              <User className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium text-gray-700">
                {profile?.name || user?.email}
              </span>
            </div>
          )}

          <div className="space-y-2">
            {navItem("/", "Home", <Home className="h-4 w-4" />)}
            {shouldShowDonorsPage && navItem("/donors", "Find Donors", <Search className="h-4 w-4" />)}
            {navItem("/request", "Request Blood", <Heart className="h-4 w-4" />)}
            {isLoggedIn && navItem("/chat", "Messages", <MessageCircle className="h-4 w-4" />)}
            {isLoggedIn && navItem("/history", "History", <History className="h-4 w-4" />)}
            {isLoggedIn && profile?.role === "admin" && navItem("/dashboard/admin", "Admin", <Settings className="h-4 w-4" />)}
          </div>

          {isLoggedIn ? (
            <Button
              variant="outline"
              size="sm"
              onClick={() => logout().then(() => navigate("/"))}
              className="w-full border-2 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
            >
              <LogOut className="h-4 w-4 mr-2" />
              Logout
            </Button>
          ) : (
            <Button asChild variant="outline" size="sm" className="w-full border-2 border-rose-200 text-rose-600">
              <Link to="/auth">Login</Link>
            </Button>
          )}
        </div>
      )}
    </header>
  );
}
