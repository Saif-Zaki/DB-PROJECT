import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { ArrowRight, CalendarIcon, Clock, MapPin, Search, SlidersHorizontal, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Navbar } from "@/components/Navbar";
import { Skeleton } from "@/components/ui/skeleton";

const CITIES = [
  "New York", "Boston", "Washington DC", "Los Angeles",
  "San Francisco", "Chicago", "Detroit", "Miami", "Orlando",
];

type Trip = {
  id: string; bus_number: string;
  departure_city: string; arrival_city: string;
  departure_time: string; arrival_time: string;
  price: number; available_seats: number; total_seats: number;
};

const Booking = () => {
  const nav = useNavigate();
  const [from, setFrom] = useState<string>("");
  const [to, setTo] = useState<string>("");
  const [date, setDate] = useState<string>("");
  const [trips, setTrips] = useState<Trip[]>([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState<"early" | "cheap">("early");

  const fetchTrips = async () => {
    setLoading(true);
    let q = supabase.from("trips").select("*").order("departure_time");
    if (from) q = q.eq("departure_city", from);
    if (to) q = q.eq("arrival_city", to);
    if (date) {
      const start = new Date(date); start.setHours(0,0,0,0);
      const end = new Date(date); end.setHours(23,59,59,999);
      q = q.gte("departure_time", start.toISOString()).lte("departure_time", end.toISOString());
    }
    const { data } = await q;
    setTrips((data ?? []) as Trip[]);
    setLoading(false);
  };

  useEffect(() => { fetchTrips(); }, []);

  const sorted = [...trips].sort((a, b) =>
    sort === "cheap" ? a.price - b.price : new Date(a.departure_time).getTime() - new Date(b.departure_time).getTime()
  );

  const duration = (a: string, b: string) => {
    const ms = new Date(b).getTime() - new Date(a).getTime();
    const h = Math.floor(ms / 3_600_000); const m = Math.floor((ms % 3_600_000) / 60_000);
    return `${h}h ${m}m`;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        {/* Search Panel */}
        <section className="container mx-auto px-4">
          <div className="rounded-3xl bg-gradient-hero p-6 md:p-8 shadow-glow text-white scale-in">
            <h1 className="font-display text-4xl md:text-5xl">Find your ride</h1>
            <p className="text-white/80 mt-1">Real-time seats. Honest prices. Zero hassle.</p>

            <div className="mt-6 grid md:grid-cols-12 gap-3">
              <div className="md:col-span-3">
                <Label className="text-white/80 text-xs uppercase tracking-wider"><MapPin className="inline w-3 h-3 mr-1" />From</Label>
                <Select value={from} onValueChange={setFrom}>
                  <SelectTrigger className="h-12 rounded-xl bg-white/10 border-white/20 text-white"><SelectValue placeholder="Departure city" /></SelectTrigger>
                  <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="md:col-span-3">
                <Label className="text-white/80 text-xs uppercase tracking-wider"><MapPin className="inline w-3 h-3 mr-1" />To</Label>
                <Select value={to} onValueChange={setTo}>
                  <SelectTrigger className="h-12 rounded-xl bg-white/10 border-white/20 text-white"><SelectValue placeholder="Arrival city" /></SelectTrigger>
                  <SelectContent>{CITIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="md:col-span-3">
                <Label className="text-white/80 text-xs uppercase tracking-wider"><CalendarIcon className="inline w-3 h-3 mr-1" />Date</Label>
                <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="h-12 rounded-xl bg-white/10 border-white/20 text-white" />
              </div>
              <div className="md:col-span-3 flex items-end">
                <Button onClick={fetchTrips} className="w-full h-12 rounded-xl bg-white text-primary hover:bg-highlight hover:text-white transition-smooth">
                  <Search className="w-4 h-4 mr-2" /> Search trips
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Results */}
        <section className="container mx-auto px-4 mt-10">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-3xl">{loading ? "Searching…" : `${sorted.length} trips found`}</h2>
            <div className="flex items-center gap-2 text-sm">
              <SlidersHorizontal className="w-4 h-4 text-muted-foreground" />
              <Select value={sort} onValueChange={(v: any) => setSort(v)}>
                <SelectTrigger className="h-10 w-40 rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="early">Earliest first</SelectItem>
                  <SelectItem value="cheap">Cheapest first</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {loading ? (
            <div className="grid gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-28 rounded-3xl shimmer" />
              ))}
            </div>
          ) : sorted.length === 0 ? (
            <div className="text-center py-20 rounded-3xl bg-muted/50 border border-dashed border-border">
              <div className="text-6xl mb-3">🚌</div>
              <h3 className="font-display text-3xl">No trips match your filters</h3>
              <p className="text-muted-foreground">Try a different date or route.</p>
            </div>
          ) : (
            <div className="grid gap-4">
              {sorted.map((t, i) => (
                <article
                  key={t.id}
                  className="group rounded-3xl bg-gradient-card border border-border shadow-soft hover:shadow-glow hover:border-accent/40 hover:-translate-y-0.5 transition-smooth p-5 md:p-6 fade-in-up"
                  style={{ animationDelay: `${i * 0.05}s` }}
                >
                  <div className="grid md:grid-cols-12 items-center gap-4">
                    <div className="md:col-span-5">
                      <div className="flex items-center gap-3">
                        <div className="text-center">
                          <div className="font-display text-3xl">{format(new Date(t.departure_time), "HH:mm")}</div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wider">{t.departure_city}</div>
                        </div>
                        <div className="flex-1 px-2">
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Clock className="w-3 h-3" /> {duration(t.departure_time, t.arrival_time)}
                          </div>
                          <div className="relative h-1 bg-muted rounded-full mt-1">
                            <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-mint group-hover:w-full w-1/2 transition-smooth" />
                            <div className="absolute -right-1 -top-1 w-3 h-3 rounded-full bg-accent" />
                          </div>
                          <div className="text-[10px] text-muted-foreground mt-1">Bus {t.bus_number}</div>
                        </div>
                        <div className="text-center">
                          <div className="font-display text-3xl">{format(new Date(t.arrival_time), "HH:mm")}</div>
                          <div className="text-xs text-muted-foreground uppercase tracking-wider">{t.arrival_city}</div>
                        </div>
                      </div>
                    </div>

                    <div className="md:col-span-3 flex md:justify-center items-center gap-2 text-sm">
                      <Users className="w-4 h-4 text-accent" />
                      <span className="font-semibold">{t.available_seats}</span>
                      <span className="text-muted-foreground">/ {t.total_seats} seats</span>
                    </div>

                    <div className="md:col-span-2 md:text-right">
                      <div className="font-display text-3xl text-accent">${Number(t.price).toFixed(0)}</div>
                      <div className="text-xs text-muted-foreground">per seat</div>
                    </div>

                    <div className="md:col-span-2">
                      <Button
                        onClick={() => nav(`/booking/${t.id}`)}
                        className="w-full h-12 rounded-xl bg-primary text-primary-foreground hover:bg-accent group-hover:bg-accent transition-smooth"
                      >
                        Select seats <ArrowRight className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Booking;
