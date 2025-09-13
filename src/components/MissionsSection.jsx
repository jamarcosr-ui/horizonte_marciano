import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import SectionPill from './SectionPill';

const TIME_FILTERS = ["Todas", "Pasadas", "Presentes", "Futuras"];
const TYPE_FILTERS = ["Todos", "Flyby", "Orbiter", "Lander", "Rover", "Flyer"];

const parseISO = (s) => {
  const d = new Date(s);
  return isNaN(d) ? null : d;
};

const MissionsSection = React.forwardRef(({ T, lang }, ref) => {
  const [isVisible, setVisible] = useState(false);
  const internalRef = useRef();
  const domRef = ref || internalRef;

  const [missions, setMissions] = useState([]);
  const [activeTimeFilter, setActiveTimeFilter] = useState("Todas");
  const [activeTypeFilter, setActiveTypeFilter] = useState("Todos");

  useEffect(() => {
    const fetchMissions = async () => {
      try {
        const response = await fetch('http://localhost:3001/missions');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        setMissions(data.missions || []); // Ensure missions is always an array
      } catch (error) {
        console.error("Error fetching missions:", error);
      }
    };
    fetchMissions();
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    const { current } = domRef;
    if (current) {
      observer.observe(current);
    }

    return () => {
      if (current) {
        observer.unobserve(current);
      }
    };
  }, [domRef]);

  const filteredMissions = useMemo(() => {
    const now = new Date();
    return missions.filter(mission => {
      if (activeTypeFilter !== "Todos" && mission.type !== activeTypeFilter) {
        return false;
      }

      const startDate = parseISO(mission.date_start);
      const endDate = mission.date_end ? parseISO(mission.date_end) : null;

      if (activeTimeFilter === "Pasadas") {
        if (!endDate || endDate > now) return false;
      } else if (activeTimeFilter === "Presentes") {
        if (!startDate || startDate > now || (endDate && endDate < now)) return false;
      } else if (activeTimeFilter === "Futuras") {
        if (!startDate || startDate > now) return false;
      }
      return true;
    });
  }, [missions, activeTimeFilter, activeTypeFilter]);

  return (
    <section
      ref={domRef}
      className={`section scroll-offset-header fade-in-section ${isVisible ? 'is-visible' : ''}`}
    >
      <SectionPill>{T.missions}</SectionPill>

      <div className="flex flex-wrap gap-2 mb-4 mt-4">
        {TIME_FILTERS.map(filter => (
          <button
            key={filter}
            onClick={() => setActiveTimeFilter(filter)}
            className={`btn-chip px-3 py-1 text-xs rounded-full transition-colors duration-300 ${activeTimeFilter === filter ? "bg-brand text-white border-brand-dark" : "bg-surface/70 border border-white/10 hover:bg-surface/90"}`}
          >
            {filter}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 mb-4">
        {TYPE_FILTERS.map(filter => (
          <button
            key={filter}
            onClick={() => setActiveTypeFilter(filter)}
            className={`btn-chip px-3 py-1 text-xs rounded-full transition-colors duration-300 ${activeTypeFilter === filter ? "bg-brand text-white border-brand-dark" : "bg-surface/70 border border-white/10 hover:bg-surface/90"}`}
          >
            {filter}
          </button>
        ))}
      </div>

      {filteredMissions.length === 0 && (
        <div className="p-6 border border-white/10 rounded-2xl bg-white/5 text-sm text-white/70">
          No hay misiones para los filtros seleccionados.
        </div>
      )}

      <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-5">
        {filteredMissions.slice(0, 3).map((mission, idx) => (
          <article key={idx} className="card card-hover bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl overflow-hidden transition-all duration-300 hover:border-white/30 hover:-translate-y-1">
            <img src={`/images/${mission.image_file}`} alt={lang === 'es' ? mission.name_es : mission.name_en} className="w-full h-36 object-cover" />
            <div className="relative p-4 flex flex-col flex-grow">
              <span className={`absolute top-[-1rem] right-3 text-[11px] px-2 py-0.5 rounded-full border ${mission.status === 'Operativo' ? 'border-green-300/40 text-green-300 bg-black/50' : 'border-orange-300/40 text-orange-300 bg-black/50'}`}>
                {mission.status}
              </span>
              <p className="font-semibold">{lang === 'es' ? mission.name_es : mission.name_en}</p>
              <p className="mt-1 text-xs text-white/60 flex-grow">{lang === 'es' ? mission.summary_es : mission.summary_en}</p>
              <Link to={`/missions/${mission.id}`} className="text-brand hover:underline self-start mt-4">
                Ver detalles &rarr;
              </Link>
            </div>
          </article>
        ))}
      </div>

      {missions.length > 3 && (
        <div className="text-center mt-8">
          <Link to="/missions" className="btn bg-brand hover:bg-brand-dark text-white font-bold py-2 px-4 rounded-full">
            Ver todas las misiones
          </Link>
        </div>
      )}
    </section>
  );
});

export default MissionsSection;