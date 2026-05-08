import { Link, useLocation, useNavigate } from "react-router-dom";
import { Bus, LogOut, LayoutDashboard, Ticket, Search } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./ThemeToggle";

export const Navbar = () => {
  const { user, role, isGuest, signOut } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const transparent = loc.pathname === "/";

  const handleSignOut = async () => {
    await signOut();
    nav("/");
  };

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-smooth ${
        transparent
          ? "bg-transparent"
          : "bg-background/80 backdrop-blur-lg border-b border-border"
      }`}
    >
      <nav className="container mx-auto flex items-center justify-between py-4 px-4">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 rounded-2xl bg-gradient-mint grid place-items-center shadow-glow group-hover:scale-110 transition-smooth">
            <Bus className="w-5 h-5 text-white" />
          </div>
          <span className="font-display text-2xl tracking-wider text-foreground">
            OCEAN<span className="text-gradient-ocean">LINE</span>
          </span>
        </Link>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {(user || isGuest) && (
            <>
              <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                <Link to="/booking"><Search className="w-4 h-4 mr-1" /> Search</Link>
              </Button>
              {user && (
                <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                  <Link to="/history"><Ticket className="w-4 h-4 mr-1" /> My Trips</Link>
                </Button>
              )}
              {role === "admin" && (
                <Button variant="ghost" size="sm" asChild className="hidden sm:inline-flex">
                  <Link to="/admin"><LayoutDashboard className="w-4 h-4 mr-1" /> Admin</Link>
                </Button>
              )}
            </>
          )}
          {user || isGuest ? (
            <Button variant="outline" size="sm" onClick={handleSignOut}>
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline ml-1">Exit</span>
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/auth">Login</Link>
              </Button>
              <Button size="sm" asChild className="bg-gradient-mint text-white hover:opacity-90">
                <Link to="/auth?mode=signup">Sign Up</Link>
              </Button>
            </>
          )}
        </div>
      </nav>
    </header>
  );
};
