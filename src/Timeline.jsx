import { useMemo, useRef, useState, useEffect } from "react";

// const CATS = ["Todos", "Misiones", "Ciencia", "Industria", "Historia", "Futuro"]; // REMOVED

const fmtDate = (d) =>
  new Intl.DateTimeFormat("es-ES", { year: "numeric", month: "short", day: "2-digit" }).format(d);

const parseISO = (s) => {
  const d = new Date(s);
  return isNaN(d) ? new Date() : d;
};

export default function Timeline({ events = [], T }) { // NEW: Add T prop
  // const [filter, setFilter] = useState("Todos"); // REMOVED
  const [active, setActive] = useState(null);
  const railRef = useRef(null);

  const sorted = useMemo(
    () => [...events].sort((a, b) => parseISO(a.sort_date) - parseISO(b.sort_date)), // NEW
    [events]
  );

  const filtered = sorted; // NEW: No filtering for now

  // --- Lógica para el Navegador de Años ---
  const decades = useMemo(() => {
    if (sorted.length === 0) return [];
    // Use martian_year for calculating decades
    const firstMartianYear = sorted[0].martian_year;
    const lastMartianYear = sorted[sorted.length - 1].martian_year;
    const startDecade = Math.floor(firstMartianYear / 10) * 10;
    const endDecade = Math.floor(lastMartianYear / 10) * 10;
    const d = [];
    for (let i = startDecade; i <= endDecade; i += 10) {
        d.push(i);
    }
    return d;
  }, [sorted]);

  const handleDecadeClick = (decade) => {
    const firstEventOfDecade = sorted.find(e => {
        // Use martian_year for finding events within the decade
        const martianYear = e.martian_year;
        return martianYear >= decade && martianYear < decade + 10;
    });

    if (firstEventOfDecade && railRef.current) {
        const eventElement = railRef.current.querySelector(`[data-event-id="${firstEventOfDecade.id}"]`);
        if (eventElement) {
            eventElement.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    }
  };
  // --- Fin de la lógica ---

  useEffect(() => {
    if (!active || !railRef.current) return;
    const el = railRef.current.querySelector(`[data-event-id="${active.id}"]`);
    el?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }, [active]);

  useEffect(() => {
    const onKey = (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      if (filtered.length === 0) return;
      if (!active) return setActive(filtered[0]);
      const i = filtered.findIndex((x) => x.id === active.id);
      if (i < 0) return;
      if (e.key === "ArrowLeft" && i > 0) setActive(filtered[i - 1]);
      if (e.key === "ArrowRight" && i < filtered.length - 1) setActive(filtered[i + 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [filtered, active]);

  return (
    <div className="mt-4">
      {/* Controles de Filtro */}
      {/* REMOVED FILTER BUTTONS */}

      {/* Navegador de Años */}
      <div className="timeline-year-nav">
        {decades.map(decade => (
          <button key={decade} onClick={() => handleDecadeClick(decade)} className="timeline-year-btn">
            Año Marciano {decade}s {/* Update button text */}
          </button>
        ))}
      </div>

      {/* Timeline Gráfico */}
      <div ref={railRef} className="timeline-container">
        <div className="timeline-rail-graphical" style={{ width: `${filtered.length * 12}rem` }}>
          {filtered.map((e) => (
            <div key={e.id} data-event-id={e.id} className="timeline-event" onClick={() => setActive(e)}>
              <div className="timeline-node"></div>
              <div className="timeline-event-card">
                <div className="timeline-event-card-inner">
                  {/* Update title and date */}
                  <p className="title">{T.lang === 'es' ? e.title_es : e.title_en}</p>
                  <p className="date">
                    {fmtDate(parseISO(e.sort_date))}
                    {e.sol != null ? ` • Sol ${e.sol}` : ""}
                    {e.martian_month != null ? ` • ${e.martian_month}` : ""}
                    {e.martian_year != null ? ` • Año ${e.martian_year}` : ""}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Detalle del Evento Activo */}
      {active && (
        <div className="timeline-detail mt-4 p-4 rounded-2xl border border-white/10 bg-white/5">
          <div className="flex items-start gap-4">
            {/* active.image is not in timeline data, removed for now */}
            <div className="min-w-0">
              {/* active.category is not in timeline data, use active.type instead */}
              <p className="text-xs uppercase tracking-widest text-orange-300/90">
                {active.type === 'news' ? T.noticia : T.mision} {/* Use T for translation */}
              </p>
              {/* Update title */}
              <h3 className="text-lg font-semibold">{T.lang === 'es' ? active.title_es : active.title_en}</h3>
              {/* Update date and add Martian date */}
              <p className="text-xs text-white/60">
                {fmtDate(parseISO(active.sort_date))}
                {active.sol != null ? ` • Sol ${active.sol}` : ""}
                {active.martian_month != null ? ` • ${active.martian_month}` : ""}
                {active.martian_year != null ? ` • Año ${active.martian_year}` : ""}
              </p>
              {/* active.summary is not in timeline data, removed for now */}
              {/* active.link is not in timeline data, removed for now */}
            </div>
            <button
              onClick={() => setActive(null)}
              className="ml-auto btn-chip bg-white/5 border-white/10 hover:bg-white/10"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}