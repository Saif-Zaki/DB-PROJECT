import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { z } from "zod";
import { Bus, Loader2, ShieldCheck, UserCog, User as UserIcon } from "lucide-react";
// import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";
import { AnimatedBus } from "@/components/AnimatedBus";
import axios from 'axios'

const ADMIN_EMAIL = "admin@oceanline.app";
const ADMIN_PASSWORD = "Admin@OceanLine2025";

const signupSchema = z.object({
  fullName: z.string().trim().min(2, "Name too short").max(80),
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(8, "Min 8 characters").max(72),
});

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email").max(255),
  password: z.string().min(1, "Required").max(72),
});

type Role = "passenger" | "driver" | "admin";

const roleCards: { id: Role; icon: any; title: string; desc: string }[] = [
  { id: "passenger", icon: UserIcon, title: "Passenger", desc: "Book seats and travel." },
  { id: "driver", icon: Bus, title: "Driver", desc: "Manage your routes." },
  { id: "admin", icon: ShieldCheck, title: "Admin", desc: "Predefined login only." },
];
const API = axios.create({
  baseURL: "https://booking-bus-system-production.up.railway.app",
});

const Auth = () => {
  const [params] = useSearchParams();
  const initialMode = params.get("mode") === "signup" ? "signup" : "login";
  const [mode, setMode] = useState<"login" | "signup">(initialMode);
  const [role, setRole] = useState<Role>("passenger");
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ fullName: "", email: "", password: "" });
  const nav = useNavigate();
  const { user } = useAuth();

  useEffect(() => {
    if (user) nav("/booking");
  }, [user, nav]);

  // Auto-fill admin creds when admin role + login selected
  useEffect(() => {
    if (role === "admin" && mode === "login") {
      setForm((f) => ({ ...f, email: ADMIN_EMAIL, password: ADMIN_PASSWORD }));
    }
  }, [role, mode]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // ================= SIGNUP =================
      if (mode === "signup") {
        if (role === "admin") {
          toast.error("Admin accounts cannot sign up.");
          setLoading(false);
          return;
        }

        const parsed = signupSchema.safeParse(form);

        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          setLoading(false);
          return;
        }
        const [firstName, ...rest] = parsed.data.fullName.trim().split(" ");
        const lastName = rest.join(" ");
        const res = await API.post("/api/auth/registration", {
          firstName,
          lastName,
          email: parsed.data.email,
          password: parsed.data.password,
          
        });
        console.log(res);
        toast.success(res.data.message || "Account created!");
        nav("/booking");
      }

      // ================= LOGIN =================
      else {
        // ADMIN LOGIN
        if (role === "admin") {
          const res = await API.post("/auth/login", {
            email: ADMIN_EMAIL,
            password: ADMIN_PASSWORD,
          });

          localStorage.setItem("token", res.data.token);

          toast.success("Welcome back, Admin");
          nav("/admin");
          return;
        }

        const parsed = loginSchema.safeParse(form);

        if (!parsed.success) {
          toast.error(parsed.error.issues[0].message);
          setLoading(false);
          return;
        }

        const res = await API.post("/auth/login", {
          email: parsed.data.email,
          password: parsed.data.password,
        });

        // حفظ التوكن
        localStorage.setItem("token", res.data.token);

        toast.success("Welcome back!");
        nav("/booking");
      }
    } catch (err: any) {
      toast.error(
        err?.response?.data?.message || "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen relative grid lg:grid-cols-2">
      {/* Left visual */}
      <div className="relative hidden lg:block overflow-hidden">
        <AnimatedBus />
        <div className="relative z-10 h-full flex flex-col justify-between p-12 text-white">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-mint grid place-items-center shadow-glow">
              <Bus className="w-5 h-5" />
            </div>
            <span className="font-display text-2xl tracking-wider">OCEANLINE</span>
          </Link>
          <div>
            <h2 className="font-display text-6xl leading-[0.95] max-w-md">
              Your next journey starts <span className="text-gradient-ocean">here.</span>
            </h2>
            <p className="mt-4 text-white/80 max-w-md">Sign in to manage trips, view tickets, and pick the perfect seat.</p>
          </div>
        </div>
      </div>

      {/* Right form */}
      <div className="flex items-center justify-center p-6 md:p-10 bg-background">
        <div className="w-full max-w-md scale-in">
          <div className="lg:hidden mb-8">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-mint grid place-items-center shadow-glow">
                <Bus className="w-5 h-5 text-white" />
              </div>
              <span className="font-display text-2xl">OCEANLINE</span>
            </Link>
          </div>

          <h1 className="font-display text-4xl md:text-5xl">
            {mode === "login" ? "Welcome back" : "Create account"}
          </h1>
          <p className="text-muted-foreground mt-2">
            {mode === "login" ? "Sign in to continue your journey." : "Join in seconds — no commitments."}
          </p>

          {/* Role switcher */}
          <div className="grid grid-cols-3 gap-2 mt-6">
            {roleCards.map((r) => (
              <button
                type="button"
                key={r.id}
                onClick={() => setRole(r.id)}
                className={`p-3 rounded-2xl border text-left transition-smooth ${role === r.id
                  ? "bg-gradient-mint text-white border-transparent shadow-glow"
                  : "bg-card border-border hover:border-accent"
                  }`}
              >
                <r.icon className="w-5 h-5" />
                <div className="font-display text-lg mt-1">{r.title}</div>
                <div className={`text-[11px] leading-tight ${role === r.id ? "text-white/80" : "text-muted-foreground"}`}>{r.desc}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === "signup" && role !== "admin" && (
              <div>
                <Label htmlFor="fullName">Full name</Label>
                <Input id="fullName" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} placeholder="Jane Cooper" className="h-12 rounded-xl mt-1" />
              </div>
            )}
            <div>
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@oceanline.app" className="h-12 rounded-xl mt-1" disabled={role === "admin"} />
            </div>
            <div>
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} placeholder="••••••••" className="h-12 rounded-xl mt-1" disabled={role === "admin"} />
            </div>

            {role === "admin" && (
              <div className="rounded-xl bg-muted p-3 text-xs text-muted-foreground">
                Admin uses predefined credentials. Click <b>Continue</b> to sign in.
              </div>
            )}

            <Button type="submit" disabled={loading} className="w-full h-12 rounded-xl bg-gradient-mint text-white hover:opacity-90 shadow-glow text-base">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : mode === "login" ? "Continue" : "Create account"}
            </Button>
          </form>

          {role !== "admin" && (
            <p className="text-center text-sm text-muted-foreground mt-6">
              {mode === "login" ? "New here?" : "Already have an account?"}{" "}
              <button onClick={() => setMode(mode === "login" ? "signup" : "login")} className="text-accent font-semibold hover:underline">
                {mode === "login" ? "Create account" : "Sign in"}
              </button>
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
