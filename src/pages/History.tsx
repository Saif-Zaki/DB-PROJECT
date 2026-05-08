import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { Loader2, MapPin, Ticket } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

type BookingRow = {
  id: string;
  seat_numbers: number[];
  total_price: number;
  status: string;
  created_at: string;
  trips: {
    bus_number: string;
    departure_city: string;
    arrival_city: string;
    departure_time: string;
    arrival_time: string;
  } | null;
};

const History = () => {
  const { user } = useAuth();
  const [rows, setRows] = useState<BookingRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    (async () => {
      const { data } = await supabase
        .from("bookings")
        .select("id, seat_numbers, total_price, status, created_at, trips(bus_number, departure_city, arrival_city, departure_time, arrival_time)")
        .order("created_at", { ascending: false });
      setRows((data ?? []) as any);
      setLoading(false);
    })();
  }, [user]);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16 container mx-auto px-4">
        <h1 className="font-display text-5xl mb-2">My Trips</h1>
        <p className="text-muted-foreground mb-8">All your past and upcoming bookings.</p>

        {loading ? (
          <div className="grid place-items-center py-20"><Loader2 className="w-8 h-8 animate-spin text-accent" /></div>
        ) : !user ? (
          <div className="text-center py-20 rounded-3xl bg-muted/40">
            <Ticket className="w-12 h-12 mx-auto text-accent mb-3" />
            <h3 className="font-display text-3xl">Sign in to see your trips</h3>
            <Button asChild className="mt-4 bg-gradient-mint text-white"><Link to="/auth">Sign in</Link></Button>
          </div>
        ) : rows.length === 0 ? (
          <div className="text-center py-20 rounded-3xl bg-muted/40 border border-dashed">
            <div className="text-6xl mb-3">🎫</div>
            <h3 className="font-display text-3xl">No bookings yet</h3>
            <p className="text-muted-foreground">Start by exploring available trips.</p>
            <Button asChild className="mt-4 bg-gradient-mint text-white"><Link to="/booking">Find a trip</Link></Button>
          </div>
        ) : (
          <div className="grid gap-4">
            {rows.map((b, i) => (
              <article key={b.id} className="rounded-3xl bg-gradient-card border border-border shadow-soft p-6 fade-in-up grid md:grid-cols-[1fr_auto] gap-4 items-center" style={{ animationDelay: `${i*0.05}s` }}>
                <div>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground uppercase tracking-widest">
                    <MapPin className="w-3 h-3" /> {b.trips?.departure_city} → {b.trips?.arrival_city}
                    <span className="px-2 py-0.5 rounded-full bg-accent/10 text-accent ml-2 normal-case tracking-normal">{b.status}</span>
                  </div>
                  <h3 className="font-display text-2xl mt-1">
                    {b.trips ? format(new Date(b.trips.departure_time), "EEE, MMM d • HH:mm") : "—"}
                  </h3>
                  <div className="text-sm text-muted-foreground mt-1">
                    Bus {b.trips?.bus_number} · Seats{" "}
                    {b.seat_numbers.map((n) => (
                      <span key={n} className="inline-block px-2 py-0.5 mx-0.5 rounded bg-muted text-foreground font-semibold">{n}</span>
                    ))}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl text-accent">${Number(b.total_price).toFixed(2)}</div>
                  <div className="text-xs text-muted-foreground">Booked {format(new Date(b.created_at), "MMM d")}</div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
};

export default History;
