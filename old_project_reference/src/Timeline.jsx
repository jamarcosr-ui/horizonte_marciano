import { useMemo, useRef, useState, useEffect } from "react";

const fmtDate = (d) =>
  new Intl.DateTimeFormat("es-ES", { year: "numeric", month: "short", day: "2-digit" }).format(d);

const parseISO = (s) => {
  const d = new Date(s);
  return isNaN(d) ? new Date() : d;
};

export default function Timeline({ events = [], T }) {
  const [active, setActive] = useState(null);
  const railRef = useRef(null);

  const sorted = useMemo(
    () => [...events].sort((a, b) => parseISO(a.event_date) - parseISO(b.event_date)),
    [events]
  );

  // --- Lógica para el Navegador de Años ---
  const decades = useMemo(() => {
    if (sorted.length === 0) return [];
    const firstYear = parseISO(sorted[0].event_date).getFullYear();
    const lastYear = parseISO(sorted[sorted.length - 1].event_date).getFullYear();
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
        const eventYear = parseISO(e.event_date).getFullYear();
        return eventYear >= decade && eventYear < decade + 10;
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
      if (sorted.length === 0) return;
      if (!active) return setActive(sorted[0]);
      const i = sorted.findIndex((x) => x.id === active.id);
      if (i < 0) return;
      if (e.key === "ArrowLeft" && i > 0) setActive(sorted[i - 1]);
      if (e.key === "ArrowRight" && i < sorted.length - 1) setActive(sorted[i + 1]);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [sorted, active]);

  return (
    <div className="mt-4">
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
        <div className="timeline-rail-graphical" style={{ width: `${sorted.length * 12}rem` }}>
          {sorted.map((e) => (
            <div key={e.id} data-event-id={e.id} className="timeline-event" onClick={() => setActive(e)}>
              <div className="timeline-node"></div>
              <div className="timeline-event-card">
                <div className="timeline-event-card-inner">
                  <p className="title">{e.titulo}</p>
                  <p className="date">{fmtDate(parseISO(e.event_date))}</p>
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
            <div className="min-w-0">
              <p className="text-xs uppercase tracking-widest text-orange-300/90">
                {active.tipo_evento}
              </p>
              <h3 className="text-lg font-semibold">{active.titulo}</h3>
              <p className="text-xs text-white/60">
                {fmtDate(parseISO(active.event_date))}
              </p>
              {active.mission_id && active.mission_name_es && (
                <p className="text-sm text-white/70 mt-1">
                  Misión: <a href={`/missions/${active.mission_id}`} className="text-blue-400 hover:underline">{active.mission_name_es}</a>
                </p>
              )}
              {active.news_id && active.news_title_es && (
                <p className="text-sm text-white/70 mt-1">
                  Noticia: <a href={`/news/${active.news_id}`} className="text-blue-400 hover:underline">{active.news_title_es}</a>
                </p>
              )}
              {active.descripcion && <p className="mt-2 text-sm text-white/80">{active.descripcion}</p>}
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
