import { useMemo, useRef, useState, useEffect } from "react";

const CATS = ["Todos", "Misiones", "Ciencia", "Industria", "Historia", "Futuro"];

const fmtDate = (d) =>
  new Intl.DateTimeFormat("es-ES", { year: "numeric", month: "short", day: "2-digit" }).format(d);

const parseISO = (s) => {
  const d = new Date(s);
  return isNaN(d) ? new Date() : d;
};

export default function Timeline({ events = [] }) {
  const [filter, setFilter] = useState("Todos");
  const [active, setActive] = useState(null);
  const railRef = useRef(null);

  const sorted = useMemo(
    () => [...events].sort((a, b) => parseISO(a.dateEarth) - parseISO(b.dateEarth)),
    [events]
  );

  const filtered = useMemo(
    () => sorted.filter((e) => filter === "Todos" || e.category === filter),
    [sorted, filter]
  );

  // --- Lógica para el Navegador de Años ---
  const decades = useMemo(() => {
    if (sorted.length === 0) return [];
    const firstYear = parseISO(sorted[0].dateEarth).getFullYear();
    const lastYear = parseISO(sorted[sorted.length - 1].dateEarth).getFullYear();
    const startDecade = Math.floor(firstYear / 10) * 10;
    const endDecade = Math.floor(lastYear / 10) * 10;
    const d = [];
    for (let i = startDecade; i <= endDecade; i += 10) {
        d.push(i);
    }
    return d;
  }, [sorted]);

  const handleDecadeClick = (decade) => {
    const firstEventOfDecade = sorted.find(e => {
        const year = parseISO(e.dateEarth).getFullYear();
        return year >= decade && year < decade + 10;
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
      <div className="flex gap-2 mb-4">
        {CATS.map((c) => (
          <button
            key={c}
            className={`btn-chip px-3 py-1 text-xs rounded-full transition-colors duration-300 ${
              filter === c
                ? "bg-orange-500 text-black border-orange-400"
                : "bg-white/5 border-white/10 hover:bg-white/10"
            }`}
            onClick={() => setFilter(c)}
          >
            {c}
          </button>
        ))}
      </div>

      {/* Navegador de Años */}
      <div className="timeline-year-nav">
        {decades.map(decade => (
          <button key={decade} onClick={() => handleDecadeClick(decade)} className="timeline-year-btn">
            {decade}s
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
                  <p className="title">{e.title}</p>
                  <p className="date">{fmtDate(parseISO(e.dateEarth))}</p>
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
            {active.image && (
              <img
                src={active.image}
                alt=""
                className="w-28 h-28 object-cover rounded-xl border border-white/10"
              />
            )}
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-orange-300/90">
                {active.category}
              </p>
              <h3 className="text-lg font-semibold">{active.title}</h3>
              <p className="text-xs text-white/60">
                {fmtDate(parseISO(active.dateEarth))}
                {active.sol != null ? ` • Sol ${active.sol}` : ""}
              </p>
              {active.summary && <p className="mt-2 text-sm text-white/80">{active.summary}</p>}
              {active.link && (
                <a
                  href={active.link}
                  className="mt-2 inline-block text-sm font-medium text-orange-300 hover:text-orange-200"
                >
                  Leer más
                </a>
              )}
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
