import busSilhouette from "@/assets/bus-silhouette.png";

/** Animated background scene: layered sun, hills, road with the bus driving across. */
export const AnimatedBus = () => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {/* Sky gradient */}
      <div className="absolute inset-0 bg-gradient-hero" />

      {/* Sun */}
      <div className="absolute top-[12%] right-[14%] w-40 h-40 rounded-full bg-highlight/40 blur-3xl float-slow" />
      <div className="absolute top-[14%] right-[16%] w-24 h-24 rounded-full bg-highlight/80" />

      {/* Clouds */}
      <div className="absolute top-[22%] left-0 right-0 h-16 opacity-60">
        <div className="absolute top-0 left-0 w-48 h-10 bg-white/30 rounded-full blur-md cloud-drift" style={{ animationDelay: "-10s" }} />
        <div className="absolute top-6 left-0 w-72 h-12 bg-white/20 rounded-full blur-md cloud-drift" style={{ animationDelay: "-30s", animationDuration: "80s" }} />
      </div>

      {/* Distant mountains */}
      <svg className="absolute bottom-[28%] inset-x-0 w-full h-40 text-ocean/60" viewBox="0 0 1440 200" preserveAspectRatio="none">
        <path fill="currentColor" d="M0,200 L0,120 L120,60 L260,140 L380,80 L520,150 L680,70 L840,130 L1000,60 L1180,140 L1320,80 L1440,120 L1440,200 Z" />
      </svg>

      {/* Sea reflections / lower hills */}
      <svg className="absolute bottom-[20%] inset-x-0 w-full h-32 text-primary/70" viewBox="0 0 1440 160" preserveAspectRatio="none">
        <path fill="currentColor" d="M0,160 L0,100 L180,50 L360,110 L540,60 L720,120 L900,70 L1080,110 L1260,60 L1440,100 L1440,160 Z" />
      </svg>

      {/* Road */}
      <div className="absolute bottom-0 inset-x-0 h-[20%] bg-primary" />
      <div className="absolute bottom-[10%] inset-x-0 h-1.5 road-stripes opacity-90" />

      {/* The bus */}
      <div className="absolute bottom-[10%] left-0 right-0 bus-drive">
        <div className="bus-bob w-[28%] max-w-[520px] min-w-[280px] ml-2">
          <img
            src={busSilhouette}
            alt=""
            aria-hidden="true"
            className="w-full h-auto drop-shadow-[0_20px_30px_hsl(213_67%_5%/0.6)]"
          />
        </div>
      </div>

      {/* Vignette */}
      <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/40" />
    </div>
  );
};
