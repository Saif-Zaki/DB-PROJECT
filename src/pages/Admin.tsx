import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Activity, DollarSign, Plus, RefreshCcw, Ticket, TrendingUp, Users, Bus as BusIcon, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useAuth } from "@/contexts/AuthContext";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";

type Stats = { trips: number; passengers: number; revenue: number; refunds: number };
type Activity = { id: string; created_at: string; total_price: number; seat_numbers: number[]; trips: { departure_city: string; arrival_city: string } | null };

const Admin = () => {
  const { role, loading: authLoading } = useAuth();
  const [stats, setStats] = useState<Stats>({ trips: 0, passengers: 0, revenue: 0, refunds: 0 });
  const [activity, setActivity] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    bus_number: "", departure_city: "", arrival_city: "",
    departure_time: "", arrival_time: "", price: "45", total_seats: "40",
  });

  const load = async () => {
    setLoading(true);
    const [{ count: tripCount }, { data: bookings }] = await Promise.all([
      supabase.from("trips").select("*", { count: "exact", head: true }),
      supabase.from("bookings").select("id, created_at, total_price, seat_numbers, trips(departure_city, arrival_city)").order("created_at", { ascending: false }).limit(20),
    ]);
    const today = new Date(); today.setHours(0,0,0,0);
    const todays = (bookings ?? []).filter(b => new Date(b.created_at) >= today);
    const revenue = (bookings ?? []).reduce((s, b: any) => s + Number(b.total_price), 0);
    const passengers = todays.reduce((s, b: any) => s + (b.seat_numbers?.length ?? 0), 0);
    setStats({ trips: tripCount ?? 0, passengers, revenue, refunds: 0 });
    setActivity((bookings ?? []) as any);
    setLoading(false);
  };

  useEffect(() => { if (role === "admin") load(); }, [role]);

  if (authLoading) return <div className="min-h-screen grid place-items-center"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>;
  if (role !== "admin") return <Navigate to="/" replace />;

  const addTrip = async () => {
    const { error } = await supabase.from("trips").insert({
      bus_number: form.bus_number,
      departure_city: form.departure_city,
      arrival_city: form.arrival_city,
      departure_time: new Date(form.departure_time).toISOString(),
      arrival_time: new Date(form.arrival_time).toISOString(),
      price: Number(form.price),
      total_seats: Number(form.total_seats),
      available_seats: Number(form.total_seats),
    });
    if (error) return toast.error(error.message);
    toast.success("Trip added");
    setOpen(false);
    load();
  };

  const cards = [
    { icon: BusIcon, label: "Total trips", value: stats.trips, hint: "active routes" },
    { icon: Users, label: "Today's passengers", value: stats.passengers, hint: "tickets sold today" },
    { icon: DollarSign, label: "Revenue", value: `$${stats.revenue.toFixed(0)}`, hint: "all-time" },
    { icon: RefreshCcw, label: "Refund requests", value: stats.refunds, hint: "pending" },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
          <div>
            <span className="text-xs uppercase tracking-widest text-accent font-semibold">Admin</span>
            <h1 className="font-display text-5xl">Dashboard</h1>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={load} className="rounded-xl"><RefreshCcw className="w-4 h-4 mr-1" /> Refresh</Button>
            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-mint text-white rounded-xl shadow-glow"><Plus className="w-4 h-4 mr-1" /> Add trip</Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader><DialogTitle className="font-display text-2xl">New trip</DialogTitle></DialogHeader>
                <div className="grid gap-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Bus #</Label><Input value={form.bus_number} onChange={(e) => setForm({ ...form, bus_number: e.target.value })} placeholder="OC-700" /></div>
                    <div><Label>Price</Label><Input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>From</Label><Input value={form.departure_city} onChange={(e) => setForm({ ...form, departure_city: e.target.value })} /></div>
                    <div><Label>To</Label><Input value={form.arrival_city} onChange={(e) => setForm({ ...form, arrival_city: e.target.value })} /></div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div><Label>Departs</Label><Input type="datetime-local" value={form.departure_time} onChange={(e) => setForm({ ...form, departure_time: e.target.value })} /></div>
                    <div><Label>Arrives</Label><Input type="datetime-local" value={form.arrival_time} onChange={(e) => setForm({ ...form, arrival_time: e.target.value })} /></div>
                  </div>
                  <div><Label>Total seats</Label><Input type="number" value={form.total_seats} onChange={(e) => setForm({ ...form, total_seats: e.target.value })} /></div>
                  <Button onClick={addTrip} className="bg-gradient-mint text-white">Save trip</Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Stat cards */}
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((c, i) => (
            <div key={c.label} className="rounded-3xl bg-gradient-card border border-border p-6 shadow-soft hover:shadow-glow hover:-translate-y-0.5 transition-smooth fade-in-up" style={{ animationDelay: `${i*0.05}s` }}>
              <div className="flex items-center justify-between">
                <div className="w-12 h-12 rounded-2xl bg-gradient-mint grid place-items-center text-white shadow-glow"><c.icon className="w-5 h-5" /></div>
                <TrendingUp className="w-4 h-4 text-accent" />
              </div>
              <div className="font-display text-4xl mt-4">{c.value}</div>
              <div className="text-xs uppercase tracking-widest text-muted-foreground mt-1">{c.label}</div>
              <div className="text-xs text-muted-foreground mt-1">{c.hint}</div>
            </div>
          ))}
        </div>

        {/* Activity feed */}
        <div className="grid lg:grid-cols-3 gap-6 mt-8">
          <div className="lg:col-span-2 rounded-3xl bg-gradient-card border border-border shadow-soft p-6">
            <div className="flex items-center gap-2 mb-4">
              <Activity className="w-5 h-5 text-accent" />
              <h2 className="font-display text-2xl">Recent activity</h2>
            </div>
            {loading ? (
              <div className="grid place-items-center py-12"><Loader2 className="w-6 h-6 animate-spin text-accent" /></div>
            ) : activity.length === 0 ? (
              <p className="text-muted-foreground py-8 text-center">No bookings yet.</p>
            ) : (
              <ul className="divide-y divide-border">
                {activity.map((a) => (
                  <li key={a.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-accent/10 text-accent grid place-items-center"><Ticket className="w-4 h-4" /></div>
                      <div>
                        <div className="font-semibold text-sm">New booking · {a.seat_numbers.length} seat(s)</div>
                        <div className="text-xs text-muted-foreground">{a.trips?.departure_city} → {a.trips?.arrival_city} · {format(new Date(a.created_at), "MMM d, HH:mm")}</div>
                      </div>
                    </div>
                    <div className="font-display text-lg">${Number(a.total_price).toFixed(0)}</div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-3xl bg-gradient-hero text-white p-6 shadow-glow">
            <h2 className="font-display text-2xl">Quick actions</h2>
            <p className="text-white/80 text-sm mt-1">Move fast on common tasks.</p>
            <div className="grid gap-2 mt-4">
              <Button onClick={() => setOpen(true)} className="bg-white text-primary hover:bg-highlight hover:text-white justify-start rounded-xl h-12">
                <Plus className="w-4 h-4 mr-2" /> Add new trip
              </Button>
              <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 justify-start rounded-xl h-12">
                <Users className="w-4 h-4 mr-2" /> Manage drivers
              </Button>
              <Button variant="outline" className="border-white/30 bg-white/10 text-white hover:bg-white/20 justify-start rounded-xl h-12">
                <RefreshCcw className="w-4 h-4 mr-2" /> Process refunds
              </Button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Admin;
