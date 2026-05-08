import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import { format } from "date-fns";
import { ArrowLeft, Check, Loader2, Compass } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useAuth } from "@/contexts/AuthContext";

type Trip = {
  id: string; bus_number: string;
  departure_city: string; arrival_city: string;
  departure_time: string; arrival_time: string;
  price: number; available_seats: number; total_seats: number;
};

const SeatSelection = () => {
  const { id } = useParams();
  const nav = useNavigate();
  const { user, isGuest } = useAuth();
  const [trip, setTrip] = useState<Trip | null>(null);
  const [loading, setLoading] = useState(true);
  const [taken, setTaken] = useState<number[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.from("trips").select("*").eq("id", id).maybeSingle();
      if (!data) { nav("/booking"); return; }
      setTrip(data as Trip);
      // Mock "taken" seats deterministically based on availability
      const occupied = data.total_seats - data.available_seats;
      const t: number[] = [];
      let i = 1;
      while (t.length < occupied && i <= data.total_seats) {
        if ((i * 7) % 11 < 5) t.push(i);
        i++;
      }
      setTaken(t);
      setLoading(false);
    })();
  }, [id, nav]);

  const toggle = (n: number) => {
    if (taken.includes(n)) return;
    setSelected((s) => s.includes(n) ? s.filter((x) => x !== n) : [...s, n]);
  };

  const confirm = async () => {
    if (!trip || selected.length === 0) return;
    if (!user) {
      toast.info("Please sign in to confirm your booking.");
      nav("/auth");
      return;
    }
    setBooking(true);
    const total = selected.length * Number(trip.price);
    const { error } = await supabase.from("bookings").insert({
      user_id: user.id, trip_id: trip.id, seat_numbers: selected, total_price: total,
    });
    if (error) {
      toast.error(error.message);
      setBooking(false);
      return;
    }
    toast.success(`Booked ${selected.length} seat(s) — see you onboard!`);
    nav("/history");
  };

  if (loading || !trip) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="pt-32 grid place-items-center">
          <Loader2 className="w-8 h-8 animate-spin text-accent" />
        </div>
      </div>
    );
  }

  const seatRows = Array.from({ length: Math.ceil(trip.total_seats / 4) });
  const total = selected.length * Number(trip.price);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-24 pb-16">
        <div className="container mx-auto px-4">
          <Button variant="ghost" asChild className="mb-4">
            <Link to="/booking"><ArrowLeft className="w-4 h-4 mr-1" /> Back to results</Link>
          </Button>

          <div className="grid lg:grid-cols-[1fr_360px] gap-6">
            {/* Bus layout */}
            <div className="rounded-3xl bg-gradient-card border border-border p-6 md:p-10 shadow-soft">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <div className="text-xs uppercase tracking-widest text-muted-foreground">Bus {trip.bus_number}</div>
                  <h1 className="font-display text-3xl">Pick your seat</h1>
                </div>
                <div className="flex gap-3 text-xs">
                  <Legend color="bg-muted" label="Available" />
                  <Legend color="bg-gradient-mint" label="Selected" />
                  <Legend color="bg-destructive/30" label="Taken" />
                </div>
              </div>

              {/* Bus shell */}
              <div className="mx-auto max-w-md rounded-[2.5rem] border-4 border-primary/30 bg-background p-6">
                <div className="flex justify-end mb-4 text-muted-foreground">
                  <div className="w-12 h-12 rounded-full border-2 border-current grid place-items-center">
                    <Compass className="w-6 h-6" />
                  </div>
                </div>

                <div className="space-y-2">
                  {seatRows.map((_, r) => (
                    <div key={r} className="grid grid-cols-5 gap-2 items-center">
                      {[0,1].map((c) => {
                        const n = r * 4 + c + 1;
                        if (n > trip.total_seats) return <div key={c} />;
                        return <Seat key={c} n={n} taken={taken.includes(n)} selected={selected.includes(n)} onClick={() => toggle(n)} />;
                      })}
                      <div className="text-center text-[10px] text-muted-foreground">{r + 1}</div>
                      {[2,3].map((c) => {
                        const n = r * 4 + c + 1;
                        if (n > trip.total_seats) return <div key={c} />;
                        return <Seat key={c} n={n} taken={taken.includes(n)} selected={selected.includes(n)} onClick={() => toggle(n)} />;
                      })}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Summary */}
            <aside className="rounded-3xl bg-gradient-hero text-white p-6 shadow-glow h-fit lg:sticky lg:top-24">
              <h3 className="font-display text-2xl">Trip summary</h3>
              <div className="mt-4 space-y-2 text-sm text-white/80">
                <div className="flex justify-between"><span>Route</span><span className="text-white">{trip.departure_city} → {trip.arrival_city}</span></div>
                <div className="flex justify-between"><span>Departs</span><span className="text-white">{format(new Date(trip.departure_time), "MMM d, HH:mm")}</span></div>
                <div className="flex justify-between"><span>Arrives</span><span className="text-white">{format(new Date(trip.arrival_time), "MMM d, HH:mm")}</span></div>
                <div className="flex justify-between"><span>Price / seat</span><span className="text-white">${Number(trip.price).toFixed(2)}</span></div>
              </div>
              <div className="border-t border-white/20 my-4" />
              <div>
                <div className="text-xs uppercase tracking-widest text-white/60 mb-2">Selected seats</div>
                {selected.length === 0 ? (
                  <p className="text-white/70 text-sm">Tap seats to add them to your booking.</p>
                ) : (
                  <div className="flex flex-wrap gap-1">
                    {selected.sort((a,b) => a - b).map((s) => (
                      <span key={s} className="px-2 py-1 rounded-lg bg-white/15 text-sm font-semibold scale-in">{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex justify-between items-baseline mt-6">
                <span className="text-white/80">Total</span>
                <span className="font-display text-4xl">${total.toFixed(2)}</span>
              </div>
              <Button
                onClick={confirm}
                disabled={booking || selected.length === 0}
                className="w-full mt-4 h-12 rounded-xl bg-white text-primary hover:bg-highlight hover:text-white transition-smooth"
              >
                {booking ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Check className="w-5 h-5 mr-1" /> Confirm booking</>}
              </Button>
              {!user && !isGuest && (
                <p className="text-xs text-white/70 mt-2 text-center">You'll be asked to sign in to confirm.</p>
              )}
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
};

const Seat = ({ n, taken, selected, onClick }: { n: number; taken: boolean; selected: boolean; onClick: () => void }) => (
  <button
    onClick={onClick}
    disabled={taken}
    className={`aspect-square rounded-xl border-2 text-xs font-bold transition-smooth ${
      taken
        ? "bg-destructive/20 border-destructive/40 text-destructive cursor-not-allowed"
        : selected
        ? "bg-gradient-mint border-transparent text-white shadow-glow scale-110"
        : "bg-muted border-border hover:border-accent hover:text-accent hover:scale-105"
    }`}
    aria-label={`Seat ${n}`}
  >
    {n}
  </button>
);

const Legend = ({ color, label }: { color: string; label: string }) => (
  <div className="flex items-center gap-1">
    <span className={`w-3 h-3 rounded ${color}`} />
    <span className="text-muted-foreground">{label}</span>
  </div>
);

export default SeatSelection;
