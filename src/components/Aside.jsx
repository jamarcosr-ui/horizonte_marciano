import React from 'react';
import SectionPill from './SectionPill';
import { IconBolt, IconWind, IconThermo } from './Icons';
import CalendarSection from './CalendarSection'; // Importar CalendarSection
import MtcClock from './MtcClock'; // Importar el nuevo componente

// Define los datos de los retos
const challengesData = [
  { id: 1, title_es: "Radiación Cósmica", title_en: "Cosmic Radiation", icon: "IconBolt" },
  { id: 2, title_es: "Atmósfera Delgada", title_en: "Thin Atmosphere", icon: "IconWind" },
  { id: 3, title_es: "Temperaturas Extremas", title_en: "Extreme Temperatures", icon: "IconThermo" },
  { id: 4, title_es: "Recursos Hídricos", title_en: "Water Resources", icon: "IconBolt" },
  { id: 5, title_es: "Comunicaciones", title_en: "Communications Lag", icon: "IconWind" },
  { id: 6, title_es: "Producción de Alimentos", title_en: "Food Production", icon: "IconThermo" },
  { id: 7, title_es: "Gravedad Reducida", title_en: "Reduced Gravity", icon: "IconBolt" },
  { id: 8, title_es: "Polvo Marciano", title_en: "Martian Dust", icon: "IconWind" },
  { id: 9, title_es: "Aislamiento Psicológico", title_en: "Psychological Isolation", icon: "IconThermo" },
  { id: 10, title_es: "Fallas Mecánicas", title_en: "Mechanical Failures", icon: "IconBolt" },
];

// Mapea los nombres de los iconos a sus componentes
const IconComponents = {
  IconBolt,
  IconWind,
  IconThermo,
};

const Aside = ({ T, challengesRef, martianInfo }) => {
  return (
    <aside className="space-y-6">
      {/* Reloj MTC */}
      <div className="aside-card bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
        <MtcClock />
      </div>

      <CalendarSection
        T={T}
        currentMartianDate={martianInfo}
        isAside={true}
      />
      <div ref={challengesRef} className="aside-card bg-surface/70 backdrop-blur-lg border border-white/10 rounded-2xl p-6">
        <SectionPill>{T.retos}</SectionPill>
        <div className="mt-4 grid grid-cols-1 gap-4">
          {challengesData.map(challenge => {
            const IconComponent = IconComponents[challenge.icon];
            return (
              <div key={challenge.id} className="flex items-center space-x-3 p-3 bg-white/5 rounded-lg">
                {IconComponent && <IconComponent className="h-6 w-6 text-brand" />}
                <span className="text-sm font-medium">{T.lang === 'es' ? challenge.title_es : challenge.title_en}</span>
              </div>
            );
          })}
        </div>
      </div>
    </aside>
  );
};

export default Aside;