import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Clock, MapPin, ShieldCheck, Sparkles, Star, Ticket, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/Navbar";
import { AnimatedBus } from "@/components/AnimatedBus";
import heroBus from "@/assets/hero-bus.jpg";
import { useAuth } from "@/contexts/AuthContext";

const features = [
  { icon: Clock, title: "Real-time", text: "Live seat availability across every route, every minute." },
  { icon: ShieldCheck, title: "Secure", text: "Encrypted payments, e-tickets, and instant refund requests." },
  { icon: Sparkles, title: "Effortless", text: "Pick a seat, scan a QR, ride. No paperwork. No queues." },
];

const stats = [
  { value: "120+", label: "Routes" },
  { value: "98%", label: "On-time" },
  { value: "4.9", label: "Rating" },
  { value: "2M", label: "Tickets" },
];

const Index = () => {
  const { setGuest } = useAuth();
  const nav = useNavigate();

  const continueAsGuest = () => {
    setGuest(true);
    nav("/booking");
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* HERO */}
      <section className="relative min-h-screen flex items-center pt-24 overflow-hidden">
        <AnimatedBus />

        <div className="container mx-auto px-4 relative z-10 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-white">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/10 backdrop-blur border border-white/20 fade-in-up">
              <Star className="w-4 h-4 text-highlight fill-highlight" />
              <span className="text-sm font-medium tracking-wide">Rated 4.9 by 200k+ riders</span>
            </div>

            <h1 className="font-display text-6xl md:text-8xl leading-[0.95] mt-6 fade-in-up" style={{ animationDelay: "0.1s" }}>
              Book your seat.<br />
              <span className="text-gradient-ocean">Catch the wave.</span>
            </h1>

            <p className="mt-6 text-lg md:text-xl text-white/80 max-w-xl fade-in-up" style={{ animationDelay: "0.2s" }}>
              The fastest way to find, reserve and pay for intercity bus seats. Real-time
              availability, beautiful seat picker, and a smooth booking flow on every device.
            </p>

            <div className="mt-10 flex flex-wrap gap-3 fade-in-up" style={{ animationDelay: "0.3s" }}>
              <Button asChild size="lg" className="bg-gradient-mint text-white hover:opacity-90 shadow-glow pulse-ring text-base h-14 px-8 rounded-2xl">
                <Link to="/auth?mode=signup">
                  Get Started <ArrowRight className="ml-1 w-5 h-5" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="bg-white/10 backdrop-blur border-white/30 text-white hover:bg-white/20 h-14 px-8 rounded-2xl">
                <Link to="/auth">Login</Link>
              </Button>
              <Button onClick={continueAsGuest} size="lg" variant="ghost" className="text-white hover:bg-white/10 h-14 px-6 rounded-2xl">
                Continue as Guest
              </Button>
            </div>

            <div className="mt-12 grid grid-cols-4 gap-4 max-w-lg fade-in-up" style={{ animationDelay: "0.4s" }}>
              {stats.map((s) => (
                <div key={s.label} className="text-center">
                  <div className="font-display text-3xl md:text-4xl text-white">{s.value}</div>
                  <div className="text-xs uppercase tracking-widest text-white/60">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero card with real bus photo */}
          <div className="relative hidden lg:block fade-in-up" style={{ animationDelay: "0.25s" }}>
            <div className="relative rounded-[2rem] overflow-hidden shadow-glow border border-white/20 float-slow">
              <img
                src={heroBus}
                alt="Modern coach bus driving along the coast"
                width={1920}
                height={1080}
                className="w-full h-[520px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent" />
              <div className="absolute bottom-6 left-6 right-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-4 text-white">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-highlight">
                    <MapPin className="w-3 h-3" /> Next departure
                  </div>
                  <div className="font-display text-2xl mt-1">NY → BOSTON</div>
                  <div className="text-sm text-white/80">in 42 minutes</div>
                </div>
                <div className="rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 p-4 text-white">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-highlight">
                    <Users className="w-3 h-3" /> Available
                  </div>
                  <div className="font-display text-2xl mt-1">28 seats</div>
                  <div className="text-sm text-white/80">from $45</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="max-w-2xl mb-16">
            <span className="text-sm uppercase tracking-widest text-accent font-semibold">Why OceanLine</span>
            <h2 className="font-display text-5xl md:text-6xl mt-3">Built for the way you actually travel.</h2>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="group relative p-8 rounded-3xl bg-gradient-card border border-border shadow-soft hover:shadow-glow hover:-translate-y-1 transition-smooth fade-in-up"
                style={{ animationDelay: `${i * 0.1}s` }}
              >
                <div className="w-14 h-14 rounded-2xl bg-gradient-mint grid place-items-center text-white shadow-glow mb-5 group-hover:scale-110 transition-smooth">
                  <f.icon className="w-7 h-7" />
                </div>
                <h3 className="font-display text-3xl mb-2">{f.title}</h3>
                <p className="text-muted-foreground">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-24">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-[2rem] bg-gradient-hero p-10 md:p-16 shadow-glow">
            <div className="absolute -right-20 -bottom-20 w-96 h-96 rounded-full bg-highlight/30 blur-3xl" />
            <div className="relative grid md:grid-cols-2 gap-8 items-center text-white">
              <div>
                <h2 className="font-display text-5xl md:text-6xl">Ready to ride?</h2>
                <p className="mt-3 text-white/80 max-w-md">Create your free account or jump in as a guest. Your next trip is one tap away.</p>
              </div>
              <div className="flex flex-wrap gap-3 md:justify-end">
                <Button size="lg" asChild className="bg-white text-primary hover:bg-white/90 h-14 px-8 rounded-2xl">
                  <Link to="/auth?mode=signup">Create Account <Ticket className="ml-2 w-5 h-5" /></Link>
                </Button>
                <Button size="lg" onClick={continueAsGuest} variant="outline" className="bg-white/10 border-white/30 text-white hover:bg-white/20 h-14 px-8 rounded-2xl">
                  Browse Trips
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} OceanLine — Crafted for smooth journeys.
      </footer>
    </div>
  );
};

export default Index;
